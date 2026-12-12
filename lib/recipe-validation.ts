export interface FilmRecipe {
  id: string;
  name: string;
  contrast: number;
  saturation: number;
  brightness: number;
  grain: number;
  highlightsHue: number;
  highlightsSat: number;
  shadowsHue: number;
  shadowsSat: number;
  curveShadows: number;
  curveMidtones: number;
  curveHighlights: number;
}

export type ViewMode = 'single' | 'split' | 'compare';

export const MAX_RECIPE_FILE_BYTES = 64 * 1024;
export const MAX_RECIPE_NAME_LENGTH = 50;

export const defaultRecipe: FilmRecipe = {
  id: 'default',
  name: 'Default',
  contrast: 0,
  saturation: 0,
  brightness: 0,
  grain: 0,
  highlightsHue: 0,
  highlightsSat: 0,
  shadowsHue: 0,
  shadowsSat: 0,
  curveShadows: 0,
  curveMidtones: 0,
  curveHighlights: 0,
};

type NumericRecipeField = Exclude<keyof FilmRecipe, 'id' | 'name'>;

const numericRanges: Record<NumericRecipeField, readonly [number, number]> = {
  contrast: [-100, 100],
  saturation: [-100, 100],
  brightness: [-100, 100],
  grain: [0, 100],
  highlightsHue: [0, 360],
  highlightsSat: [0, 100],
  shadowsHue: [0, 360],
  shadowsSat: [0, 100],
  curveShadows: [-100, 100],
  curveMidtones: [-100, 100],
  curveHighlights: [-100, 100],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const name = value.trim();
  return name.length > 0 && name.length <= MAX_RECIPE_NAME_LENGTH ? name : null;
}

function readRecipe(value: unknown, id: string, repair: boolean, fallbackName = defaultRecipe.name): FilmRecipe | null {
  if (!isRecord(value)) return null;
  const name = Object.hasOwn(value, 'name') ? readName(value.name) : null;
  if (name === null && !repair) return null;

  // Start with trusted defaults and copy only recognized, valid values.
  const recipe: FilmRecipe = { ...defaultRecipe, id, name: name ?? fallbackName };
  for (const field of Object.keys(numericRanges) as NumericRecipeField[]) {
    if (!Object.hasOwn(value, field)) continue;
    const number = value[field];
    const [minimum, maximum] = numericRanges[field];
    if (typeof number !== 'number' || !Number.isFinite(number) || number < minimum || number > maximum) {
      if (!repair) return null;
      continue;
    }
    recipe[field] = number;
  }
  return recipe;
}

/** Imported IDs are intentionally ignored; the store assigns a fresh ID. */
export function parseRecipe(value: unknown): FilmRecipe | null {
  return readRecipe(value, defaultRecipe.id, false);
}

export function isViewMode(value: unknown): value is ViewMode {
  return value === 'single' || value === 'split' || value === 'compare';
}

export interface PersistedRecipeState {
  recipeLibrary: FilmRecipe[];
  activeRecipeId: string | null;
  activeRecipe: FilmRecipe;
  viewMode: ViewMode;
}

function readId(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 && value.length <= 100 && value === value.trim()
    ? value
    : null;
}

/** Repair every hydration, including data already carrying the current version. */
export function restorePersistedRecipeState(
  value: unknown,
  builtins: readonly FilmRecipe[] = [defaultRecipe],
): PersistedRecipeState {
  const recipeLibrary = builtins.map(recipe => ({ ...recipe }));
  const usedIds = new Set(recipeLibrary.map(recipe => recipe.id));
  const source = isRecord(value) ? value : {};

  if (Array.isArray(source.recipeLibrary)) {
    for (const [index, candidate] of source.recipeLibrary.entries()) {
      if (!isRecord(candidate)) continue;
      const previousId = readId(candidate.id);
      // Canonical built-ins are restored above, rather than trusting stored copies.
      if (previousId && builtins.some(recipe => recipe.id === previousId)) continue;

      let id = previousId;
      if (!id || id.startsWith('preset-') || usedIds.has(id)) {
        id = `recovered-${index}`;
        while (usedIds.has(id)) id += '-copy';
      }
      const recipe = readRecipe(candidate, id, true, 'Recovered recipe');
      if (recipe) {
        recipeLibrary.push(recipe);
        usedIds.add(id);
      }
    }
  }

  const selected = typeof source.activeRecipeId === 'string'
    ? recipeLibrary.find(recipe => recipe.id === source.activeRecipeId)
    : undefined;
  const fallback = selected ?? defaultRecipe;
  const storedActive = isRecord(source.activeRecipe) ? source.activeRecipe : null;
  const storedActiveId = storedActive ? readId(storedActive.id) : null;
  const safeActiveId = storedActiveId && (!storedActiveId.startsWith('preset-') || usedIds.has(storedActiveId))
    ? storedActiveId
    : fallback.id;
  const activeRecipe = storedActive
    ? readRecipe(storedActive, safeActiveId, true, fallback.name)!
    : { ...fallback };

  return {
    recipeLibrary,
    activeRecipeId: selected ? selected.id : storedActive ? null : 'default',
    activeRecipe,
    viewMode: isViewMode(source.viewMode) ? source.viewMode : 'single',
  };
}
