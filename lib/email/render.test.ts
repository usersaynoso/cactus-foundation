import { describe, expect, it, vi } from 'vitest'

// The renderer reaches for the site record, the palette and the wrapper layout.
// None of that is what these tests are about, so the client is stubbed down to
// "a site called Acme Widgets, no logo, no wrapper, no admin override".
vi.mock('@/lib/db/prisma', () => ({
  prisma: {
    siteConfig: { findUnique: async () => ({ siteName: 'Acme Widgets', logoMediaId: null, designTokens: null }) },
    media: { findUnique: async () => null },
    layout: { findFirst: async () => null, findMany: async () => [] },
    emailTemplate: { findUnique: async () => null },
  },
}))

const { applyConditionals, previewEmailTemplate, sampleValueFor } = await import('@/lib/email/render')

describe('applyConditionals', () => {
  it('keeps the block when the flag is true and drops it otherwise', () => {
    expect(applyConditionals('a{{#if hasX}}b{{/if}}c', { hasX: 'true' })).toBe('abc')
    expect(applyConditionals('a{{#if hasX}}b{{/if}}c', { hasX: 'false' })).toBe('ac')
    expect(applyConditionals('a{{#if hasX}}b{{/if}}c', {})).toBe('ac')
  })

  // The dispatch email said "delivery is booked for Monday" and then, with no
  // way to make it conditional, that the order date was only a "by" date.
  it('takes the else half when the flag is not true', () => {
    const t = '{{#if hasDeliveryDay}}Booked for Monday.{{else}}The date is a "by" date.{{/if}}'
    expect(applyConditionals(t, { hasDeliveryDay: 'true' })).toBe('Booked for Monday.')
    expect(applyConditionals(t, { hasDeliveryDay: 'false' })).toBe('The date is a "by" date.')
    expect(applyConditionals(t, {})).toBe('The date is a "by" date.')
  })

  it('settles a block inside another, each with its own else', () => {
    const t = '{{#if hasDay}}Booked.{{else}}{{#if hasEstimate}}An estimate.{{else}}A "by" date.{{/if}}{{/if}}'
    expect(applyConditionals(t, { hasDay: 'true', hasEstimate: 'true' })).toBe('Booked.')
    expect(applyConditionals(t, { hasDay: 'false', hasEstimate: 'true' })).toBe('An estimate.')
    expect(applyConditionals(t, { hasDay: 'false', hasEstimate: 'false' })).toBe('A "by" date.')
  })

  it('nests in the true half too, and three deep', () => {
    const t = '{{#if a}}A{{#if b}}B{{#if c}}C{{else}}c{{/if}}{{else}}b{{/if}}{{else}}a{{/if}}'
    expect(applyConditionals(t, { a: 'true', b: 'true', c: 'true' })).toBe('ABC')
    expect(applyConditionals(t, { a: 'true', b: 'true' })).toBe('ABc')
    expect(applyConditionals(t, { a: 'true' })).toBe('Ab')
    expect(applyConditionals(t, {})).toBe('a')
  })

  it('leaves an unclosed block alone rather than eating the email', () => {
    expect(applyConditionals('x {{#if a}}y', { a: 'true' })).toBe('x {{#if a}}y')
  })

  it('keeps each block to its own else', () => {
    const t = '{{#if hasA}}A{{else}}not A{{/if}} {{#if hasB}}B{{/if}} {{#if hasC}}C{{else}}not C{{/if}}'
    expect(applyConditionals(t, { hasA: 'true', hasC: 'false' })).toBe('A  not C')
  })
})

describe('previewEmailTemplate', () => {
  it('shows the real site name in the subject and the body', async () => {
    const rendered = await previewEmailTemplate('member.verify-email', {})

    expect(rendered.subject).toBe('Verify your Acme Widgets account')
    expect(rendered.html).toContain('<h3>Verify your Acme Widgets account</h3>')
    // The old behaviour stamped a stand-in over every declared tag, site name
    // included, which read as "this tag does not work" to anyone previewing
    // their own copy.
    expect(rendered.html).not.toContain('[siteName]')
    expect(rendered.subject).not.toContain('[siteName]')
  })

  it('still stands in for tags whose value only exists at send time', async () => {
    const rendered = await previewEmailTemplate('member.verify-email', {})
    expect(rendered.html).toContain('https://example.com/sample-link')
  })

  it('lets the caller override a site value anyway', async () => {
    const rendered = await previewEmailTemplate('member.verify-email', {}, { siteName: 'Beta Ltd' })
    expect(rendered.subject).toBe('Verify your Beta Ltd account')
  })

})

