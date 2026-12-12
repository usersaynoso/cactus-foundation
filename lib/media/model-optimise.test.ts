import { describe, expect, it } from 'vitest'
import { Document, NodeIO } from '@gltf-transform/core'
import sharp from 'sharp'
import { optimiseModelBytes } from '@/lib/media/model-optimise'

// A model optimise is the kind of change nothing else in the suite would notice
// going wrong: the file still parses, the page still renders, and the only
// symptom of a broken pass is a shopper's chair quietly losing its texture or
// growing a seam. So these tests assert the two things the feature actually
// promises - that the file gets smaller, and that what is in it survives.

// An oversized, incompressible texture. Noise rather than a flat fill on purpose:
// a solid colour compresses to almost nothing at any size, so a resize pass would
// look like it had done its job whether it ran or not.
// Cached by size and seed: the textured and the Draco fixtures use the same two
// maps, and each one is seconds of PNG encoding.
const noiseCache = new Map<string, Promise<Buffer>>()
function noise(size: number, seed: number): Promise<Buffer> {
  const key = `${size}:${seed}`
  const hit = noiseCache.get(key)
  if (hit) return hit
  const px = Buffer.alloc(size * size * 3)
  for (let i = 0; i < px.length; i++) px[i] = Math.floor(Math.sin(i * seed) * 127 + 128) & 0xff
  const built = sharp(px, { raw: { width: size, height: size, channels: 3 } }).png().toBuffer()
  noiseCache.set(key, built)
  return built
}

// The edge the oversized fixture textures are built at. It only has to clear the
// optimiser's 2048 cap by enough that the resized WebP still beats the noise PNG;
// at 2560 it does not, and the optimiser rightly answers "Already as small as it
// gets". 4096 (what an Impulse desk ships with) made every texture test cost ~50s
// of encoding, which pushed the file past its timeouts whenever the full suite
// ran its workers in parallel on a busy machine.
const OVERSIZED = 3072

// The ceiling for the tests that run a full texture optimise. Typically 10-60s
// on this suite's hardware, but the work is CPU-bound sharp and WebP encoding, so
// a machine busy with renders or other test workers can stretch it well past
// the 120s the rest of the file uses. A real hang still fails, just later.
const HEAVY = 300_000

// Fixtures are pure functions of their seeds, so each is built once per file and
// shared. Building the textured model fresh in five tests was most of the run.
function once<T>(build: () => Promise<T>): () => Promise<T> {
  let cached: Promise<T> | null = null
  return () => (cached ??= build())
}

// Build a GLB with something for every pass to do: duplicated vertices for weld,
// an oversized colour map and normal map for the texture passes, and an orphaned
// material and texture for prune.
async function buildTestModel(): Promise<Buffer> {
  const doc = new Document()
  const buffer = doc.createBuffer()

  const N = 60
  const positions: number[] = []
  const uvs: number[] = []
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      const u = i / N
      const v = j / N
      const x = Math.cos(u * Math.PI * 2) * (1 + 0.3 * Math.sin(v * Math.PI * 6))
      const y = v * 2 - 1
      const z = Math.sin(u * Math.PI * 2) * (1 + 0.3 * Math.sin(v * Math.PI * 6))
      // Three copies of each vertex, so weld() has identical ones to merge.
      for (let k = 0; k < 3; k++) {
        positions.push(x, y, z)
        uvs.push(u, v)
      }
    }
  }

  const pos = doc.createAccessor().setType('VEC3').setArray(new Float32Array(positions)).setBuffer(buffer)
  const uv = doc.createAccessor().setType('VEC2').setArray(new Float32Array(uvs)).setBuffer(buffer)

  const base = doc.createTexture('base').setMimeType('image/png').setImage(await noise(OVERSIZED, 0.7))
  const normal = doc.createTexture('normal').setMimeType('image/png').setImage(await noise(OVERSIZED, 1.3))

  const material = doc.createMaterial('body').setBaseColorTexture(base).setNormalTexture(normal)
  const prim = doc.createPrimitive().setAttribute('POSITION', pos).setAttribute('TEXCOORD_0', uv).setMaterial(material)
  doc.createScene('scene').addChild(doc.createNode('body').setMesh(doc.createMesh('body').addPrimitive(prim)))

  doc.createMaterial('leftover-from-a-deleted-object')
  doc.createTexture('unreferenced').setMimeType('image/png').setImage(await noise(1024, 2.1))

  return Buffer.from(await new NodeIO().writeBinary(doc))
}

