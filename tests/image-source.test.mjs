import assert from 'node:assert/strict';
import test from 'node:test';
import { readImageSource } from '../lib/image-source.ts';

function raf(start = 148, length = 6, signature = 0xff) {
  const header = new Uint8Array(148);
  header.set(new TextEncoder().encode('FUJIFILMCCD-RAW '));
  const directory = new DataView(header.buffer);
  directory.setUint32(84, start);
  directory.setUint32(88, length);
  return new File([header, Uint8Array.of(signature, 0xd8, 1, 2, 0xff, 0xd9, 3, 4)], 'photo.RAF');
}

test('only the declared JPEG region is handed to the browser decoder', async () => {
  const { blob, isRaf } = await readImageSource(raf());
  assert.equal(isRaf, true);
  assert.equal(blob.type, 'image/jpeg');
  assert.deepEqual([...await blob.bytes()], [0xff, 0xd8, 1, 2, 0xff, 0xd9]);
});

test('malformed RAF headers, invalid ranges and missing JPEG signatures fail safely', async () => {
  for (const file of [new File(['FUJIFILMCCD-RAW '], 'x.raf'), new File(['fake'], 'x.raf'),
    raf(0), raf(148, 0), raf(148, 1), raf(148, 20), raf(0xffffffff), raf(148, 6, 0)]) {
    await assert.rejects(readImageSource(file), /camera JPEG/);
  }
});

test('ordinary images are identified by their signatures even without a MIME type', async () => {
  for (const [type, bytes] of [
    ['image/jpeg', Uint8Array.of(0xff, 0xd8, 0xff)],
    ['image/png', Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10)],
    ['image/webp', 'RIFF1234WEBP'],
  ]) {
    const file = new File([bytes], 'image');
    const { blob, isRaf } = await readImageSource(file);
    assert.equal(isRaf, false);
    assert.equal(blob.type, type);
    assert.equal(blob.size, file.size);
  }
  await assert.rejects(readImageSource(new File(['<svg/>'], 'fake.jpg', { type: 'image/jpeg' })), /Unsupported/);
});
