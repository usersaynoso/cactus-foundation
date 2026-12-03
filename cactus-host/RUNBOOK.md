# Running Cactus on your own server

This takes a fresh Ubuntu LTS box to one or more Cactus sites behind Cloudflare, with
no-downtime updates, automatic rollback when an update will not start, nightly database
backups to Backblaze B2, and Cockpit for keeping an eye on it all.

The moving parts:

- **cactus-host** (this folder). A small service that builds each site, switches traffic
  to the new version once it has proved it works, keeps the last few versions for
  rollback, keeps each site's settings file and wakes each site's scheduled jobs. Your
  site's admin talks to it the way it would talk to Vercel or Netlify.
- **Caddy**, in front of the sites, serving HTTPS to Cloudflare.
- **Postgres 18**, on the same box, so every query is a local one.
- **Cloudflare**, in front of everything, as the CDN and firewall.

Each site gets its own Linux user, two ports (one per slot), its own settings file, its
own release folders and its own database. Nothing below is specific to any one site.
Where you see `shop` or `example.com`, use your own.

Everything is run as root unless it says otherwise.

---

## 1. The box

Ubuntu 24.04 LTS or newer, 16 GB of memory or more. Two disks in RAID 1 if the
provider offers it; the instructions below do not care either way.

```bash
apt update && apt full-upgrade -y
apt install -y unattended-upgrades fail2ban ufw git rclone curl ca-certificates gnupg
dpkg-reconfigure -plow unattended-upgrades
timedatectl set-timezone UTC
```

Give yourself an ordinary user with `sudo`, put your SSH key on it, then turn off
password and root logins in `/etc/ssh/sshd_config.d/00-hardening.conf`:

```
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
```

`systemctl reload ssh`, and check you can still get in from a second terminal before
closing the first. Being locked out of your own server is a rite of passage best
skipped.

A modest swap file is a cushion against a runaway build, not something to lean on:

```bash
fallocate -l 4G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
echo 'vm.swappiness=10' > /etc/sysctl.d/99-swap.conf && sysctl --system
```

## 2. Node, Caddy, Postgres, Chrome

First, put cactus-host on the box, since the steps below use files from it. It is the
`cactus-host` folder of Cactus itself, and every Cactus install repository carries a
copy, so take it from yours (or from Cactus's own repository at the version your sites
run):

```bash
git clone --depth 1 https://github.com/<you>/<your-install-repo> /tmp/cactus-src
cp -r /tmp/cactus-src/cactus-host /opt/cactus-host && rm -rf /tmp/cactus-src
```

**Node 24**, from NodeSource:

```bash
curl -fsSL https://deb.nodesource.com/setup_24.x -o /tmp/nodesource_setup.sh
less /tmp/nodesource_setup.sh   # read it before running it
bash /tmp/nodesource_setup.sh && apt install -y nodejs
node -v   # v24.x
```