// A model shaped like one destined for the material configurator: named materials,
// real UVs, and no texture anywhere - the finish is painted on at runtime from the
// shopper's swatch, so the uploaded file has nothing in its texture slots.
async function buildUntexturedModel(): Promise<Buffer> {
  const doc = new Document()
  const buffer = doc.createBuffer()

  const pos = doc.createAccessor().setType('VEC3').setArray(new Float32Array([
    0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0,
  ])).setBuffer(buffer)
  const uv = doc.createAccessor().setType('VEC2').setArray(new Float32Array([
    0, 0, 1, 0, 1, 1, 0, 1,
  ])).setBuffer(buffer)
  const indices = doc.createAccessor().setType('SCALAR').setArray(new Uint16Array([0, 1, 2, 0, 2, 3])).setBuffer(buffer)

  const material = doc.createMaterial('Fabric').setBaseColorFactor([0.5, 0.5, 0.5, 1])
  const prim = doc.createPrimitive()
    .setAttribute('POSITION', pos)
    .setAttribute('TEXCOORD_0', uv)
    .setIndices(indices)
    .setMaterial(material)
  doc.createScene('scene').addChild(doc.createNode('screen').setMesh(doc.createMesh('screen').addPrimitive(prim)))

  return Buffer.from(await new NodeIO().writeBinary(doc))
}

// An upholstered chair as the configurator wants it: the seat and the back are
// the same cloth, so the two materials are identical in every property and differ
// only in name. Plus a pair of identical meshes, which dedup SHOULD still merge.
async function buildTwoSlotModel(): Promise<Buffer> {
  const doc = new Document()
  const buffer = doc.createBuffer()

  // Enough geometry that the optimise is a real saving. A four-vertex quad comes
  // back "already as small as it gets", and the assertions below would then be
  // reading the untouched input and proving nothing at all.
  const N = 60
  const positions: number[] = []
  const uvs: number[] = []
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      const u = i / N
      const v = j / N
      for (let k = 0; k < 3; k++) {
        positions.push(Math.cos(u * Math.PI * 2), v * 2 - 1, Math.sin(u * Math.PI * 2))
        uvs.push(u, v)
      }
    }
  }

  const pos = doc.createAccessor().setType('VEC3').setArray(new Float32Array(positions)).setBuffer(buffer)
  const uv = doc.createAccessor().setType('VEC2').setArray(new Float32Array(uvs)).setBuffer(buffer)

  const prim = (material: ReturnType<Document['createMaterial']>) => doc.createPrimitive()
    .setAttribute('POSITION', pos)
    .setAttribute('TEXCOORD_0', uv)
    .setMaterial(material)

  // Same cloth on both: identical factors, no textures. Only the names differ.
  const seat = doc.createMaterial('Seat Fabric').setBaseColorFactor([0.8, 0.8, 0.8, 1]).setRoughnessFactor(0.9).setMetallicFactor(0)
  const back = doc.createMaterial('Back Fabric').setBaseColorFactor([0.8, 0.8, 0.8, 1]).setRoughnessFactor(0.9).setMetallicFactor(0)
  const frame = doc.createMaterial('Plastic').setBaseColorFactor([0, 0, 0, 1])

  const scene = doc.createScene('scene')
  scene.addChild(doc.createNode('seat').setMesh(doc.createMesh('seat').addPrimitive(prim(seat))))
  scene.addChild(doc.createNode('back').setMesh(doc.createMesh('back').addPrimitive(prim(back))))
  // Two castors over one primitive, differently named - a duplicate pair dedup is
  // expected to collapse, so the narrowing above can be shown not to have switched
  // the whole pass off.
  const castor = prim(frame)
  scene.addChild(doc.createNode('castor-a').setMesh(doc.createMesh('castor-a').addPrimitive(castor)))
  scene.addChild(doc.createNode('castor-b').setMesh(doc.createMesh('castor-b').addPrimitive(castor)))

  return Buffer.from(await new NodeIO().writeBinary(doc))
}

