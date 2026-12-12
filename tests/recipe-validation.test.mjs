import assert from 'node:assert/strict';
import test from 'node:test';
import {
  defaultRecipe,
  MAX_RECIPE_FILE_BYTES,
  MAX_RECIPE_NAME_LENGTH,
  parseRecipe,
  restorePersistedRecipeState,
} from '../lib/recipe-validation.ts';

const builtin = { ...defaultRecipe, id: 'preset-test', name: 'Built-in', contrast: 12 };
const builtins = [defaultRecipe, builtin];
const ranges = {
  contrast: [-100, 100], saturation: [-100, 100], brightness: [-100, 100],
  grain: [0, 100], highlightsHue: [0, 360], highlightsSat: [0, 100],
  shadowsHue: [0, 360], shadowsSat: [0, 100],
  curveShadows: [-100, 100], curveMidtones: [-100, 100], curveHighlights: [-100, 100],
};

test('older partial recipes receive defaults, a trimmed name, and no imported ID', () => {
  const recipe = parseRecipe({ id: 'preset-attacker', name: '  My recipe  ', contrast: 12 });
  assert.deepEqual(recipe, { ...defaultRecipe, name: 'My recipe', contrast: 12 });
});

test('all numeric fields reject objects, arrays, null, strings, non-finite and out-of-range values', () => {
  for (const [field, [minimum, maximum]] of Object.entries(ranges)) {
    for (const value of [{}, [], null, '10', undefined, NaN, Infinity, -Infinity, minimum - 1, maximum + 1]) {
      assert.equal(parseRecipe({ name: 'Bad recipe', [field]: value }), null, `${field}: ${String(value)}`);
    }
    for (const value of [minimum, maximum, (minimum + maximum) / 2]) {
      assert.equal(parseRecipe({ name: 'Valid recipe', [field]: value })?.[field], value);
    }
  }
  assert.equal(parseRecipe(JSON.parse('{"name":"Bad recipe","contrast":1e309}')), null);
});

test('non-record roots and missing, blank, non-string, or oversized names are rejected', () => {
  for (const value of [null, [], 1, 'recipe', {}, { name: null }, { name: {} }, { name: '   ' }, { name: 'a'.repeat(51) }]) {
    assert.equal(parseRecipe(value), null);
  }
  assert.equal(parseRecipe({ name: 'a'.repeat(MAX_RECIPE_NAME_LENGTH) })?.name.length, 50);
  assert.equal(MAX_RECIPE_FILE_BYTES, 65536);
});

test('unknown and prototype-shaped properties never enter the resulting recipe', () => {
  const input = JSON.parse('{"name":"Safe","contrast":5,"__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}},"setImage":"bad","extra":{"large":"payload"}}');
  const recipe = parseRecipe(input);
  assert.deepEqual(recipe, { ...defaultRecipe, name: 'Safe', contrast: 5 });
  assert.equal(Object.getPrototypeOf(recipe), Object.prototype);
  assert.equal(Object.hasOwn(recipe, '__proto__'), false);
  assert.equal(Object.hasOwn(recipe, 'constructor'), false);
  assert.equal(Object.hasOwn(recipe, 'extra'), false);
  assert.equal(Object.prototype.polluted, undefined);
});

test('hydration repairs the persistent crash payload and restores canonical built-ins', () => {
  const state = restorePersistedRecipeState({
    recipeLibrary: [{ ...builtin, name: 'Tampered', contrast: {} }, { id: 'custom', name: 'Shared', contrast: {} }],
    activeRecipeId: 'custom',
    activeRecipe: { id: 'custom', name: 'Shared', contrast: {}, saturation: 14 },
    viewMode: 'split',
  }, builtins);
  assert.deepEqual(state.recipeLibrary[1], builtin);
  assert.equal(state.recipeLibrary[2].contrast, 0);
  assert.deepEqual(state.activeRecipe, { ...defaultRecipe, id: 'custom', name: 'Shared', saturation: 14 });
  assert.equal(state.activeRecipeId, 'custom');
  assert.equal(state.viewMode, 'split');
});

test('valid saved recipes and unsaved active edits survive hydration', () => {
  const custom = { ...defaultRecipe, id: 'custom', name: 'Saved', grain: 18 };
  const active = { ...custom, name: 'Unsaved name', contrast: -22 };
  const state = restorePersistedRecipeState({
    recipeLibrary: [custom], activeRecipeId: null, activeRecipe: active, viewMode: 'compare',
  }, builtins);
  assert.deepEqual(state.recipeLibrary, [...builtins, custom]);
  assert.deepEqual(state.activeRecipe, active);
  assert.equal(state.activeRecipeId, null);
  assert.equal(state.viewMode, 'compare');
});

test('hydration never restores actions, image URLs, unknown state, or unsafe view modes', () => {
  const input = JSON.parse('{"recipeLibrary":"bad","activeRecipe":[],"activeRecipeId":{},"viewMode":"javascript:bad","setImage":"overwritten","imageUrl":"https://attacker.invalid/image","__proto__":{"polluted":true}}');
  const state = restorePersistedRecipeState(input, builtins);
  assert.deepEqual(state, {
    recipeLibrary: builtins, activeRecipe: defaultRecipe, activeRecipeId: 'default', viewMode: 'single',
  });
  assert.deepEqual(Object.keys(state).sort(), ['activeRecipe', 'activeRecipeId', 'recipeLibrary', 'viewMode']);
});

test('damaged library entries are repaired, bad roots skipped, and IDs remain unique and removable', () => {
  const state = restorePersistedRecipeState({
    recipeLibrary: [null, [], 42, { id: 'same', name: 'First' }, { id: 'same', name: 'Second' },
      { id: 'preset-spoofed', name: { text: 'invalid' }, grain: -1 }, { name: 'Missing ID', brightness: 4 }],
  }, builtins);
  assert.equal(state.recipeLibrary.length, 6);
  assert.equal(new Set(state.recipeLibrary.map(recipe => recipe.id)).size, 6);
  assert.equal(state.recipeLibrary[4].name, 'Recovered recipe');
  assert.equal(state.recipeLibrary[4].grain, 0);
  assert.equal(state.recipeLibrary[4].id.startsWith('preset-'), false);
  assert.equal(state.recipeLibrary[5].brightness, 4);
});

test('missing active state restores the selected valid saved recipe and malformed roots recover defaults', () => {
  const custom = { ...defaultRecipe, id: 'custom', name: 'Saved', shadowsHue: 220 };
  const restored = restorePersistedRecipeState({ recipeLibrary: [custom], activeRecipeId: 'custom' }, builtins);
  assert.deepEqual(restored.activeRecipe, custom);
  assert.equal(restored.activeRecipeId, 'custom');
  for (const value of [null, undefined, [], 42, 'bad']) {
    assert.deepEqual(restorePersistedRecipeState(value, builtins), {
      recipeLibrary: builtins, activeRecipe: defaultRecipe, activeRecipeId: 'default', viewMode: 'single',
    });
  }
});
