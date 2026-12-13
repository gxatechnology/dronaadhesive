import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Minimal Node shims so Three.js GLTFLoader can parse binary GLB geometries & textures offline
globalThis.self = globalThis;
globalThis.createImageBitmap = async () => ({ width: 512, height: 512, close() {} });

const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');

const MODEL_DIR = path.resolve('public/assets/models');
const EXPECTED_MODELS = [
  'colmet-tile-adhesive-type-1-grey.glb',
  'colmet-tile-adhesive-type-2-grey.glb',
  'colmet-tile-adhesive-type-3-white.glb',
  'colmet-tile-adhesive-type-4-grey.glb',
  'colmet-aac-blocks-laying-adhesive.glb',
  'colmet-type-5-epoxy-grout-kit.glb',
  'colmet-damp-proof-protect.glb',
];

for (const filename of EXPECTED_MODELS) {
  test(`validates glTF 2.0 binary structure for ${filename}`, async () => {
    const filePath = path.join(MODEL_DIR, filename);
    assert.ok(fs.existsSync(filePath), `Missing model file: ${filePath}`);
    const bytes = fs.readFileSync(filePath);
    assert.equal(bytes.readUInt32LE(0), 0x46546c67);
    assert.equal(bytes.readUInt32LE(4), 2);

    const loader = new GLTFLoader();
    const arrayBuffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    const gltf = await new Promise((resolve, reject) => {
      loader.parse(arrayBuffer, '', resolve, reject);
    });
    assert.ok(gltf.scene, 'Parsed glTF scene missing');
    let meshCount = 0;
    gltf.scene.traverse((obj) => {
      if (obj.isMesh) {
        meshCount += 1;
        assert.ok(obj.geometry.attributes.position, 'Missing POSITION attribute');
        assert.ok(obj.geometry.attributes.normal, 'Missing NORMAL attribute');
        assert.ok(obj.geometry.attributes.uv, 'Missing TEXCOORD_0 UV attribute');
      }
    });
    assert.ok(meshCount >= 2, `Expected at least 2 meshes in ${filename}, got ${meshCount}`);
  });
}