// A GLB in the state most of them actually arrive in: Draco-compressed. Blender's
// "Compression" tick writes one, gltfpack writes one, and every "optimise my GLB"
// site writes one - so an admin's model is more likely to be compressed already
// than not, and the Deskwell bench desks on the live CDN all are.
//
// Built with a real Draco encoder rather than a hand-faked extension entry,
// because the thing under test is whether the optimiser can take a file whose
// geometry genuinely has to be decoded before anything can be done with it.
// Draco only compresses indexed TRIANGLES primitives, hence the index buffer.
async function buildDracoModel(): Promise<Buffer> {
  const doc = new Document()
  const buffer = doc.createBuffer()

  const N = 60
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  for (let i = 0; i <= N; i++) {
    for (let j = 0; j <= N; j++) {
      const u = i / N
      const v = j / N
      positions.push(Math.cos(u * Math.PI * 2), v * 2 - 1, Math.sin(u * Math.PI * 2))
      uvs.push(u, v)
    }
  }
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      const a = i * (N + 1) + j
      const b = a + 1
      const c = a + (N + 1)
      const d = c + 1
      indices.push(a, c, b, b, c, d)
    }
  }

  const pos = doc.createAccessor().setType('VEC3').setArray(new Float32Array(positions)).setBuffer(buffer)
  const uv = doc.createAccessor().setType('VEC2').setArray(new Float32Array(uvs)).setBuffer(buffer)
  const idx = doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(indices)).setBuffer(buffer)

  // Textures as well as geometry, because a real product model has both and the
  // balance between them is the whole verdict. Draco packs vertices tighter than
  // meshopt does - that is the trade it makes, paid for with browser time - so a
  // geometry-only Draco file comes back "already as small as it gets" and proves
  // nothing about the passes. Give it oversized maps, as an Impulse desk ships
  // with (4096 there, OVERSIZED here for speed), and the texture passes carry the
  // saving, which is what happens on the real files too.
  const base = doc.createTexture('base').setMimeType('image/png').setImage(await noise(OVERSIZED, 0.7))
  const normal = doc.createTexture('normal').setMimeType('image/png').setImage(await noise(OVERSIZED, 1.3))

  // Named, and asserted on below: the material name is the configurator's paint
  // slot, and a decompress-recompress round trip is exactly where one could go.
  const material = doc.createMaterial('Seat Fabric')
    .setBaseColorFactor([0.8, 0.8, 0.8, 1])
    .setBaseColorTexture(base)
    .setNormalTexture(normal)
  const prim = doc.createPrimitive()
    .setAttribute('POSITION', pos)
    .setAttribute('TEXCOORD_0', uv)
    .setIndices(idx)
    .setMaterial(material)
  doc.createScene('scene').addChild(doc.createNode('seat').setMesh(doc.createMesh('seat').addPrimitive(prim)))

  const { KHRDracoMeshCompression } = await import('@gltf-transform/extensions')
  const draco3d = await import('draco3d')

  // Required, as a real Draco file marks it: a reader without the decoder is
  // meant to refuse the file rather than render it inside out.
  doc.createExtension(KHRDracoMeshCompression).setRequired(true)

  const io = new NodeIO()
    .registerExtensions([KHRDracoMeshCompression])
    .registerDependencies({
      'draco3d.decoder': await draco3d.createDecoderModule(),
      'draco3d.encoder': await draco3d.createEncoderModule(),
    })

  return Buffer.from(await io.writeBinary(doc))
}

const testModel = once(buildTestModel)
const dracoModel = once(buildDracoModel)
// optimiseModelBytes is deterministic, and four tests only inspect what it made of
// the textured model, so they share one run rather than paying for four.
const optimisedTestModel = once(async () => optimiseModelBytes(await testModel(), 'model/gltf-binary'))

