import type { FilmRecipe } from './store';

/** Compute tone-curve-adjusted value for a normalized input t (0-1). */
export function toneCurveValue(t: number, shadows: number, midtones: number, highlights: number): number {
    let v = t;
    const sw = Math.pow(Math.max(0, 1 - t * 3), 2);
    v += (shadows / 100) * 0.4 * sw;
    const mw = Math.exp(-12 * Math.pow(t - 0.5, 2));
    v += (midtones / 100) * 0.3 * mw;
    const hw = Math.pow(Math.max(0, (t - 0.67) / 0.33), 2);
    v += (highlights / 100) * 0.4 * hw;
    return Math.max(0, Math.min(1, v));
}

function generateToneCurveLUT(shadows: number, midtones: number, highlights: number): Uint8Array {
    const lut = new Uint8Array(256);
    for (let i = 0; i < 256; i++) {
        lut[i] = Math.round(toneCurveValue(i / 255, shadows, midtones, highlights) * 255);
    }
    return lut;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
    h = ((h % 360) + 360) % 360 / 360;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs((h * 6) % 2 - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 1/6) { r = c; g = x; }
    else if (h < 2/6) { r = x; g = c; }
    else if (h < 3/6) { g = c; b = x; }
    else if (h < 4/6) { g = x; b = c; }
    else if (h < 5/6) { r = x; b = c; }
    else { r = c; b = x; }
    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

function softLight(base: number, blend: number): number {
    const a = base / 255;
    const b = blend / 255;
    let result: number;
    if (b <= 0.5) {
        result = a - (1 - 2 * b) * a * (1 - a);
    } else {
        const d = a <= 0.25 ? ((16 * a - 12) * a + 4) * a : Math.sqrt(a);
        result = a + (2 * b - 1) * (d - a);
    }
    return Math.max(0, Math.min(255, Math.round(result * 255)));
}

/** Process one strip at a time to bound memory, including on browsers without canvas filters. */
export async function applyRecipeToCanvas(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    recipe: FilmRecipe
): Promise<void> {
    const { contrast, brightness, saturation, grain, curveShadows, curveMidtones, curveHighlights } = recipe;
    const curve = curveShadows || curveMidtones || curveHighlights
        ? generateToneCurveLUT(curveShadows, curveMidtones, curveHighlights)
        : null;
    const shRgb = recipe.shadowsSat > 0 ? hslToRgb(recipe.shadowsHue, 1, 0.5) : null;
    const hlRgb = recipe.highlightsSat > 0 ? hslToRgb(recipe.highlightsHue, 1, 0.5) : null;
    if (!contrast && !brightness && !saturation && !grain && !curve && !shRgb && !hlRgb) return;

    const shStr = (recipe.shadowsSat / 100) * 0.4;
    const hlStr = (recipe.highlightsSat / 100) * 0.4;
    const slope = (1 + brightness / 100) * (1 + contrast / 100);
    const offset = -127.5 * contrast / 100;
    const basic = Uint8ClampedArray.from({ length: 256 }, (_, i) => slope * i + offset);
    const clamp = (n: number) => Math.round(Math.max(0, Math.min(255, n)));
    const tint = (v: number, color: number, weight: number) => v + (softLight(v, color) - v) * weight;

    // Stable monochrome noise, attenuated at black and white like the SVG overlay.
    let seed = 0x12345678;
    const rows = Math.max(1, Math.floor(250000 / width));
    for (let y = 0; y < height; y += rows) {
        const strip = ctx.getImageData(0, y, width, Math.min(rows, height - y));
        const { data } = strip;
        for (let i = 0; i < data.length; i += 4) {
            let r = basic[data[i]], g = basic[data[i + 1]], b = basic[data[i + 2]];
            if (saturation) {
                const grey = 0.213 * r + 0.715 * g + 0.072 * b;
                r = clamp(r + (r - grey) * saturation / 100);
                g = clamp(g + (g - grey) * saturation / 100);
                b = clamp(b + (b - grey) * saturation / 100);
            }
            if (curve) { r = curve[r]; g = curve[g]; b = curve[b]; }
            if (shRgb || hlRgb) {
                const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
                if (shRgb) {
                    const w = (1 - lum) * shStr;
                    r = tint(r, shRgb[0], w);
                    g = tint(g, shRgb[1], w);
                    b = tint(b, shRgb[2], w);
                }
                if (hlRgb) {
                    const w = lum * hlStr;
                    r = tint(r, hlRgb[0], w);
                    g = tint(g, hlRgb[1], w);
                    b = tint(b, hlRgb[2], w);
                }
            }
            if (grain) {
                seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
                const noise = (seed / 0x100000000 - 0.5) * grain * 0.004;
                r += noise * Math.min(r, 255 - r);
                g += noise * Math.min(g, 255 - g);
                b += noise * Math.min(b, 255 - b);
            }
            data[i] = r;
            data[i + 1] = g;
            data[i + 2] = b;
        }
        ctx.putImageData(strip, 0, y);
        if (y + rows < height) await new Promise(resolve => setTimeout(resolve, 0));
    }
}
