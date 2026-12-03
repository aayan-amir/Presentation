// Shrink the terminal model for the web without changing its look or node structure.
// Reads the Blender export (art/terminal.source.glb) and writes public/works/terminal.glb.
//
//   node art/optimize_model.mjs
//
// Steps: merge duplicate data, reorder for the GPU cache, quantize vertex attributes to
// 16-bit, then Meshopt-compress the buffers. Node names and the key pivots are untouched,
// because scene.ts animates Key_Left / Key_Enter / Key_Right and textures CRT_Display.
import fs from 'node:fs';
import {NodeIO} from '@gltf-transform/core';
import {EXTMeshoptCompression, KHRMeshQuantization} from '@gltf-transform/extensions';
import {dedup, quantize, reorder} from '@gltf-transform/functions';
import {MeshoptEncoder, MeshoptDecoder} from 'meshoptimizer';

const source = new URL('./terminal.source.glb', import.meta.url);
const target = new URL('../public/works/terminal.glb', import.meta.url);
// If public/works/terminal.glb is uncompressed, it is a fresh Blender export: keep it as the
// new source of truth before compressing. (Re-running on the compressed file is a no-op.)
const current = fs.readFileSync(target);
const used = JSON.parse(current.subarray(20, 20 + current.readUInt32LE(12)).toString()).extensionsUsed ?? [];
if (!used.includes('EXT_meshopt_compression')) fs.copyFileSync(target, source);
if (!fs.existsSync(source)) throw new Error('No uncompressed source model found');

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
  .registerDependencies({'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder});

const document = await io.read(source.pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const before = fs.statSync(source).size;
await document.transform(
  dedup(),
  reorder({encoder: MeshoptEncoder}),
  quantize({quantizePosition: 16, quantizeNormal: 10, quantizeTexcoord: 14}),
);
document.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({
  method: EXTMeshoptCompression.EncoderMethod.FILTER,
});
const glb = await io.writeBinary(document);
fs.writeFileSync(target, glb);
console.log(`terminal.glb: ${(before / 1024).toFixed(0)} KB → ${(glb.byteLength / 1024).toFixed(0)} KB`);
