# Product 3D views

Some things are hard to sell from a photograph. A chair has a back, a lamp has a shape that a single angle flatters or ruins, and a shopper who cannot see round the thing tends to go and look somewhere they can.

This module lets you upload a 3D model to a product - or to one of its variations - and leads the product gallery with it. On a product that has a model the big view opens on the model rather than a photograph, and its thumbnail sits at the front of the strip with a small **3D** badge, turning slowly on its own so nobody has to be told it does something. A shopper can turn it, slide it about and zoom in as close as they like from the off; the photographs are right there in the strip for anyone who would rather see one.

Requires the **Shop** module. It works alongside **Shop Variations** if you have it, and perfectly well without.

---

## On your shop's listing pages

A product with a model also gets a small **3D** badge on its picture wherever it's listed - a category page, a collection, a search result. Tapping it swaps the photograph for the live model, right there in the tile.

If the product has variations, left and right arrows appear on the model too, letting a shopper flick through each variation's own model without leaving the listing - the same way the arrows on the photograph flick through each variation's picture. It opens on whichever variation's photo the shopper was already looking at. A tap on the close button hands the picture and its arrows straight back.

---

## Adding a 3D model

1. Open a product under **Shop → Catalogue**.
2. Go to the **3D views** tab.
3. If the product has variations, pick what the model is for: **the whole product**, or one particular variation.
4. Click **Add a 3D model**, then either pick a file you have uploaded before or upload a new one. The picker opens in the product's own 3d folder (see [Where the files live](#where-the-files-live)), so this product's models are what you see first - you can still browse into any other folder, and the search box covers the whole library.

That is the whole job. The model appears on the product page straight away - there is no layout to edit and no block to drag in. Your photographs stay exactly where they are, just behind the 3D view, which now leads the strip and opens the gallery.

To remove one, click **Remove** next to it in the list. A model you uploaded here is deleted properly rather than merely hidden, so it stops costing you storage - though not while the same file is still in use elsewhere on the product, in which case it waits until the last thing using it has gone. A file you picked from your media library is never deleted: it was yours before you attached it, so removing the model only unhooks it and leaves the file exactly where you keep it.

### Straight onto a variation

If you have **Shop Variations**, there is a quicker route for models that belong to one particular variation. The **Variations** tab now has a **3D** column sitting next to the Image column, and it behaves the way the picture beside it does. Click the **+** and you can either pick a 3D file you have uploaded before - the same idea as choosing an existing picture - or upload a new one; dropping a file straight onto the row still uploads it in one go. Either way that variation ends up with its model, with no dropdown and no leaving the table.

Both routes do exactly the same thing, so use whichever suits. The **3D views** tab is still the only place to put a model against the **whole product** rather than one variation.

**Click a file's badge to look at it.** Once a variation has a model, the little **GLB** (or OBJ, or FBX) badge in that row is a button. Click it and the model opens in a window you can drag, turn and zoom, lit the way a shopper's would be - and, on a product set up with the material configurator, painted with that variation's own finishes rather than shown as a bare grey shell. Handy when forty near-identically named files have gone onto forty rows and you want to be sure the oak one really did land on the oak row. **Esc** closes it, as does clicking outside.

One difference worth knowing: a model uploads the moment you drop it, rather than waiting for **Save** like the prices and stock counts in the same table. A file has either arrived or it hasn't, and pretending otherwise is a good way to lose one.

---

## Which file to use

**Use GLB if you have the choice.** It packs the shape, the colours and the textures into a single file, which is exactly what a web page wants.

| Format | How it does |
| --- | --- |
| **GLB** | The one to use. Everything in one file. |
| glTF | Fine, but if your model came as a `.gltf` with separate files beside it, only the shape will arrive. Export it as GLB instead. |
| OBJ | Works, but carries no colours of its own, so it shows in plain grey. |
| FBX | Works. Tends to make big files. |
| 3DS | Works. It is an old format and it looks it. |

Models can be up to **50 MB**. Bear in mind every shopper who opens that product downloads it, so smaller is kinder - and usually looks no worse.

### Cactus slims your models down for you

Upload a GLB and Cactus compresses it on the way in. Design tools are built for the person editing the model rather than the shopper downloading it, so a fresh export routinely carries several copies of the same part, materials left over from things that were deleted, and textures at four times the detail any screen can show. That all gets tidied up, and the saving is usually well over half the file.

**It does not change how the model looks.** Nothing is simplified or smoothed and no detail is thrown away - it is the same shapes and the same materials, packed far more sensibly. What shoppers notice is the product appearing in a fraction of the time, which on a phone is often the difference between looking at it and giving up.