**Caddy**, from its own repository (instructions at
<https://caddyserver.com/docs/install#debian-ubuntu-raspbian>). Then:

```bash
install -d -m 0755 /etc/caddy/sites
cp /opt/cactus-host/ops/Caddyfile /etc/caddy/Caddyfile
install -D -m 0644 /opt/cactus-host/ops/caddy-runtime-dir.conf /etc/systemd/system/caddy.service.d/runtime-dir.conf
systemctl daemon-reload && systemctl restart caddy
```

**Postgres 18**, from the PostgreSQL project's own repository (instructions at
<https://www.postgresql.org/download/linux/ubuntu/>). Then the settings for a database
that shares its box with the sites it serves:

```bash
cp /opt/cactus-host/ops/postgres-same-box.conf /etc/postgresql/18/main/conf.d/90-cactus-same-box.conf
systemctl restart postgresql
```

One role and one database per site:

```bash
sudo -u postgres createuser --pwprompt shop
sudo -u postgres createdb --owner shop shop
```

The site's connection string is then

```
postgresql://shop:<password>@localhost:5432/shop?connection_limit=10&pool_timeout=20
```

No `sslmode`: the connection never leaves the box. **No PgBouncer, and no
`pgbouncer=true`.** On a serverless host PgBouncer protects Postgres from hundreds of
short-lived instances each opening connections. Here each site is one long-lived process
with its own small pool (two, for a few seconds, during an update), so there is nothing
to protect it from - and `pgbouncer=true` makes Prisma spend about four round trips on
every query. If something else on the box genuinely needs a pooler, give it one of its
own; keep the sites pointed straight at Postgres. Set `DIRECT_URL` to the same string:
the schema asks for it, and migrations fail without it.

`cactus-host db create shop` does all of this in one go (section 12), without the
password ever appearing on a command line.

**Google Chrome**, for PDFs (invoices, quotes and the like):

```bash
curl -fsSL https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb -o /tmp/chrome.deb
apt install -y /tmp/chrome.deb
```

Not Ubuntu's own `chromium`, which is a snap and will not start for a service user. If
Chrome is missing, the site says so plainly when someone tries to print, rather than
falling over.

## 3. cactus-host

The folder is already in `/opt/cactus-host` from step 2. Install it:

```bash
install -m 0755 /opt/cactus-host/ops/cactus-host.sh /usr/local/bin/cactus-host
install -d -m 0700 /etc/cactus-host /etc/cactus-host/keys
cp /opt/cactus-host/ops/config.example.json /etc/cactus-host/config.json
nano /etc/cactus-host/config.json   # your server's public IP, the origin certificate (kept in /etc/caddy/tls, step 6)
cp /opt/cactus-host/ops/cactus-host.service /etc/systemd/system/
systemctl daemon-reload && systemctl enable --now cactus-host
journalctl -u cactus-host -n 20   # "listening on 127.0.0.1:7171 for 0 site(s)"
```

Every key in `config.json` is optional; `config.ts` lists them with their defaults. The
ones worth a look:

| Key | Default | What it does |
| --- | --- | --- |
| `publicAddress` | none | Shown in the setup wizard's DNS step. |
| `tls` | none | The default Cloudflare origin certificate. Without one, Caddy fetches certificates itself, which does not work behind Cloudflare's proxy. |
| `keepReleases` | 5 | Versions kept per site for rollback, the live one included. |
| `build.cpuQuota` | `400%` | Four cores' worth for a build, at most. Also sets how many page workers Next starts (`CACTUS_BUILD_CPUS`, whole cores of the quota), which is most of a build's memory. |
| `build.memoryMax` | `6G` | A build that wants more has its biggest process killed, rather than the box suffering. The build then retries once with two page workers. The monitor warns ("Build ran short of memory") when a build has to use swap. Its memory peak is no guide: it counts page cache, so a healthy build reports a peak equal to this limit. |
| `site.memoryMax` | `3G` | Per running site. |
| `site.perSite` | `{}` | Per site id: `mallocArenaMax` (a whole number) and `memoryHigh` (a size below `site.memoryMax`). Example: `{"deskwell": {"mallocArenaMax": 2}}`. Run `cactus-host site refresh <id>`; a running slot picks it up at its next start, so the next update. It follows the id, so renaming a site means renaming its key here too. |

Builds also run at low CPU and disk priority, so a build in progress never slows the
live sites or Postgres down noticeably.

## 4. Firewall

SSH from anywhere (or from your own address only, if it is fixed), HTTPS from Cloudflare
only, nothing else:

```bash
ufw default deny incoming
ufw default allow outgoing
ufw allow OpenSSH
sh /opt/cactus-host/ops/cloudflare-ufw.sh
ufw enable
```

Port 80 stays closed: Cloudflare talks to the box over HTTPS only (step 6).

## 5. Cockpit

Cockpit gives you a web view of services, logs, disks and memory.

```bash
apt install -y cockpit
```

Keep it off the public internet. It listens on port 9090, which the firewall above does
not open, so reach it through SSH:

```bash
ssh -L 9090:localhost:9090 you@your-server
```

then open <https://localhost:9090> and sign in as your ordinary user. Root cannot sign in
to Cockpit by default, which is as it should be.

Worth knowing where things show up in it:

- **Services**: `cactus-host`, and two per site, `cactus-<site>-a` and `cactus-<site>-b`.
  One of the pair is running at any time; the other is the previous version, stopped,
  ready to come back if you roll back. A build shows up briefly as
  `cactus-build-<site>-…`.
- **Logs**: filter by any of those names.

Do not start, stop or enable the site units from Cockpit while a build is running.
cactus-host decides which slot is live, and will be confused if somebody else does.

## 6. Cloudflare

For each domain:

1. **DNS**: an `A` record for the domain (and `www`, if you use it) pointing at the
   server's public address, **proxied** (orange cloud).
2. **SSL/TLS → Overview**: set the mode to **Full (strict)**.
3. **SSL/TLS → Origin Server → Create Certificate**: the defaults (RSA, the domain and
   `*.domain`, 15 years) are fine. Save the certificate and key on the server:

   ```bash
   install -d -m 0750 -o root -g caddy /etc/caddy/tls
   nano /etc/caddy/tls/origin.pem   # paste the certificate
   nano /etc/caddy/tls/origin.key   # paste the private key
   chown root:caddy /etc/caddy/tls/* && chmod 0640 /etc/caddy/tls/*
   ```

   It goes under `/etc/caddy`, not `/etc/cactus-host`: that folder is root only (step 3),
   so Caddy could not get through it to the certificate, `systemctl reload caddy` would
   fail, and the site would carry on with the old config while Caddy kept trying (and
   failing) to fetch its own certificate.

   An origin certificate covers one Cloudflare zone. The first goes in cactus-host's
   config as the default (`tls`, step 3); a site on a different domain gets its own with
   `cactus-host site tls <site> <cert> <key>`, for example
   `cactus-host site tls shop /etc/caddy/tls/shop.pem /etc/caddy/tls/shop.key`.

4. In the site's admin, once it is running: **Settings → Speed → behind Cloudflare** on.
   That is what lets rate limits see your visitors' real addresses instead of
   Cloudflare's.

Cloudflare honours the cache headers Cactus already sends (`CDN-Cache-Control`), and the
site's admin can purge Cloudflare's cache the same way it does on any other host.

## 7. Adding a site

```bash
cactus-host site add shop --repo you/shop-site --domain example.com --domain www.example.com --name "The Shop"
```

It prints a deploy key. On GitHub, open the install repository's **Settings → Deploy
keys → Add deploy key**, paste it, and leave **Allow write access** unticked:
cactus-host only ever reads. Then:

```bash
cactus-host build shop
```

The first build takes a few minutes and ends with `Live.`. Visit
`https://example.com/setup` and the setup wizard takes it from there. It already knows
it is on your own server: choose the domain, paste the database connection string from
step 2, and it builds again with everything in place.

The site's Update button, module installs and settings changes all work from then on
exactly as they do on Vercel. An update builds the new version alongside the old one,
checks it starts and can reach its database, switches visitors over, then stops the old
one. If the new version will not start, visitors never see it, and the admin says the
update failed.

## 8. Moving an existing site from Vercel

The site runs on the new box against its own database while the old one carries on, and
you switch over by changing DNS. A few things to get right:

1. **Its settings.** Copy every environment variable from the Vercel project
   **except** `VERCEL_*` and `EDGE_CONFIG`, with `cactus-host env set shop KEY=value`
   (add `--secret` for anything secret). Vercel will not show you a secret value once
   saved, so these come from wherever you kept them. `ENCRYPTION_KEY` must be **exactly**
   the old value, or the site cannot read the credentials it stored encrypted. If nobody
   kept it, change it first on the old site (**Settings → General → Encryption key**,
   up to and including the rotation step) - that leaves you holding the new key, which
   is the one to set here. Do not set `ENCRYPTION_KEY_NEXT` on the new box.
   `SESSION_SECRET` may change; everybody simply signs in again.
2. **Its database** points at the new one: `DATABASE_URL` as in step 2, and `DIRECT_URL`
   unset or the same.
3. **Build and look at it before DNS moves.** `cactus-host build shop`, then point your
   own computer at the box with a line in its hosts file
   (`<server address> example.com`) and click about.
4. **Only one copy may run scheduled jobs.** Two sites on one database would each run
   every job: two invoice emails, two stock imports. Before the new site's first build
   with a real `CRON_SECRET`, switch off the Vercel project's scheduled jobs (its Cron
   Jobs settings), or take that deployment down. Once DNS has moved and you are happy,
   disconnect the Vercel project's Git repository too, so Cactus's own commits stop
   building there.