describe('sample merge values', () => {
  // Every optional line in an email sits behind a {{#if hasSomething}} flag, and
  // only the literal 'true' survives applyConditionals. Standing '[hasTracking]'
  // in for one switched the block OFF, so an owner checking their own wording
  // saw an email with the courier, the tracking number and the order link all
  // missing, and concluded the tags were broken.
  it('switches conditional flags on rather than standing in for them', () => {
    expect(sampleValueFor('hasTracking')).toBe('true')
    expect(sampleValueFor('hasParentOrderUrl')).toBe('true')
  })

  it('still stands in for everything a flag is not', () => {
    expect(sampleValueFor('orderUrl')).toBe('https://example.com/sample-link')
    expect(sampleValueFor('hashtag')).toBe('[hashtag]')
    expect(sampleValueFor('customerName')).toBe('[customerName]')
  })
})

describe('the plain-text alternative', () => {
  it('keeps the address an anchor pointed at', async () => {
    const rendered = await previewEmailTemplate(
      'member.verify-email',
      { bodyHtml: '<p>Hello.</p><p><a href="{{verifyUrl}}">Confirm your address</a></p>' },
      { verifyUrl: 'https://example.com/verify?token=abc' },
    )
    // The old renderer stripped tags off the TEMPLATE, so the href went with
    // the tag and the text part said "Confirm your address" and nothing else.
    expect(rendered.text).toContain('Confirm your address (https://example.com/verify?token=abc)')
  })

  it('does not say the address twice when the label already is one', async () => {
    const rendered = await previewEmailTemplate(
      'member.verify-email',
      { bodyHtml: '<p><a href="{{verifyUrl}}">{{verifyUrl}}</a></p>' },
      { verifyUrl: 'https://example.com/verify' },
    )
    expect(rendered.text).toBe('https://example.com/verify')
  })

  it('lands a merge value carrying a tag as text, not as markup', async () => {
    const rendered = await previewEmailTemplate(
      'member.verify-email',
      { bodyHtml: '<p>Reason: {{siteName}}</p>' },
      { siteName: '<b>bold</b> and <script>alert(1)</script>' },
    )
    expect(rendered.text).toContain('<b>bold</b> and <script>alert(1)</script>')
    // Which is to say it is TEXT: nothing in the text part is a tag the reader's
    // client could act on, because everything that was one has been stripped.
    expect(rendered.text).not.toContain('<p>')
  })

  it('reads back the entities the escaper put in', async () => {
    const rendered = await previewEmailTemplate(
      'member.verify-email',
      { bodyHtml: '<p>{{siteName}}</p>' },
      { siteName: 'Bloggs & Sons' },
    )
    expect(rendered.text).toContain('Bloggs & Sons')
    expect(rendered.text).not.toContain('&amp;')
  })

  it('leaves no space where bold text meets the full stop after it', async () => {
    const rendered = await previewEmailTemplate(
      'member.verify-email',
      { bodyHtml: '<p>Delivery is booked for <strong>{{siteName}}</strong>.</p>' },
      { siteName: 'Monday 7th of December' },
    )
    expect(rendered.text).toBe('Delivery is booked for Monday 7th of December.')
  })

  it('still keeps table cells apart', async () => {
    const rendered = await previewEmailTemplate(
      'member.verify-email',
      { bodyHtml: '<table><tr><td>Desk</td><td>1</td></tr></table>' },
      {},
    )
    expect(rendered.text).toBe('Desk 1')
  })

  it('keeps paragraphs apart rather than running them into one line', async () => {
    const rendered = await previewEmailTemplate(
      'member.verify-email',
      { bodyHtml: '<p>One.</p><p>Two.</p>' },
      {},
    )
    expect(rendered.text).toBe('One.\nTwo.')
  })
})