describe('optimiseModelBytes', () => {
  it('refuses anything that is not a GLB, without throwing', async () => {
    for (const type of ['model/gltf+json', 'model/obj', 'model/x-fbx', 'model/x-3ds']) {
      const result = await optimiseModelBytes(Buffer.from('not a glb'), type)
      expect(result.optimised).toBe(false)
      if (!result.optimised) expect(result.reason).toBe('Only GLB models can be optimised')
    }
  })

  it('makes a GLB substantially smaller', async () => {
    const input = await testModel()
    const result = await optimisedTestModel()

    expect(result.optimised).toBe(true)
    if (!result.optimised) return

    expect(result.before).toBe(input.length)
    expect(result.after).toBe(result.bytes.length)
    expect(result.after).toBeLessThan(result.before)
  }, HEAVY)

  it('keeps the material name, its texture slots and its geometry', async () => {
    const result = await optimisedTestModel()
    expect(result.optimised).toBe(true)
    if (!result.optimised) return

    // Read the output back with the same decoders the browser has, which is the
    // real assertion: a file that cannot be re-opened is not an optimised file.
    const { ALL_EXTENSIONS } = await import('@gltf-transform/extensions')
    const { MeshoptDecoder } = await import('meshoptimizer')
    await MeshoptDecoder.ready
    const io = new NodeIO()
      .registerExtensions(ALL_EXTENSIONS)
      .registerDependencies({ 'meshopt.decoder': MeshoptDecoder })
    const doc = await io.readBinary(new Uint8Array(result.bytes))

    // The material NAME is the contract the fabric configurator matches on (see
    // the viewer's applyFabricPaint). Losing it would leave every configured
    // product silently unpaintable, with nothing failing until a shopper tried.
    const materials = doc.getRoot().listMaterials()
    const body = materials.find((m) => m.getName() === 'body')
    expect(body).toBeDefined()
    expect(body?.getBaseColorTexture()).not.toBeNull()
    expect(body?.getNormalTexture()).not.toBeNull()

    // prune() should have taken the orphans with it and left the real one.
    expect(materials.map((m) => m.getName())).not.toContain('leftover-from-a-deleted-object')

    // The mesh still has its geometry, and weld() has indexed it.
    const prim = doc.getRoot().listMeshes()[0]?.listPrimitives()[0]
    expect(prim).toBeDefined()
    expect(prim?.getAttribute('POSITION')?.getCount()).toBeGreaterThan(0)
    expect(prim?.getAttribute('TEXCOORD_0')).not.toBeNull()
  }, HEAVY)

  it('keeps the UVs of a material that has no texture yet', async () => {
    // The one that got away. prune() removes "UVs without an assigned texture" by
    // default, and a material configurator model has no assigned texture by
    // design - the swatch is painted on in the browser. Stripping the UVs on the
    // way in breaks nothing visible: the model loads, spins and takes its colours,
    // but every texture-scale measurement the configurator reads off the mesh comes
    // back zero, so each material sits at "not measured" for ever and the shop
    // draws the weave untiled. The bytes are overwritten in place, so the UVs
    // cannot be got back afterwards either.
    const input = await buildUntexturedModel()
    const result = await optimiseModelBytes(input, 'model/gltf-binary')

    // Whether this tiny file gets smaller is beside the point; what it must not do
    // is come back without its UVs.
    const bytes = result.optimised ? result.bytes : input
    const { ALL_EXTENSIONS } = await import('@gltf-transform/extensions')
    const { MeshoptDecoder } = await import('meshoptimizer')
    await MeshoptDecoder.ready
    const io = new NodeIO()
      .registerExtensions(ALL_EXTENSIONS)
      .registerDependencies({ 'meshopt.decoder': MeshoptDecoder })
    const doc = await io.readBinary(new Uint8Array(bytes))

    const prim = doc.getRoot().listMeshes()[0]?.listPrimitives()[0]
    expect(prim).toBeDefined()
    expect(prim?.getAttribute('TEXCOORD_0')).not.toBeNull()
    expect(prim?.getAttribute('TEXCOORD_0')?.getCount()).toBeGreaterThan(0)
    expect(prim?.getMaterial()?.getName()).toBe('Fabric')
  }, 120_000)

  it('keeps two identically-shaded materials that differ only in name', async () => {
    // dedup() compares a material's properties and ignores its name, so a seat and
    // a back cut from the same cloth used to be merged into one - and the material
    // name IS the paint slot, so the configurator's parts dropdown offered one
    // fabric where the file had two and the back could never be painted on its own.
    // Silent, and unrecoverable, because the optimised bytes overwrite the original.
    const input = await buildTwoSlotModel()
    const result = await optimiseModelBytes(input, 'model/gltf-binary')

    // Asserted, not tolerated: reading back the input because the optimise
    // declined would pass this test whatever the pass did to the materials.
    expect(result.optimised).toBe(true)
    if (!result.optimised) return

    const { ALL_EXTENSIONS } = await import('@gltf-transform/extensions')
    const { MeshoptDecoder } = await import('meshoptimizer')
    await MeshoptDecoder.ready
    const io = new NodeIO()
      .registerExtensions(ALL_EXTENSIONS)
      .registerDependencies({ 'meshopt.decoder': MeshoptDecoder })
    const doc = await io.readBinary(new Uint8Array(result.bytes))

    const names = doc.getRoot().listMaterials().map((m) => m.getName())
    expect(names).toContain('Seat Fabric')
    expect(names).toContain('Back Fabric')

    // ...and the narrowing must not have switched the pass off wholesale: two
    // identical castors, differently named, still collapse to one mesh.
    expect(doc.getRoot().listMeshes().length).toBeLessThan(4)
  }, 120_000)

  it('caps texture size at 2048 and re-encodes to WebP', async () => {
    const result = await optimisedTestModel()
    expect(result.optimised).toBe(true)
    if (!result.optimised) return

    const { ALL_EXTENSIONS } = await import('@gltf-transform/extensions')
    const { MeshoptDecoder } = await import('meshoptimizer')
    await MeshoptDecoder.ready
    const io = new NodeIO()
      .registerExtensions(ALL_EXTENSIONS)
      .registerDependencies({ 'meshopt.decoder': MeshoptDecoder })
    const doc = await io.readBinary(new Uint8Array(result.bytes))

    for (const texture of doc.getRoot().listTextures()) {
      expect(texture.getMimeType()).toBe('image/webp')
      const size = texture.getSize()
      expect(size).not.toBeNull()
      if (!size) continue
      expect(Math.max(size[0], size[1])).toBeLessThanOrEqual(2048)
    }
  }, HEAVY)

  it('optimises a Draco-compressed GLB rather than failing to write it back', async () => {
    // The optimiser registers a Draco decoder and no Draco encoder, on purpose -
    // it re-compresses with meshopt, which the viewer decodes far faster. But the
    // extension entry survived the read, and its write pass demands an encoder the
    // moment it runs, so every Draco upload died on:
    //
    //   [KHR_draco_mesh_compression] Please install extension dependency, "draco3d.encoder".
    //
    // Silent to the admin on upload (auto-optimise logs and moves on, leaving the
    // file at full weight) and a 500 from the library's ⚡ button. The files most
    // worth compressing were the ones that could not be.
    const input = await dracoModel()

    // The fixture is worth nothing if it is not actually compressed, and a
    // silently-uncompressed one would pass everything below while testing nothing.
    const { ALL_EXTENSIONS, KHRDracoMeshCompression } = await import('@gltf-transform/extensions')
    const draco3d = await import('draco3d')
    const sourceDoc = await new NodeIO()
      .registerExtensions([KHRDracoMeshCompression])
      .registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() })
      .readBinary(new Uint8Array(input))
    expect(sourceDoc.getRoot().listExtensionsUsed().map((e) => e.extensionName))
      .toContain('KHR_draco_mesh_compression')

    const result = await optimiseModelBytes(input, 'model/gltf-binary')
    expect(result.optimised).toBe(true)
    if (!result.optimised) return

    // Read back with the meshopt decoder and NO Draco decoder - the browser's
    // position, and the strongest available statement that the Draco payload is
    // gone. A file that still carried one would throw here rather than fail an
    // assertion, which is the right kind of loud.
    const { MeshoptDecoder } = await import('meshoptimizer')
    await MeshoptDecoder.ready
    const doc = await new NodeIO()
      .registerExtensions(ALL_EXTENSIONS)
      .registerDependencies({ 'meshopt.decoder': MeshoptDecoder })
      .readBinary(new Uint8Array(result.bytes))

    expect(doc.getRoot().listExtensionsUsed().map((e) => e.extensionName))
      .not.toContain('KHR_draco_mesh_compression')

    // And the model came out the other side intact: the paint slot's name, the
    // UVs the configurator measures its texture scale from, and the geometry.
    const prim = doc.getRoot().listMeshes()[0]?.listPrimitives()[0]
    expect(prim).toBeDefined()
    expect(prim?.getMaterial()?.getName()).toBe('Seat Fabric')
    expect(prim?.getAttribute('POSITION')?.getCount()).toBeGreaterThan(0)
    expect(prim?.getAttribute('TEXCOORD_0')?.getCount()).toBeGreaterThan(0)
  }, HEAVY)

  it('reports a model it cannot improve rather than growing it', async () => {
    const first = await optimisedTestModel()
    expect(first.optimised).toBe(true)
    if (!first.optimised) return

    // Running the same passes over already-optimised bytes must not hand back a
    // bigger file as an "improvement" - the caller writes whatever it is given.
    const second = await optimiseModelBytes(first.bytes, 'model/gltf-binary')
    if (second.optimised) {
      expect(second.after).toBeLessThan(second.before)
    } else {
      expect(second.reason).toBe('Already as small as it gets')
    }
  }, HEAVY)
})