5. **`SITE_URL` must be set, and be the site's real address** (`https://example.com`, no
   path). On a server the site works out its own public address from the Host header
   Caddy passes, but only accepts one that is `SITE_URL`'s own host or its `www` / bare
   twin; anything else is answered with `SITE_URL`. Admin saves, the Update button and
   sign-in callbacks all depend on it. A site that already has `SITE_URL` from Vercel
   needs nothing more. There are no other new settings.
6. **Its scheduled-job cadence needs nothing by hand.** A site moved off Vercel has a
   `vercel.json` but no `cactus-host.json` yet. cactus-host reads the release's own
   `vercel.json` when there is no `cactus-host.json`, so the site keeps the tick it had
   (say every 15 minutes) rather than dropping to the half-hourly default. The first core
   update on the server writes `cactus-host.json` from the site's current tick, and from
   then on that file is the one that counts.
7. **Switch DNS** in Cloudflare to the new address, proxied. Because Cloudflare sits in
   front, the change is near enough instant for visitors.

## 9. Backups

Three layers, and you want them all:

- **The site's own backup** (admin → Settings → Backups) makes a file you can restore
  into any Cactus site, anywhere.
- **Nightly dumps of every database on the box**, kept for a week locally and copied to
  B2:

  ```bash
  rclone config   # a remote called "b2", type "b2" (the native backend, not S3)
  install -m 0755 /opt/cactus-host/ops/backup-postgres.sh /usr/local/bin/backup-postgres.sh
  cp /opt/cactus-host/ops/cactus-postgres-backup.service /opt/cactus-host/ops/cactus-postgres-backup.timer /etc/systemd/system/
  nano /etc/systemd/system/cactus-postgres-backup.service   # your bucket and folder
  systemctl daemon-reload && systemctl enable --now cactus-postgres-backup.timer
  systemctl start cactus-postgres-backup   # once now, to see it work
  ```

