import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { defaultRecipe, isViewMode, parseRecipe, restorePersistedRecipeState } from './recipe-validation';
import type { FilmRecipe, ViewMode } from './recipe-validation';

export { defaultRecipe } from './recipe-validation';
export type { FilmRecipe, ViewMode } from './recipe-validation';

// Built-in presets inspired by popular film stocks
export const PRESET_RECIPES: FilmRecipe[] = [
  { ...defaultRecipe },
  {
    id: 'preset-classic-chrome',
    name: 'Classic Chrome',
    contrast: 12, saturation: -15, brightness: -3, grain: 8,
    highlightsHue: 40, highlightsSat: 8,
    shadowsHue: 220, shadowsSat: 12,
    curveShadows: 10, curveMidtones: 0, curveHighlights: -8,
  },
  {
    id: 'preset-classic-neg',
    name: 'Classic Negative',
    contrast: 18, saturation: -20, brightness: 0, grain: 12,
    highlightsHue: 200, highlightsSat: 10,
    shadowsHue: 35, shadowsSat: 18,
    curveShadows: -12, curveMidtones: 5, curveHighlights: -5,
  },
  {
    id: 'preset-portra-400',
    name: 'Portra 400',
    contrast: -10, saturation: -8, brightness: 5, grain: 5,
    highlightsHue: 45, highlightsSat: 6,
    shadowsHue: 30, shadowsSat: 8,
    curveShadows: 15, curveMidtones: 5, curveHighlights: -10,
  },
  {
    id: 'preset-kodak-gold',
    name: 'Kodak Gold 200',
    contrast: 18, saturation: 15, brightness: 5, grain: 10,
    highlightsHue: 50, highlightsSat: 12,
    shadowsHue: 25, shadowsSat: 10,
    curveShadows: -8, curveMidtones: 0, curveHighlights: 8,
  },
  {
    id: 'preset-velvia',
    name: 'Velvia 100',
    contrast: 25, saturation: 30, brightness: 0, grain: 0,
    highlightsHue: 45, highlightsSat: 5,
    shadowsHue: 240, shadowsSat: 8,
    curveShadows: -15, curveMidtones: 0, curveHighlights: 10,
  },
  {
    id: 'preset-acros',
    name: 'Acros',
    contrast: 20, saturation: -100, brightness: 0, grain: 20,
    highlightsHue: 0, highlightsSat: 0,
    shadowsHue: 0, shadowsSat: 0,
    curveShadows: -10, curveMidtones: 5, curveHighlights: 8,
  },
  {
    id: 'preset-cinematic',
    name: 'Cinematic',
    contrast: 10, saturation: -5, brightness: -5, grain: 5,
    highlightsHue: 30, highlightsSat: 20,
    shadowsHue: 190, shadowsSat: 25,
    curveShadows: -12, curveMidtones: -3, curveHighlights: 5,
  },
  {
    id: 'preset-faded',
    name: 'Faded Film',
    contrast: -15, saturation: -12, brightness: 5, grain: 25,
    highlightsHue: 45, highlightsSat: 8,
    shadowsHue: 240, shadowsSat: 5,
    curveShadows: 30, curveMidtones: 0, curveHighlights: -15,
  },
];

export function isBuiltinRecipe(id: string): boolean {
  return id === 'default' || id.startsWith('preset-');
}

interface ImageSource {
  name: string;
  url: string;
  width: number;
  height: number;
  isRaf: boolean;
}

export interface AppState {
  image: ImageSource | null;

  activeRecipeId: string | null;
  activeRecipe: FilmRecipe;
  recipeLibrary: FilmRecipe[];

  viewMode: ViewMode;
  mobileSidebarOpen: boolean;
  exportModalOpen: boolean;

  setImage: (image: ImageSource | null) => void;
  updateActiveRecipe: (updates: Partial<FilmRecipe>) => void;
  saveRecipe: (name: string) => void;
  applyRecipe: (id: string) => void;
  deleteRecipe: (id: string) => void;
  setViewMode: (mode: ViewMode) => void;
  setMobileSidebarOpen: (open: boolean) => void;
  setExportModalOpen: (open: boolean) => void;
  importRecipe: (recipe: unknown) => boolean;
  resetActiveRecipe: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      image: null,

      activeRecipeId: 'default',
      activeRecipe: { ...defaultRecipe },
      recipeLibrary: [...PRESET_RECIPES],

      viewMode: 'single',
      mobileSidebarOpen: false,
      exportModalOpen: false,

      setImage: (image) => set((state) => {
        if (state.image) URL.revokeObjectURL(state.image.url);
        return { image };
      }),

      updateActiveRecipe: (updates) => set((state) => ({
        activeRecipe: { ...state.activeRecipe, ...updates },
        activeRecipeId: null
      })),

      saveRecipe: (name) => set((state) => {
        const newRecipe: FilmRecipe = {
          ...state.activeRecipe,
          id: crypto.randomUUID(),
          name,
        };
        return {
          recipeLibrary: [...state.recipeLibrary, newRecipe],
          activeRecipeId: newRecipe.id,
          activeRecipe: { ...newRecipe }
        };
      }),

      applyRecipe: (id) => set((state) => {
        const recipe = state.recipeLibrary.find(r => r.id === id);
        if (recipe) {
          return {
            activeRecipeId: id,
            activeRecipe: { ...recipe }
          };
        }
        return state;
      }),

      deleteRecipe: (id) => set((state) => {
        if (isBuiltinRecipe(id)) return state;
        return {
          recipeLibrary: state.recipeLibrary.filter(r => r.id !== id),
          ...(state.activeRecipeId === id ? {
            activeRecipeId: 'default',
            activeRecipe: { ...defaultRecipe }
          } : {})
        };
      }),

      setViewMode: (mode) => { if (isViewMode(mode)) set({ viewMode: mode }); },

      setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),

      setExportModalOpen: (open) => set({ exportModalOpen: open }),

      importRecipe: (recipe) => {
        const sanitized = parseRecipe(recipe);
        if (!sanitized) return false;
        sanitized.id = crypto.randomUUID();
        set((state) => ({
          recipeLibrary: [...state.recipeLibrary, sanitized],
          activeRecipeId: sanitized.id,
          activeRecipe: { ...sanitized }
        }));
        return true;
      },

      resetActiveRecipe: () => set({
        activeRecipe: { ...defaultRecipe },
        activeRecipeId: 'default'
      })
    }),
    {
      name: 'filmsim-store',
      version: 2,
      migrate: (persisted: unknown) => restorePersistedRecipeState(persisted, PRESET_RECIPES),
      merge: (persisted, current) => ({
        ...current,
        ...restorePersistedRecipeState(persisted, PRESET_RECIPES),
      }),
      partialize: (state) => ({
        recipeLibrary: state.recipeLibrary,
        activeRecipeId: state.activeRecipeId,
        activeRecipe: state.activeRecipe,
        viewMode: state.viewMode,
      }),
    }
  )
);
