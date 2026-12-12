import assert from 'node:assert/strict';
import test from 'node:test';
import { applyRecipeToCanvas } from '../lib/film-processing.ts';
import { defaultRecipe } from '../lib/recipe-validation.ts';

async function render(pixels, adjustments) {
  const data = Uint8ClampedArray.from(pixels);
  const ctx = {
    getImageData: () => ({ data }),
    putImageData: image => assert.equal(image.data, data),
  };
  await applyRecipeToCanvas(ctx, data.length / 4, 1, { ...defaultRecipe, ...adjustments });
  return [...data];
}

test('default export is unchanged and full desaturation preserves alpha', async () => {
  const pixels = [255, 0, 0, 128, 12, 34, 56, 255];
  assert.deepEqual(await render(pixels, {}), pixels);
  const mono = await render(pixels, { saturation: -100 });
  assert.deepEqual(mono.slice(0, 4), [54, 54, 54, 128]);
  assert.equal(mono[4], mono[5]);
  assert.equal(mono[5], mono[6]);
});

test('grain alone affects the exported pixels, is repeatable and stays monochrome', async () => {
  const pixels = Array(8).fill([128, 128, 128, 255]).flat();
  const result = await render(pixels, { grain: 60 });
  assert.notDeepEqual(result, pixels);
  assert.deepEqual(result, await render(pixels, { grain: 60 }));
  for (let i = 0; i < result.length; i += 4) {
    assert.equal(result[i], result[i + 1]);
    assert.equal(result[i], result[i + 2]);
    assert.equal(result[i + 3], 255);
  }
});

test('a shadow lift and warm highlight tint affect the expected pixels', async () => {
  const result = await render([0, 0, 0, 255, 180, 180, 180, 127], {
    curveShadows: 50, highlightsHue: 30, highlightsSat: 80,
  });
  assert.ok(result[0] > 0);
  assert.ok(result[4] > result[6]);
  assert.equal(result[7], 127);
});