- **Or let cactus-host take each database's backups itself**, on a schedule set per
  database. A site does this from its own admin (Settings → Backup & restore →
  Automatic backups): it picks a folder in its own bucket in the media picker, how
  often, the time (UTC) and how many days of copies to keep. cactus-host makes an
  rclone remote from that site's own storage key (`b2-<site>`, or `s3-<site>` for
  R2, S3, Spaces, Wasabi and MinIO), writes it into root's rclone config (the file
  rclone itself reads; `rcloneConfig` in `config.json` if yours lives elsewhere),
  and copies there. A remote of that name holding a different key is left alone and
  the site is told why. A folder under `media/` is refused, because that part of a
  bucket is served to the public. From the command line:

  ```bash
  cactus-host db schedule blog daily --at 03:30 --keep 30   # or 6h, 12h, weekly (Sundays), off
  cactus-host db schedule blog                              # what it is set to, and how the last run went
  ```

  `ops/backup-postgres.sh` skips any database cactus-host schedules (`cactus-host db
  scheduled <name>` exits 0 for those), so nothing is dumped twice a night. A run
  missed by more than an hour (cactus-host was down) waits for the next one.

- **A copy just before every deploy.** A build dumps the site's database (when it is on
  this server) after `npm ci` and before `npm run build`, which is where the migrations
  run. A dump that fails stops the build, with the live version untouched. The copies
  stay on this server in `/var/lib/cactus-host/snapshots/<site>/`, root only; each kept
  release keeps the copy from when it stopped being live, plus the newest
  `keepReleases`. They are what `rollback --with-database` puts back.

  Restore a nightly one with `pg_restore --clean --if-exists -d <db> <file>.dump`, as `postgres`.
  Try it once on a scratch database before you need it in anger: a backup nobody has
  restored is a hope, not a backup.

If your provider offers snapshots of the whole server, keep them for the small hours,
well away from 03:30.

## 10. Day to day

```bash
cactus-host site list               # every site, its ports and what is live
cactus-host builds shop             # recent builds; * marks the live one
cactus-host logs shop               # the newest build's log
cactus-host build shop              # build the latest commit now
cactus-host rollback shop           # back to the previous version, no build needed
cactus-host rollback shop <build>   # or a particular one
cactus-host rollback shop <build> --with-database   # and its database as it was then
cactus-host env list shop
journalctl -u cactus-shop-a -f      # the site's own output (or -b)
```

A plain rollback leaves the database alone, which is right whenever the newer release's
migrations only added things. `--with-database` also puts back the copy taken when that
release stopped being live, and **everything written since is lost**. It saves the
database as it is now first (so the rollback can be undone the same way), restores the
copy into `<db>__incoming`, swaps the two names while nobody is connected, then starts
the old release. If that release fails its health check, the names swap straight back
and the site carries on as it was. A crash mid-swap can leave `<db>__replaced` behind:
the next restore refuses until you have checked it and dropped it.