There is nothing to switch on. The file picks up a green **✓ Optimised** badge in your media library once it is done, and models you uploaded before this existed can be slimmed down from there whenever you like - see [Managing media](Managing-media#slimming-down-3d-models). Only GLB files get this treatment; OBJ, FBX and 3DS are stored exactly as you sent them, which is one more reason to use GLB.

**It also straightens out one thing suppliers' models get away with and ours cannot.** Catalogue tools shade a whole range from one shared swatch a few pixels across, each part told to read a single pixel of it. Re-cut a part so a shopper's finish tiles across it at a real size and that reading starts to wander, which draws broad bands of the wrong sheen down a desk top - right picture, right grain, stripes of polish. Cactus spots it on the way in, works out the shade the part was standing on and pins it there, so the surface goes back to one honest finish. Models using the trick as intended are left exactly as they are.

If you would rather do the compressing yourself with your own tools, that works too - Cactus reads the usual compressed formats, including the newer compressed textures that keep a model light on a phone's memory as well as on its download.

### Models that move

If your GLB has an animation saved inside it, the viewer puts a button on the picture. Press it and the product does the thing - the doors swing open, the drawer slides out, the power socket rises out of the desk top - and stays that way. Press it again and it goes back. A desk with a lifting column, a chair arm folding down, a cupboard that opens: if the file does it, the button does it.

There is nothing to switch on and nothing to configure. The movement is part of the file, so it is your 3D person's decision rather than a setting here, and a product that should move differently needs a new file rather than a new tick box. A product whose file has no animation in it simply has no button, and nothing else about it changes.

The button says what it will do next - "Open the doors" before, "Close the doors" after - so a shopper using a screen reader is told as much as one looking at it.

Four things worth knowing:

- **It is one movement, run both ways.** Your 3D person saves one animation of the product opening; closing is that same animation played backwards. There is no second "closing" file to author, and no way for the two to drift apart.
- **Pressing it halfway through turns it round on the spot.** Nothing queues up and nothing jumps, so a shopper prodding the button repeatedly out of curiosity gets exactly what they asked for and the button never lies about what the model is doing.
- **Only the full viewer has the button.** Thumbnails stay still, which is rather the point of a thumbnail.
- **A shopper who has asked their device for less on-screen movement still gets the button.** Pressing it shows them the open cupboard straight away rather than a performance of it opening. Their setting is about motion, not about being shut out of seeing inside the product.

#### Click a part to open it

Some products open one bit at a time: a filing cabinet's drawers, say. For those your 3D person can mark each moving part's handle in the file, and the viewer drops the button altogether. The shopper clicks a handle and that drawer slides out; clicks it again and it goes back. Only one drawer in a set is open at a time, and they take turns: click a second drawer and the first one closes, then the second slides out once it has shut. (Click the waiting drawer again to cancel it, or another to swap it; with reduced motion on, everything simply jumps.) Which is also how a real filing cabinet prefers to be treated.

- **Hover a handle with a mouse** and the pointer changes, with a small "Open" or "Close" tag beside it saying what a click will do. Touch screens have no hover, so a tap simply does it.
- **Dragging to turn the model never opens anything.** A click only counts if the pointer barely moved.
- **Keyboard and screen reader users get real buttons** - "Open the top drawer", "Open the bottom drawer" and so on - which appear in the top corner the moment they tab into the viewer, and stay in step with whatever a mouse has done.
- **Less on-screen movement** is honoured as before: the drawer is simply open, and the one it closes is simply shut.
- **The zoom makes room** for the biggest single open drawer, rather than for every drawer open at once, which no shopper can manage anyway.

The marking lives in the file, so this is a conversation with your 3D person rather than a setting here. Files without the marks still carry on exactly as before, with their one "Open the doors" button. The Impulse cupboards (the four-height lockable, desk-high, mobile on castors, and the tall open shelves) are marked now: click either door's handle and that door swings open on its own, click the other and it opens too, so both can stand open together, which is more than can be said for the drawers. The high-gloss desk-high cupboard and the high-gloss twin cupboards work the same way (the twins have four handles, one per door, so their keyboard buttons also say which cupboard: "Open the left door of the right cupboard"). The keyboard buttons read "Open the left door" and "Open the right door". Unlike drawers, doors are not in a group, so nothing waits for anything else; the zoom makes room for both open at once.

**For your 3D person:** one animation per part (for example `Drawer1Open`), each running that part from shut to open. One animation may move several pieces at once - a drawer and the runner rails that slide half as far with it, say - and they all travel together. Give the node holding the handle the glTF extras `{ "p3dClip": "Drawer1Open", "p3dGroup": "drawers" }`; parts sharing a `p3dGroup` open one after another (the open one closes first, then the next opens - the viewer does the waiting, nothing in the file), and a part with no group opens on its own (that is how a pair of doors, `LeftDoorOpen` and `RightDoorOpen`, each with its handle marked and no group, both stand open at once; a cupboard's lock tongue belongs in the right-hand clip only, since one node driven by two clips would blend at half strength). Optionally mark the moving drawer itself with `{ "p3dDrawer": 1 }` (1 is the top) and the buttons name it by position. Save the file with everything shut.

One thing to weigh up with your 3D person: a model that opens usually has to carry the bits that only matter once it is open - hinges, runners, the inside of the lock - so it is a bigger file than the same product modelled shut. Worth it for a cupboard whose selling point is what fits inside. Less obviously worth it for something whose doors are the least interesting thing about it.

### DWG and USDZ are not accepted

Two formats people reasonably expect are turned away at the door, and it is better to say why than to take the file and do nothing with it.

**DWG** is AutoCAD's own format. Nothing in any web browser can read one - turning it into something a shopper could see needs a separate paid conversion service. If your model started life in AutoCAD, export it as GLB or FBX and upload that.

**USDZ** is Apple's format for their augmented-reality preview. It only does anything on an iPhone or iPad, where it takes over the whole screen, and does nothing whatsoever on a computer or an Android phone. Since the entire point here is a model a shopper can turn round inside your product page, USDZ cannot do the job as an upload.

That does not mean no augmented reality - quite the opposite. You do not need to upload anything for it: the viewer builds the AR view itself, on the phone, from the model you already have. See [View in your room](#view-in-your-room-ar) below.

---

## Products with variations

If you have **Shop Variations** installed, each variation can carry its own model - the oak version and the walnut version of the same chair, say.

The quickest way to set one is the **3D** column on the product's **Variations** tab - drop a file onto the row, exactly as you would a photograph. The **3D views** tab's **Attach to** dropdown does the same job and is the only way to reach the whole product.

The rules are meant to match what a shopper expects:

- A model on **the whole product** shows while nothing more specific is on offer.
- Models on **variations** stay tucked away until the shopper actually picks that variation - the same way the photographs behave, where a variation's own picture only turns up once it is chosen. Nobody is shown oak, walnut and ash all at once before they have decided anything.
- Once a shopper **picks a variation that carries its own model**, that model takes over and the whole product's own drops out of the strip. The shopper is looking at the exact thing they have configured, so a second, near-identical thumbnail of the generic one is only there to be clicked by mistake. Other variations' models go too - leaving the oak one on screen after somebody picked walnut is worse than showing nothing.
- If the variation they pick has **no model of its own**, the product's own model stays put rather than the strip emptying.
- If several variations share the same model file - a run of sizes in one shape, typically - upload it against each of them. The gallery works out they are the same file and shows it **once**, not once per size.
- Changing one option away from a fully picked variation doesn't blank the model - it stays put until a new full combination is chosen (or nothing is picked at all), rather than flicking back to a photo mid-choice.
- Once the page has settled, the shop quietly fetches the product's other models and fabric colours in the background, so switching to a different option shows the new model or colour near-instantly rather than after a short wait. It only ever runs after the page is ready, so it never holds up the first view a shopper sees.
- When an option change swaps in a **different model** - a headrest appearing, a different base - the viewer keeps the shopper's viewing angle and zoom rather than snapping back to the opening view. Someone peering at a corner stays on that corner while the model changes under them, and the **Reset view** button still takes them back to the opening framing if they want it. If they hadn't touched the model yet, the slow turn simply carries on from where it was.
- **Reset options** on a product with choices puts the model away with everything else. The shopper is back to the product's own view, not still looking at the variation they had built.

### The scroll wheel stays the page's until it's asked for

Scrolling down a product page and having it stop dead because the pointer happened to cross the model - which then zooms instead - is the single most disliked thing a 3D view can do. So it doesn't.

The viewer leaves the wheel alone until the shopper clicks or taps in it, and says so with a small **Click to interact** label in the bottom-left corner. One click and the label goes, the wheel is the model's, and **Reset view** takes its usual place in the corner once there's a view worth resetting. Dragging to turn the model has never needed asking for and still doesn't - nobody arrives at a drag by scrolling past. Tabbing onto the model with the keyboard counts as asking too, so the zoom keys work for someone with no mouse to click with. A shopper who changes an option after all that keeps the wheel they've already earned rather than being asked again.

### Full screen on the product page

Once the model is loaded, a **full screen** control sits in the top-right corner of the viewer. Tap it and the same model fills the browser window - not the phone's own full-screen mode, just the page - with the angle and zoom you already had. A **close** control in the top-right corner, or **Esc** on a keyboard, hands the gallery back. The listing-page **3D** overlay on a product card has the same control if you open the model there.

---

## The material configurator

Some products are the same shape in a great many finishes - a chair offered in two dozen seat colours and two dozen back colours is nine hundred-odd combinations, and uploading a model for each is a day nobody wants. The material configurator does it the other way round: the variation's own model is **re-covered live** as the shopper picks. Change the seat colour and the seat fabric changes on the model in front of them; change the desk top and the laminate changes. It is not only for cloth - upholstery, wood, veneer, laminate, metal, anything whose surface the shopper gets to choose works the same way. No reload, no separate file per finish.

It sits below the model list on the **3D views** tab, and appears only on a product that has variations. To set it up you need four things in place first:

1. **The model has named material parts, and a texture map.** When your 3D file was made, each surface needs a name - "Fabric seat" and "Oak top", say. Click **Detect from model** and the configurator lists the names it finds. If it finds none, the file's surfaces were not named, and your supplier will need to name them. The file also needs its **texture map** (your supplier may call it UV mapping) left in: it is the bit that says how a flat piece of material wraps round a shape, and without it there is no way to work out how big the weave should be drawn. Where it is missing, each part says **no texture map in this model** and pressing Detect again will not help - the file wants re-exporting with the mapping included.
2. **A material per part.** Point each material part of the model at wherever your finishes live, in the **Colour from** box. Like the size box below it, the list is grouped: **Attributes**, for a **Picture swatches** attribute - an "Upholstery" or "Veneer" attribute whose values each carry a photo of the real material - and **Variation options**, for a chooser on the product's own Variations tab whose values carry swatches, which is where the finishes live on a shop that built its variations straight from that screen, and, on a product sold with accessories, **Add-on options** for the choosers belonging to those (see below). Either way the part is painted from whichever value the shopper's chosen variation carries. A picture swatch also records how big the real material is, so pointing a part at one settles both what it looks like and how it should be scaled, with nothing else to keep in step - and a variation option showing the same swatch pictures is scaled by the very same recorded sizes. Choosers with nothing visual about them - a "Width", a "Seats" - are left off the list, there being nothing to paint with. Where a part isn't the shopper's to choose - a painted frame, a powder-coated leg, a black plastic foot - choose **Manual** in the **Colour from** box instead and set one fixed colour for it, either from the colour picker or by pasting a hex code such as `#7a5c3a`. That part is then painted the same colour on every variation, with no option to set up and nothing for the shopper to pick.
3. **A size on each swatch.** Swatches come at real-world sizes - a 10×10 cm sample and a 20×20 cm sample tile differently on the same seat - so the texture is drawn at true scale. That size lives on the swatch itself: go to **Shop → Product attributes**, and beside each picture swatch type its real size ("20cm", "200mm", a plain "20" - all read alike). There is nothing to set here in the configurator. Set it once against the oak and every product painted with oak is scaled correctly, for good. A swatch you haven't got round to sizing simply shows in the right colour, untiled, until you do.
4. **One real measurement of the product.** To turn "this swatch is 20 cm" into the right number of tiles on the seat, the system needs the model's real size - and a 3D file doesn't reliably say whether it was built in millimetres or metres. So you give it one real dimension, and one is genuinely all it needs. In the configurator's **Overall size** section, the **Scale by** box picks which dimension you are giving it: **Overall height** or **Overall width**. Choose whichever your variations actually differ by - height for a chair that comes in three seat heights, width for a bench or a sideboard that comes in three lengths at one height. Then point the box beside it at whatever already records that measurement. The list is grouped in two: **Attributes**, for a Product Attribute (for example "Overall Height", or "Overall Width") holding the measurement in cm per variation, and **Variation options**, for one of the choosers on the product's own Variations tab - which is where the size lives on a shop that built its variations out of a plain "Size" dropdown rather than out of attributes. Either way the value needs to read as a real measurement ("140cm", "1.4m"), since that is the number being used. Where every variation is the same - most products that vary in colour alone - choose **Manual** there instead and type the measurement in once. From that one number the system works out the true size of every surface and scales the texture itself. **There is no scale slider to nudge** - it's all worked out.

   It is deliberately one or the other and never both: a second measurement could only ever disagree with the first, and there is nothing useful to do with a disagreement. One note on width - it is read left to right as the model was built, so a file that arrived lying on its side wants re-exporting the right way up rather than a number fudged to suit.

**Models that show an add-on as well.** A model can be tagged to an add-on combination, so the shopper who ticks the screen sees the desk with its screens on rather than the bare desk (see [Showing a product with its add-ons](#showing-a-product-with-its-add-ons)). Such a file is not the size of the product: a desk 86.5cm high measures about 130cm to the top of its screen, and if the shop goes on using the product's own measurement for it, every finish on that file - the desk's own wood as much as the screen's fabric - is drawn about half again too big. Nothing looks broken; the colours are all correct and only the grain is the wrong size, which is exactly why it is worth saying.

   So as soon as a product has a model tagged that way, the configurator grows a **Sizes with add-ons in shot** section listing those files, with a box for each. Type the real measurement of the whole thing with the add-on included - top of the screen, not top of the desk - in the same dimension you chose to scale by. Leave one empty and it says so, in red, rather than quietly getting it wrong. The box beside each one shows what the file itself measures and what your number works out to per unit, so a "1300mm" typed where you meant "130cm" shows up on the spot as a figure ten times its neighbours.

**Turning a texture round.** Grain, weave and brushed metal all run in a direction, and a 3D file now and then arrives with one laid the wrong way - a wood grain running across a desk top rather than along it. Rather than sending the file back to whoever built it, set the **Rotation** box on that part: it's in degrees, so 90 lays the grain the other way round and anything in between works for a panel whose grain runs at an angle. It turns the pattern about the middle of the part, so nothing slides out of place, and it leaves the scale alone. A part set to a fixed colour has no Rotation box, a flat colour having no direction to speak of.

**Which model gets coloured.** Whatever model the chosen variation carries. Attach a model to each variation from the **3D** column on the **Variations** tab, exactly as you would its picture; if a shape changes rather than just its colour - a headrest that is there on one option and not on another - that is simply a different file on that variation, no special rule to set. Variations that are the same shape can share one file, uploaded against each. If a variation has no model of its own, the product's own model stands in. (This is also why the height is set per variation: a taller model is genuinely taller.)

Shoppers see your 3D models in the gallery as normal - the product's own to begin with, replaced by the variation's own once they pick a variation that has one. Once they have settled on a full combination, that variation's model leads the view, painted with the colours they chose, updating as they change their mind. There is no separate thumbnail per colour to wade through.

A shopper who would rather look at the photographs keeps them. Click a picture in the strip and the big view is theirs from then on: change a finish and they get that finish's first photograph, not the model put back over the top of it. The 3D thumbnail stays in the strip throughout, and one click on it hands the view back to the model - after which a change of finish leads with the model again, as before.

**When a model won't load.** If a model refuses to load - a damaged file, a dropped connection - the big view quietly swaps to the product's photograph instead of sitting there apologising, and the model's thumbnail is greyed out and marked **Unavailable** so nobody clicks into a dead end. When the shopper then changes an option, the next model is loaded behind the scenes first; if it arrives safely the view swings back to 3D and the thumbnail comes back to life, and if it doesn't, they simply stay on the photograph. Worth a look at the file if you see it happen on your own shop: re-uploading it from the product's **3D** section is usually the cure.

**When a browser can't do 3D at all.** A small number of computers can't draw 3D in the browser - an old graphics card the browser has blacklisted, 3D switched off in the settings, that sort of thing. Nobody on such a machine could see a model on any website, so rather than offer them one that will never turn up, the product page quietly becomes an ordinary photo gallery: no 3D thumbnail, no 3D badge on product listings, and the big view opens on your photographs. It doesn't download any model files on their behalf either. Everyone else carries on as normal. If a customer tells you they can't see your 3D models, this is the usual reason, and there is nothing wrong with your files.

**Showing a variation's model before anyone has chosen.** Where a range's best model belongs to one particular variation rather than to the product itself, tick **3D up front** against that row on the **Variations** tab and its model joins the opening view, sitting behind the product's own. Handy where the product has no model of its own at all: promote the one variation that has, and the product page opens on something you can spin instead of a flat photograph. It stays put until every option has been answered and steps aside the moment one has, so it never ends up answering for a choice they didn't make - and equally never vanishes, or swaps itself for a different model, while the shopper is still working through the options. A neighbouring **Image up front** box does the same job for that variation's photograph - tick either, both, or neither, since the combination worth leading with in 3D is not always the one with your best picture. The whole rule is written up under [Shop variations](Shop-variations#showing-off-a-finish-before-anyone-has-chosen).

While a freshly picked finish is on its way - the first time each colour is chosen, its material has to be fetched - the model shows a gentle shimmer and a small **Loading material…** note, so nobody is left wondering whether their click took. The model stays on screen and can still be turned while it waits, and a colour already seen appears at once with no shimmer at all.

**Two things to finish off:** each picture swatch needs its **size** typed in on the **Product attributes** screen, and each variation needs its **overall height or width** - whichever you chose to scale by - filled in on the **Attributes** tab, unless you typed that measurement in by hand, in which case there is nothing left to fill. Where either is missing, that surface still shows in the right colour - only its scale sits neutral until you fill the values in, so the product works from day one.

**Where a colour has no swatch picture behind it.** Every colour a shopper can pick needs a picture on it for the 3D view to have anything to paint with. Where one has been added loose - typed straight onto the **Variations** tab rather than picked from your shop's material list, so it carries no picture - that part of the model simply shows the finish the 3D file itself was built in, and goes on showing it until you give the colour a picture. It does **not** keep the colour the shopper was looking at a moment ago, which is the far worse of the two: a chair back left in the previous fabric looks like a combination you sell, and reads as the shop quoting for something it will never send. If you spot a part of a model stubbornly showing the file's own plain finish while everything around it colours in, that colour is the one to go and look at.

**If you swap out or add to a product's 3D files.** Attach a new model, or a replacement of the same file, and the shop measures it as it draws it - the weave comes out at its proper size straight away, with no panel to open and no button to press. A file's size and how its finish is mapped are both things the viewer can see for itself, so it reads them off the model rather than waiting to be told.

This matters most for a file that is not quite like its neighbours. Where one model in a range comes back from the supplier mapped at a different scale to the rest - easily done, and invisible until it is on screen - it is now measured on its own terms and drawn to match, instead of borrowing a figure taken from a different file.

Opening the material configurator still re-measures everything and saves it, and you will still see a note saying it has; that remains worth doing so the saved setup matches what is attached. But it is no longer the difference between a finish at true size and one that is not. The two measurements that stay yours to fill in are the ones no model can state about itself: each swatch's **size**, and each variation's **overall height or width**. Where either is missing, that surface still shows in the right colour and only its scale sits neutral, exactly as before.

**Where an attribute is the same on every variation.** Not every finish changes from one variation to the next. The legs on a desk range, or the frame on a chair, are often one finish across the lot - and on the **Product attributes** screen that sort of attribute is set once on the product itself rather than variation by variation. Point a material part at one of those and it paints exactly as it would a per-variation attribute: every variation shows the finish set on the product. The same goes for the overall height or width you scale by, which on most ranges is one measurement for the whole product. Where a variation does carry a value of its own for that attribute, that one wins - so a range with one leg finish throughout, bar the one variation that comes in black, needs nothing more than setting black on that variation.

Because a finish set that way is known before the shopper has chosen anything, it shows on the product's opening 3D view too, rather than waiting for a full combination to be picked. The parts that do depend on their choices stay as the model file has them until they choose.

**Where the same attribute is used twice.** A product can put one attribute up more than once, each copy under a name of its own - a chair whose "Fabric" attribute appears as **Seat fabric** and again as **Back fabric**, rather than two near-identical attributes in your shop's vocabulary. The configurator's **Overall height from** / **Overall width from** and **Colour from** boxes list each copy separately, under the name you gave it, so a material part is pointed at the one that actually carries its values. Pick **Seat fabric** for the seat and **Back fabric** for the back and each part is painted from its own, instead of both quietly taking whichever came first. Products that use an attribute once see it once, exactly as before, and nothing you set up previously needs revisiting.

**Painting the accessory in a combined view.** Where a product is shown with one of its add-ons fitted - a desk drawn with the pedestal that goes under it - the combined model carries the accessory's parts as well as the product's, and the shopper picks that accessory's finish on the accessory, not on the desk. So the **Colour from** box lists a third group, **Add-on options**, holding the choosers belonging to every accessory the product can be bought with, each one named after the accessory it came from. Point the pedestal's carcass at the pedestal's own Finish and it paints itself as the shopper picks; do the same for its handles and they follow suit. The list follows the chain, so an accessory that has accessories of its own - a set of handles for the pedestal - is offered too. A product with no add-ons, or a shop without the add-ons feature, sees no such group and nothing changes.

Two things worth knowing. A part is only painted where the accessory is actually ticked, so an untouched accessory leaves its parts exactly as the model file has them. And a colour with no swatch picture behind it paints nothing at all, quietly, so any finish you expect to see on the model needs its picture setting on the **Product attributes** or **Variations** screen first.

**If you set one up the old way.** Products configured before the sizes moved onto the swatches keep working exactly as they did, including any part pointed at a variation option rather than an attribute - nothing is re-pointed behind your back and nothing needs revisiting.

Better still, those keep scaling properly too. Where a variation option shows the **same swatch picture** as one of your picture swatches - which is usually the case, since most shops photograph a swatch once and use it in both places - the size you typed against the picture is used, whichever of the two the part happens to be pointed at. So setting the sizes up on the **Product attributes** screen is enough on its own: you don't need to go back and re-point older products at anything.

A part on a fixed colour needs none of this, so it shows no size or rotation settings at all.

The configurator only starts colouring for shoppers once you have set up **at least one material part** and saved. Leave it untouched and your product behaves exactly as any other 3D product does.

**Leather and vinyl look the part, on their own.** Swapping between a cloth and a leather is more than a colour change: leather catches the light in a way a wool never does, and painting a leather swatch onto a surface built as cloth used to leave it looking as flat as the cloth beside it. The only way round it was a second copy of the whole model with a shinier seat on it, kept in step with the first by hand forever.

So Cactus reads the swatch's own name. Any finish with the word **leather** or **vinyl** in it - "Soft Leather", "Bonded Leather", "Leatherette", "Faux Leather", "Anti-microbial Vinyl", however your supplier writes it - is given a soft sheen automatically, and every other finish is painted exactly as it was before. Vinyl gets the same sheen as leather, being the same sort of wipe-clean coated surface under a different name. Nothing to set up and nothing to tick: name your leathers as leathers and your vinyls as vinyls, which you almost certainly already do, and the shopper switching from the wool to the leather sees the surface change as well as the colour. Switch back and the sheen goes with it.

It reads the picture's filename too, so a colour listed as plain "Black" that points at a `black-leather` swatch is caught just the same. Only the swatch's own name counts, not the folder it sits in, so a wool filed under a "leather-chairs" product is left well alone. And it works whichever way your finishes are set up - a picture swatch attribute, a chooser on the Variations tab, even a leather offered as a plain colour dot with no photo behind it. The configurator's own preview shows the sheen too, so what you see while setting the product up is what the shopper gets.

### Showing a product with its add-ons

Where a product offers accessories through [Product add-ons](Product-Add-ons), the 3D view can show the product *with* them rather than on its own - a bench desk drawn with its privacy screens the moment the shopper ticks the screen, and back to the bare desk when they untick it.

It takes two things. First, a model file that shows the pair together, attached to the product exactly as any other model is. Second, a **tag** on that file saying which add-on combination it is showing: beside every model on the **3D views** tab there is a small **＋ tag** button, and typing a short key into it - `screens`, say - marks the file as "this product, with the screens on". A file with no tag is the base model, which is what every model you already have is, and nothing about them changes.

The key you type has to match the one set on the add-on itself, on the product's **Add-ons** tab. Set the same word in both places and the two are joined up; leave the add-on's blank and the 3D view simply never asks for the tagged file. Where a shopper picks a combination you have no tagged file for, they see the plain product - never a guess at something in between.

Two things worth knowing. The tagged file must carry a size of its own, in **Sizes with add-ons in shot** - it is a different size from the product, and the configurator will tell you in red if you have not given it one. And the add-on's own finishes paint from the add-on's *own* options: point a material part at the screen listing's "Upholstery Colour" and the shopper choosing their screen fabric sees it change on the desk, while the desk's top and frame go on following the desk's own choosers.

### Not yet, but on the list

- **Other shiny finishes.** Only leather and vinyl are spotted by name at the moment. A high-gloss lacquer or a polished chrome offered as a swatch is still painted with the finish the model file was built in.
- **Rectangular swatches.** A 10×20 cm swatch is read as 10 for now; square swatches are exact.

---

## View in your room (AR)

Turning a chair round on screen tells a shopper what it looks like. Standing it on their own floor tells them whether it fits. On a phone that can do it, the main viewer carries a **View in your room** button that does exactly that: it puts the product, at its real size, into the room the shopper is pointing their camera at.

They point the phone at the floor, a ring appears where the floor is, and a tap drops the product there. From then on they can walk around it, crouch to it, back off to see it against the sofa - it stays put on the floor like a real thing would. A tap somewhere else moves it; a pinch makes it bigger or smaller if your starting size wasn't quite right.

**Nothing extra is uploaded, ever.** This is the part that matters if you sell one shape in a lot of finishes. The AR view is built from the same model that's on the page, on the shopper's phone, at the moment they tap - so whatever fabric or finish they've picked is exactly what lands on their floor. Change the seat colour and view it in the room again and the new colour is there. You are not filing away a separate AR copy per colour, which would be hundreds of near-identical files for a single chair.

**It only shows where it works.** The button appears on phones and tablets that support AR, and nowhere else - so there is nothing on a desktop, where a shopper sees the ordinary viewer exactly as before. If the model turns on screen, it can go in the room: the AR view is built from what the viewer is already drawing, so it works the same whatever format your model arrived in. There is no "sorry, not supported" message to nobody; the button simply isn't there unless it will do something.

**Sizing mostly looks after itself.** On products that use the material configurator, the real measurement you already gave it - the overall height or width that scales the fabric - is reused to stand the product on the floor at its true size. A boardroom table you told the shop is 2.4m wide arrives 2.4m wide, with nothing more to set. For plain 3D products that have no such measurement, it falls back to a single site-wide **Real-world size** (the longest side in metres, about 1 suits most furniture) under [Fine-tuning the viewer](#fine-tuning-the-viewer) - a starting point the shopper can pinch to adjust. Either way, if you would rather not offer AR at all, there is a switch to turn it off for the whole site.

Between them the two platforms cover the field: iPhones and iPads use Apple's own AR, and Android phones use Google's, and the button quietly picks whichever the shopper has. Either way it is the same button and the same product on the same floor.

---

## Making product photographs from your model

If you also have the [AI](AI) module (or the older [Google AI Studio](Google-AI-Studio) one it replaces), your 3D models can do a second job:
posing for photographs.

Open a product's **Images** tab, scroll to **AI photo creation**, and press **From 3D models**. The
model comes up with a dropdown for each of its options, so you can put it in the colour, size and
finish you want - materials and all, exactly as a shopper would see that combination. Turn it to the
angle you are after and press **Create view**; turn it somewhere else and press it again.

Each view joins the photographs going to Google as another reference picture. That is the whole
point of it: three photographs taken from the front tell an AI nothing about the back of the chair,
so it invents one. Your model has a back.

The views are never saved anywhere. They exist while you are on the page and go when you leave it -
only the finished picture, if you decide to keep it, ends up in your media library.

---

## Turning it with a keyboard

Not everybody uses a mouse, and a shopper who cannot is exactly as interested in the back of the chair as one who can. So the viewer takes keyboard focus like any other control on the page: tab to it and a ring appears round the model, along with a note saying which keys do what.

| Key | What it does |
| --- | --- |
| Left and right arrows | Turns the model round |
| Up and down arrows | Tilts the view over the top or under the bottom |
| **+** and **-** | Zooms in and out |
| **Home** | Back to the opening view |

They do the same things a drag, a scroll and the **Reset view** button do, and they respect the same limits, so there is nowhere the keyboard can put the model that a mouse could not. The gentle turning motion stops on the first key press, the same as it does on the first drag.

One honest limit: a shopper using a screen reader will find their software takes the arrow keys for its own navigation before the page ever sees them, which is how screen readers work and not something this page can talk them out of. They still get the model announced, and every photograph in the strip below it as normal.

---

## Where the files live

Models are filed in your media library alongside the product's photographs, under:

**Shop → *category* → *product* → 3d**

So everything belonging to a product sits together in one place, rather than models ending up in a separate corner you have to go hunting through.

Each file is also named after the product it belongs to, the same way your product photographs are: upload `120cm-natural-wood-2-person-1.glb` to the Oslo desks and it's filed as `oslo-back-to-back-office-desks-120cm-natural-wood-2-person-1.glb`. Previously it kept a string of random letters on the front, which was tidy enough for a computer and no use whatsoever to you. If a model you're uploading would land on a name already filed with that product, Cactus asks what you meant: **Replace** it (anything showing that model switches to the new one), **Keep both** and file yours as `-2`, or **Cancel**. Nothing is sent to your storage until you've answered. Models uploaded before this stay exactly where and as they are - nothing has been renamed under your feet.

### Renaming a product no longer breaks its models

Because a model file is named and filed after its product, renaming the product - or the folder it sits in - moves and renames the file too. The model itself follows the move: the viewer, the thumbnail in the gallery strip and any measurements the material configurator has taken are all repointed at the file's new home as part of the same action, before the old copy goes anywhere. If something goes wrong mid-move, the rename is refused outright and the old file carries on serving, which is much easier to recover from than a product page quietly showing a missing model.

Anything already broken by a rename made before this landed mends itself: the next time such a model is shown, Cactus notices its details are out of date and puts them right. There is nothing to click and nothing to re-upload.

---

## How well protected are your models?

Reasonably, with one honest caveat.

Your model files are not left sitting at a permanent public address any more. Each link a shopper's browser is given is stamped with a pass that stops working after a day or two. So if somebody digs through the page code, copies the link and saves it for later, it will be dead by the time they get round to using it. And if a rival tries to point their own website at your model, it simply will not load for them.

The caveat: anything a browser can display, a determined person with the right tools can eventually capture. That is true of every 3D viewer on the web, ours included, because the shopper's own machine has to be handed the shape in order to draw it. What this does is move the effort from "right-click and save" to "write and maintain a scraper", which is where the great majority of casual copying gives up.

Your fabric swatch pictures are not covered by this, on purpose. They are photographs the shopper is already looking at in the colour picker, and they live in your media library alongside everything else, so locking them away would cause more bother than it saves.

**One thing you need to do.** This only takes effect once your media Worker has been redeployed. Go to **Settings → General → Media** and press **Deploy Worker**. Until you do, everything carries on working exactly as before - nothing breaks, you simply do not have the protection yet.

---

## Fine-tuning the viewer

Everything above works out of the box, and most shops will never need to touch a single setting. If you do want to change how your models are lit or handled, the controls live under **Settings → Shop → 3D Viewer**. They apply to every model on the site, not one product at a time, and they arrive set to the same sensible defaults the viewer has always used - so opening the tab changes nothing until you actually move something. There is a **Reset to defaults** button for when you have fiddled yourself into a corner.

The settings come in five groups.

**Lighting.** The studio your models stand in. The most useful control here is the one for shiny surfaces: chrome, steel and glass have no colour of their own and show you nothing but a reflection of the room, so if a polished product looks dull or too dark, turn the studio up. You can also switch on a **shadow** under the model to ground it rather than leave it floating - worth a look at your own products first, mind, because a model whose photograph already has a shadow baked in will end up wearing two. There is a colour-handling choice for the odd model that looks washed out here but perfect in whatever built it; picking one wakes a **Brightness** slider beside it, which sets how bright the whole catalogue renders.

These controls mean the same thing whatever format your models arrived in. That was not always true: an OBJ, FBX or 3DS used to be lit by an older, simpler set of rules than a GLB, which in practice meant it turned up noticeably brighter than the GLB standing next to it and shrugged off half the lighting settings you gave it. Every model is now treated the same way, so a shop with a mix of formats looks like one shop rather than several. If you had wound a particular product's brightness down to rescue an OBJ that was blowing out, it may now be too dark - have a look at it and put the slider back where it belongs, or untick the override entirely.

### Brightness for one product

One model in a range often arrives darker or lighter than its shelf-mates, and turning the whole site up to rescue it just breaks everything else. So brightness can also be set per product: on that product's **3D views** tab there is a **Viewer brightness** panel - tick **Set a brightness just for this product**, move the slider, done. It saves as you change it, covers the product's variations too, and unticking it puts the product straight back on the site-wide setting.

Ticking the box also brings up a preview underneath the slider, showing the product's own model - or, failing that, the first of its variations' - lit exactly as a shopper will see it, with the rest of your site-wide settings in place. Drag the slider and the preview keeps up, so you can stop when it looks right rather than saving, opening the shop in another tab and squinting. You can turn the model in the preview as well, which is worth doing before you settle: a brightness that flatters the front of something is not always kind to the back of it. The preview only appears while the tick is in, since loading a model is not something to do to every product page for the sake of a panel nobody is using. The panel only wakes once a colour handling other than **None** is picked in the site-wide settings, because without one the brightness dial - site-wide or per product - has nothing to turn.

On a product with variations, a row of dropdowns sits above the preview - the same options a shopper picks from. Choose a full set and the preview swaps to that variation's own model, so a brightness that suits the oak one can be checked against the walnut one before you settle. Leave any of them on **Any** and you get the product's own model, which is what a shopper sees before they have chosen anything. A combination that has no model of its own falls back to the product's model and says so underneath, rather than presenting you with an empty box and letting you wonder.

**Stage.** What sits behind the model. Transparent is the default and suits most shops, since it quietly follows your light and dark modes without being asked. You can swap it for a solid colour of your choosing, or show the studio itself behind the model.

**Handling.** How the model behaves when a shopper takes hold of it - whether it moves on its own, how far, whether they can slide it about, and how near or far they can zoom.

One thing the zoom limits do quietly for you: on a product that opens (see [Models that move](#models-that-move)), the viewer lets a shopper pull back further than your setting would normally allow, and only as far as the open product actually needs. It works out the difference from the model itself, so a cupboard whose doors swing wide gets more room than a drawer that slides out an inch. Your setting still decides how far back a shut model goes; this just stops an open one from having its doors cropped off with nothing left to scroll.

**How it moves** decides what "on its own" means. The default is the familiar one: the model turns gently until a shopper takes hold of it, with its own speed dial. The alternative is a single turn - the model swings through about forty degrees the moment it comes into view, and then holds still - which is enough for anyone to see it has a back to it, and is worth switching to if shoppers on older phones tell you the page runs warm. You can set how far that single turn goes. Either way the motion stops for good the moment a shopper takes hold, and **Reset view** brings it back.

Whichever you pick, the model only moves while somebody is actually looking at it. Scroll the gallery off the screen and it stops until it comes back; switch to another tab and it stops there too. So the endless turn costs nothing while a shopper is reading the description further down the page, which is where most of that time was going.

The small 3D thumbnails in the strip follow the same choice, so you do not end up with a still main view beside a strip of permanently spinning thumbnails, and they hold still while they are off the screen as well. Whether they move at all is still the separate tick under **Speed**.

There is also a choice of what the turning actually moves. Normally the view swings around a still model - drifting on its own or dragged by hand - so if you have a shadow switched on, it appears to travel round with the model. Tick **Spin the model itself** and the model turns on the spot instead, idling or dragged sideways, while its shadow stays anchored to the floor beneath it and changes shape as the model turns - which is what makes the turning obvious. Dragging up and down still tilts the view either way. It is only really worth pairing with the shadow, since without one there is nothing standing still to turn against. Anyone who has asked their device for less movement still gets a still model whatever you set here; that is their call to make, not yours to override - though they can of course still turn it by hand.

**View in your room (AR).** Whether the **View in your room** button is offered, and the fallback size for products the shop has no real measurement for. It is on by default and shows only where a phone can actually use it (see [View in your room](#view-in-your-room-ar)). Products set up with the material configurator already stand at their true size automatically, so **Real-world size** here only applies to plain 3D products: it is the longest side in metres when such a product first appears on the floor - around 1 suits most furniture, and the shopper can pinch to adjust from there. Turn the whole thing off here if you would rather not offer it.

**Speed.** Mostly only worth touching if shoppers on older phones tell you the viewer is struggling - on anything reasonably modern the defaults cost nothing. The viewer now also redraws only when there is actually something new to see: a model sitting still, with nobody turning it, is left alone rather than redrawn sixty times a second to produce the same picture. Nothing looks any different, phones stay cooler and batteries last longer, and there is no setting for it because there is no reason anybody would want it the other way round. The one dial here you might reach for on purpose is **Fine-detail sharpening**: turn it up if a fine fabric or other fine detail looks grainy or choppy when the whole model is on screen and tidies itself up only once a shopper zooms in. It draws the model at higher detail and smooths it back down, which does cost real speed - the top setting draws four times the work - so nudge it up only as far as it needs to go.

---

## When the viewer actually loads

The 3D viewer is a sizeable piece of machinery - it has to be, it is a full graphics engine - and it used to come down with the page whether or not anybody opened a model.

On a category page that is a real cost paid by everybody for something a minority click: twelve product cards, twelve little **View in 3D** badges, and the whole engine fetched and unpacked before the shopper has decided whether they even like the chair. Measured on a live shop it was the better part of a megabyte of unpacking, on a page where nothing 3D was showing.

It now waits for the click. Tap the badge on a card, or a model in the strip under a product photo, and the viewer is fetched then - you'll see the same small spinner it already shows while a fabric is loading, usually for a fraction of a second. Everything else is as it was: the badge, the thumbnails and the little preview images are all still there on first paint, because those are a much lighter thing than the viewer itself.

Nothing to switch on, and nothing about your models or settings changes.

---

## If something looks wrong

**The thumbnail is there but the model never appears.** The file may be too complex, or damaged. Try re-exporting it as GLB.

**"Could not read the model", or a message about a decoder.** A GLB saved with compression turned on - a tick a lot of export tools now set for you, to keep the file small - could not be opened, and neither the viewer nor **Detect from model** would touch it. Ours, and fixed: compressed files open the same as any other now, with nothing to change at your end. Update and try the upload again.

There are two different compression schemes a GLB can arrive under and for a while we only handled one of them, so half the compressed files still failed while the other half worked, which was a maddening thing to be on the receiving end of. Both are handled now, including the one Blender's exporter means by its **Compression** tick, which is by some distance the more common of the two. Compressed files are worth having: the same chair can come down to a fraction of the size, which every shopper who opens that product notices.

**Every material part says "not measured", however many times you press Detect.** Detect lists the parts, so the file is being read perfectly well - it simply has no texture map left in it to measure the finish against, and no number of presses will conjure one. Two ways that happens. The file may have arrived without one, in which case it wants re-exporting with the mapping included. Or it may have lost it to the tidy-up: for a spell, the slimming we run on 3D files - both as they upload and whenever you press **Optimise** in the media library - threw the texture map away whenever a model's surfaces had no picture on them yet, which is exactly how a model destined for the configurator arrives, since the finish is painted on later. That was ours, and it is fixed. Update, then upload those models again; the copies already on the site were altered as they landed and cannot be mended in place. Parts read since the fix say **no texture map in this model** where the file genuinely has none, rather than sending you back to the Detect button.

**The model froze, or went blank, and only a page reload brought it back.** Your device took the graphics away from the page. Phones do this when you switch to another app and come back, and a computer will do it if the graphics driver has a moment or another tab is being greedy. The viewer used to sit there stuck on its last frame with no way back. It now notices, quietly rebuilds itself and puts you back at the angle and zoom you were looking from, so in most cases the worst of it is a brief flicker. Nothing to switch on.

**The model is plain white.** If it is an OBJ, that is simply what an OBJ looks like - the file does not carry its colours with it, so export it as GLB instead.

If it is a GLB and it looks right when you open it on your own computer, the site was failing to unpack the textures packed inside it, and anything coloured by a texture rather than by a flat colour came out white. A chair could lose its fabric to this while its arms and base looked perfectly normal, which made it look for all the world like a bad export. It was ours, not yours, and it is fixed - update to the latest version and give the page a refresh.

**Chrome, steel or aluminium looks black.** Also ours, also fixed, same advice: update and refresh. Polished metal has no colour of its own - everything you see in it is a reflection of the room it is standing in. We were not giving it a room, so it had nothing to reflect and turned black, while everything else on the same product looked perfectly fine. Your chair now stands in a plain, well-lit studio that we build for it, which is what every other 3D viewer has been quietly doing all along.

**The same finish looks darker on a variation than on the product's own model.** Ours, and fixed - update and refresh. A file that arrives without its colours is given a plain grey to stand in until something paints it, and that grey was being left underneath the swatch, dimming it. So a product whose own model was a GLB and whose variation was an OBJ showed the same beech twice, a shade apart, which is precisely what the configurator exists to avoid. A part you have set to a fixed colour is untouched by this - there, the colour is the finish.

**A fine fabric looks grainy or choppy when zoomed out, but fine once you zoom in.** The weave is finer than the screen can draw at that size, so it breaks up. Open the 3D viewer settings, find **Fine-detail sharpening** under Speed, and nudge it up until the surface holds together at a normal viewing distance. It costs some speed, so raise it only as far as it needs to go rather than straight to the top.

**The fabric shows as a flat colour with no visible weave.** Your file is probably asking for the weave to be shrunk to something smaller than a human hair, which averages out to a flat colour on any screen. Models exported from pCon/EasternGraphics have this - the weave is described correctly and then shrunk by a second instruction that should not be there. Ask your supplier for a corrected export, and mention that their exporter is writing a texture transform on top of texture coordinates that already carry the scale. Do note that even a correct weave is very fine: at the size the whole chair fits on screen you will barely see it, and it only really shows once a shopper zooms in - which is rather what the 3D viewer is for.

**The model shows but looks tiny, or enormous.** It shouldn't - models are sized to fit automatically, whatever units they were built in. If one genuinely looks wrong, the model most likely has stray geometry far away from the object itself, dragging the sizing out; clean that up in whatever built it.

**It does not turn on its own.** Thumbnails hold still while they are off the screen, and if the shop is set to the single-turn style they hold still once they have taken their turn. If you have "reduce motion" switched on in your computer's or phone's accessibility settings, the thumbnails hold still throughout, on purpose. Clicking through to the viewer still works normally either way. (Thumbnails did once freeze on their first picture for everybody, whatever the settings said - that was a fault, and it is fixed.)

**The "View in your room" button isn't showing.** It appears only where it can work, which rules out most of the places you might be looking. On a desktop or laptop there is no AR to offer, so it never shows there - test it on an actual phone or tablet. On a phone it needs a device new enough to support AR - most of the last few years are - and the model has to be one the viewer can actually draw (if it turns on screen, it qualifies, whatever the format). Also check it hasn't been switched off under **Settings → Shop → 3D Viewer**. If all of that is in order and it still doesn't appear, the phone or its browser simply doesn't support AR, and there is nothing to be done at your end.

**"View in your room" opens and then the model doesn't appear.** On Android the phone asks permission to use the camera the first time; declining it closes AR with nothing shown. On iPhone, point at a clear patch of floor and give it a second to find it - very shiny or very dark floors are harder for it to lock onto. If the model lands far too big or too small, that is the **Real-world size** setting - see [Fine-tuning the viewer](#fine-tuning-the-viewer) - though a shopper can always pinch it to size in the meantime.

**Nothing at all shows, on any product.** Check that a media provider is set up under **Settings → General → Media**. Models are stored the same way images are, so without one there is nowhere to put them.

**"Your media service needs updating before it will accept 3D files."** Exactly what it says, and the fix takes a minute. Go to **Settings → General → Media** and deploy the Worker again. Your media service is a small program that runs on Cloudflare and handles your files; it only learns new tricks when you send it a new copy, and accepting 3D models is a new trick. Once redeployed, upload as normal. Your existing images are untouched by this.

**Uploads fail on a model over 4 MB, and mention passing through the site.** Some storage providers - Cloudinary, ImageKit, Vercel Blob and Supabase - cannot take a file straight from your browser, so it has to travel through the site itself, and there is a hard 4 MB ceiling on that journey that we do not control. Most real models are bigger. Switching to **Cloudflare R2**, **Backblaze B2** or **S3** under **Settings → General → Media** lifts the limit to the full 50 MB.

---

**Wiki:** [Home](Home) · [Shop](Shop) · [Shop Variations](Shop-variations) · [Product Attributes](Product-attributes) · [AI](AI) · [Managing media](Managing-media) · [Modules](Modules)