**Updating Cactus and modules** from the Oasis Server screen asks the site itself
(`POST /api/internal/host-update` on its live port, with its own token) to do what its
Settings → Updates screen does with "also update modules" ticked, or Modules → Update
all when only modules have news. It commits to the site's repo and starts the build
through cactus-host; the build backs the database up, migrates it, and switches over
once healthy, like any other. A site whose Cactus predates the route has to be updated
once from its own admin first.

Settings changed with `cactus-host env set` reach the site with its next build, exactly
as on Vercel. A running version always keeps the settings it was built with, so a
restart never changes anything by surprise.

**Updating cactus-host itself**: copy the new `cactus-host` folder over `/opt/cactus-host`,
then `systemctl restart cactus-host` (it waits for any build in progress) and
`cactus-host site refresh <site>` for each site, which rewrites its units and Caddy file.
The running slots pick up unit changes on their next restart, which the next build gives
them.

## 11. Other services on the same box

Anything else you run here (a message broker, a worker) is best given its own systemd
unit with a `MemoryMax`, so it cannot take the sites down with it, and its own Linux
user. Nothing about Cactus needs to know.

## 12. Making sites and databases without psql

```bash
cactus-host db create blog --backup b2-blog:Blog/Database-Backups   # prints the connection string once
cactus-host db list                                                 # name, owner, size, where backups go
cactus-host db backup blog                                          # one dump now, copied to its destination
cactus-host db destination blog b2-blog:Blog/Database-Backups       # or --none
cactus-host db schedule blog daily --at 03:30 --keep 30             # cactus-host takes them itself (section 9)
```

`cactus-host site create` is `db create`, then `site add`, with the database already in
the site's settings, so the first build has it and the setup wizard has nothing to paste:

```bash
cactus-host site create blog --repo you/blog-site --domain blog.example.com --backup b2-blog:Blog/Database-Backups
```

Given a Cloudflare API token, it does section 6 as well: the proxied DNS record, Full
(strict), and the zone's origin certificate (key made on the box, saved in
`/etc/caddy/tls/<zone>.pem` and `.key`, reused for the next site in that zone). Use a
**scoped** token (Zone: DNS Edit, Zone: SSL and Certificates Edit), never the account's
global key, in a root-only file named in `config.json`:

```json
"cloudflare": { "apiTokenFile": "/etc/cactus-host/cloudflare-token" }
```

Without one it prints those steps for you to do by hand. Either way, add the deploy key
it prints, then `cactus-host build blog`.

`ops/backup-postgres.sh` copies a database with its own destination there, and every
other database to the script's argument as before.

### The admin API

A site that exists to run the server (and only such a site: never a public shop) can be
given the server's admin token:

```bash
cactus-host admin grant ops      # a new token, into ops's settings as CACTUS_HOST_ADMIN_TOKEN
cactus-host build ops            # settings reach a site with its next build
cactus-host admin status
cactus-host admin revoke         # the admin API then refuses everybody
cactus-host admin audit 50       # the last 50 server-wide actions
```

The token is never printed, and granting again replaces it. It opens `/v1/admin/...`
(every site and its builds, every database, making either) and nothing else; a site's
own token still only ever sees that site. Every change made through it, or through
`db`, `site create` or `admin` on the command line, is one line in
`/var/lib/cactus-host/admin-audit.log`, with no secret in it.

### Renaming a site, moving its repo

```bash
cactus-host site rename shop store   # site name everywhere: folder, units, records, logs, user cactus-store
```

The site is offline while its live version restarts (its two slots keep their ports, so
the new unit can only start once the old one has stopped), usually under a minute. Nothing
is rebuilt, the database keeps its name (it is found from `DATABASE_URL`), and a build
running at the time makes it refuse. Changing a site's install repo (admin API or the
Oasis screen) makes a new deploy key, because GitHub refuses one key on two repos: add it
on the new repo before the next build.

## 13. SSL certificates

```bash
cactus-host cert list shop                    # each domain: which certificate, whether it covers it, expiry, who renews it, Cloudflare in front?
cactus-host cert issue shop www.example.com   # get one for a domain that has none, or one running out
cactus-host cert issue shop www.example.com --renew   # a fresh Let's Encrypt certificate now
```

`cert issue`, and every `site create` and domain add, tries in turn: a certificate
already in `/etc/caddy/tls` that names the domain; a Cloudflare origin certificate (with
`config.cloudflare`, section 12); Let's Encrypt (with `config.letsEncrypt`, below).

Let's Encrypt uses certbot's DNS-01 challenge with certbot's own Cloudflare credentials
file, which cactus-host never reads. Turn it on in `/etc/cactus-host/config.json`, then
`systemctl restart cactus-host`:

```json
"letsEncrypt": { "credentialsFile": "/etc/letsencrypt/cloudflare.ini", "email": null }
```

certbot needs the `python3-certbot-dns-cloudflare` plugin and an account on the box (any
earlier `certbot` run makes one; otherwise set `email`). Certificates are named
`cactus-<domain>` in certbot and copied to `/etc/caddy/tls/letsencrypt-<domain>.{pem,key}`
(root:caddy 0640). `certbot.timer` renews them, and the deploy hook it records with each
one (`/usr/local/bin/cactus-host cert renewed`) installs the renewal and reloads Caddy.
`certbot renew --dry-run` proves the whole chain.

A domain behind Cloudflare's proxy shows visitors Cloudflare's own edge certificate, which
Cloudflare issues and renews; the server's certificate only secures the hop from Cloudflare.
A Cloudflare origin certificate is trusted by Cloudflare alone, so such a domain must stay
proxied. `cert list` says which domains are behind Cloudflare.

## 14. Monitoring

`cactus-monitor` watches the box and every site and keeps the history behind Oasis's
Server › Status tab: CPU, memory, disks, network and each site's share of them, visitor
traffic, Postgres, uptime checks, logs, events, alerts and security. It is the same code as
cactus-host (`cactus-host monitor`), run as a service of its own so it can never get in the
way of a deploy, and it writes only `/var/lib/cactus-host/monitor/`.

Install it once, after copying the new cactus-host to `/opt/cactus-host`:

```bash
install -m 0644 /opt/cactus-host/ops/cactus-monitor.service /etc/systemd/system/
mkdir -p /etc/systemd/journald.conf.d
install -m 0644 /opt/cactus-host/ops/journald-cactus.conf /etc/systemd/journald.conf.d/cactus.conf
systemctl restart systemd-journald
apt install -y smartmontools
systemctl daemon-reload
systemctl enable --now cactus-monitor
```

Then, for each site, `cactus-host site refresh <site>`. That adds a JSON access log to its
Caddy file (`/var/log/caddy/<site>.access.log`, rolled at 50 MB and kept 30 days - it holds
visitor addresses) with a graceful Caddy reload, and rewrites its units into a slice of its
own (`cactus-<site>.slice`, under `cactus.slice`), which its builds share. Nothing restarts:
the running copy moves into the slice at the site's next deploy, and is measured where it is
until then. Until it is refreshed, a site's traffic figures stay empty.

`cactus-host monitor status` shows the newest sample and anything the monitor cannot read.

**Postgres's slowest statements** need `pg_stat_statements`, which takes one Postgres
restart (every site loses its database for a few seconds - pick a quiet moment):

```bash
echo "shared_preload_libraries = 'pg_stat_statements'" > /etc/postgresql/18/main/conf.d/statements.conf
systemctl restart postgresql
sudo -u postgres psql -d postgres -c 'CREATE EXTENSION IF NOT EXISTS pg_stat_statements'
```

**Each site's own network traffic** (its calls to payment, email and other APIs, which never
pass through Caddy) is counted by an nftables table, `inet cactus_acct`, that the monitor
writes itself. It only counts - it accepts every packet and never blocks one - and it is
rewritten when sites come and go. `nft list table inet cactus_acct` shows it.

**Alerts** are emailed by the Oasis site (its cron job collects them once a minute) to the
addresses in Settings › Server. Rules, quiet periods, how often to sample and how long to
keep history are all set there too. Because nothing on a dead server can send an email, set
an outside heartbeat (healthchecks.io or similar) in the same place: the monitor pings it
once a minute, and it emails you when the pings stop.

The "Build ran short of memory" rule reads the swap peak systemd reports when each build
step ends, so it needs systemd 256 or newer (older versions report no peak and the rule
stays quiet). A box whose rules were saved in Settings › Server before the rule existed
keeps its saved list: add an event rule for `build.memory` there to get it.

**Cloudflare figures** (what each site delivered to visitors, cache included) are read by
the Oasis site from its own environment: `CLOUDFLARE_EMAIL` and `CLOUDFLARE_GLOBAL_KEY`, or
a `CLOUDFLARE_API_TOKEN` with Analytics: Read.

```bash
cactus-host env set oasis CLOUDFLARE_EMAIL=you@example.com
cactus-host env set oasis CLOUDFLARE_GLOBAL_KEY=... --secret
cactus-host build oasis
```

**Another monitoring system** (Grafana, Prometheus) can read the same live figures:
`cactus-host monitor token` prints a read-only token for `GET /v1/metrics` on cactus-host's
port, in Prometheus's text format. It reads figures and nothing else.

## Where things live

| What | Where |
| --- | --- |
| cactus-host | `/opt/cactus-host`, config in `/etc/cactus-host/config.json` |
| Its records, build logs, code mirrors | `/var/lib/cactus-host` (root only) |
| SSL certificates | `/etc/caddy/tls` (origin: `<zone>.{pem,key}`; Let's Encrypt: `letsencrypt-<domain>.{pem,key}`, from `/etc/letsencrypt/live/cactus-<domain>`) |
| Database backup destinations, admin token hash, audit log | `/var/lib/cactus-host/databases.json`, `admin.json`, `admin-audit.log` |
| Deploy keys | `/etc/cactus-host/keys` (root only) |
| A site's files | `/srv/cactus/<site>/` |
| A site's settings | `/srv/cactus/<site>/env` (that site's user only) |
| A site's versions | `/srv/cactus/<site>/releases/<build>/` |
| A site's Caddy file | `/etc/caddy/sites/<site>.caddy` (rewritten by cactus-host) |
| Its services | `cactus-<site>-a`, `cactus-<site>-b`, in `cactus-<site>.slice` |
| Monitoring history, live sample, settings | `/var/lib/cactus-host/monitor/` (`metrics.db`, `live.json`, `settings.json`) |
| Each site's access log | `/var/log/caddy/<site>.access.log` |

### Installing updates from Oasis

Server › Status › Security lists what `apt-get -s dist-upgrade` would do and has a button
to do it. The install runs in its own unit, `cactus-server-updates.service`, so it survives
Caddy or cactus-host restarting. It keeps existing config files and never prompts, and
needrestart only lists services rather than restarting them. Its log is
`/var/lib/cactus-host/monitor/updates.log`, and it is stopped after 30 minutes.

The restart button appears only when `/var/run/reboot-required` exists, and is refused while
an install or a site build is running. It runs `shutdown -r +1`, so `shutdown -c` cancels it
within that minute. Updates held back by Ubuntu's phased rollout are named on the screen and
are left alone. Both buttons are in the audit log.

## 15. Direct (grey cloud) domains

Cloudflare's proxy ends the visitor's connection and opens its own to Caddy, so a site
behind it can never learn the visitor's source port. Most sites never need it. HMRC's
Gov-Client-Public-Port header does (the UK Bookkeeping module), so a name for that has to
be reached **directly**:

1. In Cloudflare, an `A` record for the name pointing at the server, proxy **off** (grey
   cloud, "DNS only").
2. Port 443 open to everyone, not just Cloudflare's ranges (`ufw allow 443/tcp`). This makes
   the box reachable without Cloudflare for every site on it, which is the price.
3. `cactus-host domain add shop books.example.com --direct`
4. `cactus-host domain check shop books.example.com`

What `--direct` changes for that one name, and nothing else on the site:

- It is **served in full**, not redirected to the primary domain. The same install answers
  on both names.
- It only ever gets a certificate of its **own**. The site's and server's certificates are
  Cloudflare origin certificates, which browsers reject. With `config.letsEncrypt` set up
  (section 13), `domain add --direct` gets a Let's Encrypt certificate straight away, by DNS,
  so port 80 can stay shut. Without it Caddy tries on its own, which needs ports 80 and 443
  open and **no other loaded certificate covering the name**: Caddy will not request one
  while, say, a `*.example.com` origin certificate matches, and serves that instead.
  `cert list` flags both cases; `cert issue <site> <name>` fixes them.
- Caddy passes the visitor's real source port to the site in a `Forwarded: for="ip:port"`
  header, replacing any value the visitor sent.

Rules: never use `--direct` for a name that is proxied (the port would be Cloudflare's, not
the visitor's), and expect the name to have no CDN or DDoS shield, so keep it for the few
screens that need it. `cert list` says `behind Cloudflare` if the grey cloud was forgotten.
Sign in on the direct name with email and password: passkeys and sessions are per hostname.
The HMRC connection itself (the Government Gateway consent) still has to be made from the
primary domain, because HMRC return the browser to the one redirect address registered
with them.
