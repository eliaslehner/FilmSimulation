"use client"

/* eslint-disable @next/next/no-img-element -- Local blob images stay in the browser and cannot use server image optimization. */

import * as React from "react"
import { readImageSource } from "@/lib/image-source"
import { useAppStore, type FilmRecipe } from "@/lib/store"
import { isViewMode } from "@/lib/recipe-validation"
import { toneCurveValue } from "@/lib/film-processing"
import { UploadCloud, GripVertical, ZoomIn, ZoomOut, Crosshair, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { toast } from "sonner"

function generateToneCurveTable(shadows: number, midtones: number, highlights: number): string {
    const n = 255;
    const values: number[] = [];
    for (let i = 0; i <= n; i++) {
        values.push(toneCurveValue(i / n, shadows, midtones, highlights));
    }
    return values.map(v => v.toFixed(4)).join(' ');
}

function FilmFilter({ id, activeRecipe }: { id: string; activeRecipe: FilmRecipe }) {
    const filterParams = React.useMemo(() => {
        const { contrast, saturation, brightness, highlightsHue, highlightsSat, shadowsHue, shadowsSat, curveShadows, curveMidtones, curveHighlights, grain } = activeRecipe;

        const bs = (100 + brightness) / 100;
        const cs = (100 + contrast) / 100;
        const sat = (100 + saturation) / 100;
        const curveTable = generateToneCurveTable(curveShadows, curveMidtones, curveHighlights);
        const hlColor = `hsl(${highlightsHue}, 100%, 50%)`;
        const shColor = `hsl(${shadowsHue}, 100%, 50%)`;
        const hlOpacity = (highlightsSat / 100) * 0.4;
        const shOpacity = (shadowsSat / 100) * 0.4;
        // Grain: slope=0/intercept=0.5 is a no-op for overlay blend (pure mid-grey)
        const grainSlope = (grain / 100) * 0.6;
        const grainIntercept = 0.5 - grainSlope * 0.5;

        return {
            combinedSlope: bs * cs,
            combinedIntercept: (1 - cs) * 0.5,
            sat, curveTable, hlColor, shColor, hlOpacity, shOpacity,
            grainSlope, grainIntercept
        };
    }, [activeRecipe]);

    // SVG Filter — all recipe effects in a single GPU-accelerated filter.
    // x/y/width/height are set to 0%/0%/100%/100% to prevent filter output from
    // bleeding outside the image bounds (default region is -10%/-10%/120%/120%).
    // Grain is handled inside the filter (via feTurbulence + feBlend) so it never
    // extends into the background area around the image.
    return (
        <svg width="0" height="0" className="absolute">
            <defs>
                <filter id={id} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
                    {/* Brightness + Contrast */}
                    <feComponentTransfer>
                        <feFuncR type="linear" slope={filterParams.combinedSlope} intercept={filterParams.combinedIntercept} />
                        <feFuncG type="linear" slope={filterParams.combinedSlope} intercept={filterParams.combinedIntercept} />
                        <feFuncB type="linear" slope={filterParams.combinedSlope} intercept={filterParams.combinedIntercept} />
                    </feComponentTransfer>
                    {/* Saturation */}
                    <feColorMatrix type="saturate" values={String(filterParams.sat)} />
                    {/* Tone Curve */}
                    <feComponentTransfer result="curved">
                        <feFuncR type="table" tableValues={filterParams.curveTable} />
                        <feFuncG type="table" tableValues={filterParams.curveTable} />
                        <feFuncB type="table" tableValues={filterParams.curveTable} />
                    </feComponentTransfer>
                    {/* Split Toning: luminance masks */}
                    <feColorMatrix in="curved" type="luminanceToAlpha" result="luma" />
                    <feComponentTransfer in="luma" result="shadowMask">
                        <feFuncA type="table" tableValues="1 0" />
                    </feComponentTransfer>
                    {/* Shadow toning */}
                    <feFlood floodColor={filterParams.shColor} floodOpacity={filterParams.shOpacity} result="shFlood" />
                    <feComposite in="shFlood" in2="shadowMask" operator="in" result="maskedShadow" />
                    <feBlend in="maskedShadow" in2="curved" mode="soft-light" result="withShadow" />
                    {/* Highlight toning */}
                    <feFlood floodColor={filterParams.hlColor} floodOpacity={filterParams.hlOpacity} result="hlFlood" />
                    <feComposite in="hlFlood" in2="luma" operator="in" result="maskedHighlight" />
                    <feBlend in="maskedHighlight" in2="withShadow" mode="soft-light" result="toned" />
                    {activeRecipe.grain > 0 && <>
                        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" result="noiseRaw" />
                        <feColorMatrix type="saturate" values="0" in="noiseRaw" result="greyNoise" />
                        <feComponentTransfer in="greyNoise" result="scaledNoise">
                            <feFuncR type="linear" slope={filterParams.grainSlope} intercept={filterParams.grainIntercept} />
                            <feFuncG type="linear" slope={filterParams.grainSlope} intercept={filterParams.grainIntercept} />
                            <feFuncB type="linear" slope={filterParams.grainSlope} intercept={filterParams.grainIntercept} />
                        </feComponentTransfer>
                        <feBlend in="scaledNoise" in2="toned" mode="overlay" result="grained" />
                    </>}
                    {/* Clip the final output to the original image alpha.
                        This prevents filter effects (especially feTurbulence) from
                        bleeding into the transparent letterbox area around object-contain images. */}
                    <feComposite in={activeRecipe.grain > 0 ? "grained" : "toned"} in2="SourceGraphic" operator="in" />
                </filter>
            </defs>
        </svg>
    );
}

export function ImageCanvas() {
    const { image, setImage, activeRecipe, recipeLibrary, viewMode, setViewMode } = useAppStore();
    const [referenceId, setReferenceId] = React.useState("");
    const reference = recipeLibrary.find(recipe => recipe.id === referenceId);
    const imageUrl = image?.url;
    const pending = React.useRef(0);
    const [loading, setLoading] = React.useState(false);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    // Split slider state
    const [splitPos, setSplitPos] = React.useState(50);
    const containerRef = React.useRef<HTMLDivElement>(null);
    // Ref to the image wrapper in split mode — used for accurate position calculation
    const splitImageRef = React.useRef<HTMLDivElement>(null);

    // Zoom/Pan State
    const [scale, setScale] = React.useState(1);
    const [pan, setPan] = React.useState({ x: 0, y: 0 });

    const [viewportSize, setViewportSize] = React.useState<{ w: number; h: number }>({ w: 0, h: 0 });
    const isPanning = React.useRef(false);
    const startPan = React.useRef({ x: 0, y: 0 });

    React.useEffect(() => () => { pending.current++; }, []);

    const processFile = async (file: File) => {
        const request = ++pending.current;
        let url: string | undefined;
        setLoading(true);
        try {
            const { blob, isRaf } = await readImageSource(file);
            if (request !== pending.current) return;
            url = URL.createObjectURL(blob);
            const img = new Image();
            img.src = url;
            await img.decode();
            if (request !== pending.current) return;
            setImage({ name: file.name, url, width: img.naturalWidth, height: img.naturalHeight, isRaf });
            url = undefined; // The store now owns the object URL.
            setScale(1);
            setPan({ x: 0, y: 0 });
            setSplitPos(50);
        } catch (error) {
            if (request === pending.current) {
                toast.error(error instanceof Error && !url ? error.message : "Could not decode this image. Try another file.");
            }
        } finally {
            if (url) URL.revokeObjectURL(url);
            if (request === pending.current) setLoading(false);
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (file) void processFile(file);
    };

    // Drag and drop
    const [isDragOver, setIsDragOver] = React.useState(false);
    const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragOver(true); };
    const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); setIsDragOver(false); };
    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        const file = e.dataTransfer.files?.[0];
        if (file) processFile(file);
    };

    const filterStyle = { filter: 'url(#film-filter)' };

    // Functional updates keep the listener stable while using the current zoom.
    React.useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        const onWheel = (e: WheelEvent) => {
            if (e.ctrlKey || e.metaKey) {
                e.preventDefault();
                const delta = e.deltaY * 0.005;
                setScale(currentScale => Math.min(Math.max(0.5, currentScale - delta), 5));
            }
        };
        el.addEventListener('wheel', onWheel, { passive: false });
        return () => el.removeEventListener('wheel', onWheel);
    }, [imageUrl]);

    // Track viewport size via ResizeObserver
    React.useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        const ro = new ResizeObserver(entries => {
            const { width, height } = entries[0].contentRect;
            setViewportSize({ w: width, h: height });
        });
        ro.observe(el);
        return () => ro.disconnect();
    }, [imageUrl]);

    const fittedSize = React.useMemo(() => {
        if (!image || !viewportSize.w || !viewportSize.h) return null;
        const s = Math.min(viewportSize.w / image.width, viewportSize.h / image.height, 1);
        return { w: Math.round(image.width * s), h: Math.round(image.height * s) };
    }, [image, viewportSize]);

    // Keyboard shortcut zoom events
    React.useEffect(() => {
        const onZoom = (e: Event) => {
            const action = (e as CustomEvent).detail;
            if (action === "in") setScale(s => Math.min(5, s + 0.25));
            else if (action === "out") setScale(s => Math.max(0.5, s - 0.25));
            else if (action === "fit") { setScale(1); setPan({ x: 0, y: 0 }); }
        };
        window.addEventListener("filmsim:zoom", onZoom);
        return () => window.removeEventListener("filmsim:zoom", onZoom);
    }, []);

    const handlePanDown = (e: React.PointerEvent) => {
        if (e.button !== 1 && e.button !== 0) return;
        if ((e.target as HTMLElement).closest("select")) return;
        if (viewMode === 'split' && (e.target as HTMLElement).closest('[data-slider]')) return;
        isPanning.current = true;
        startPan.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
    };
    const handlePanMove = (e: React.PointerEvent) => {
        if (!isPanning.current) return;
        setPan({
            x: e.clientX - startPan.current.x,
            y: e.clientY - startPan.current.y
        });
    };
    const handlePanUp = () => {
        isPanning.current = false;
    };

    // Split slider — document-level listeners for reliable drag + correct position
    // relative to the actual image element (not the outer viewport), so zoom doesn't
    // cause jumping.
    const handleSliderPointerDown = (e: React.PointerEvent) => {
        e.stopPropagation();
        e.preventDefault();

        const onMove = (ev: PointerEvent) => {
            if (!splitImageRef.current) return;
            const rect = splitImageRef.current.getBoundingClientRect();
            const x = Math.max(0, Math.min(ev.clientX - rect.left, rect.width));
            setSplitPos((x / rect.width) * 100);
        };
        const onUp = () => {
            document.removeEventListener('pointermove', onMove);
            document.removeEventListener('pointerup', onUp);
            document.removeEventListener('pointercancel', onUp);
        };
        document.addEventListener('pointermove', onMove);
        document.addEventListener('pointerup', onUp);
        document.addEventListener('pointercancel', onUp);
    };

    if (!image) {
        return (
            <div
                className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center"
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                <div
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInputRef.current?.click(); } }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-8 sm:p-12 flex flex-col items-center justify-center max-w-md w-full transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${isDragOver ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:bg-muted/50'}`}
                >
                    <UploadCloud className={`h-10 w-10 mb-4 ${isDragOver ? 'text-primary' : 'text-muted-foreground'}`} />
                    <h2 className="font-semibold text-lg">Import Image</h2>
                    <p className="text-sm text-muted-foreground mt-2 mb-6">
                        Drop a JPEG, PNG, WebP or Fujifilm RAF here.
                        <span className="block mt-1">RAF opens the embedded camera JPEG.</span>
                    </p>
                    <span className="rounded-md bg-secondary px-4 py-2 text-sm font-medium">{loading ? "Opening…" : "Browse Files"}</span>
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept=".jpeg,.jpg,.png,.webp,.raf,.RAF"
                        onChange={handleFileUpload}
                    />
                </div>
            </div>
        );
    }

    return (
        <div className="absolute inset-0 flex flex-col" onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
            <FilmFilter id="film-filter" activeRecipe={activeRecipe} />
            {viewMode === "compare" && reference && <FilmFilter id="reference-filter" activeRecipe={reference} />}
            {/* Top Toolbar */}
            <div className="min-h-12 border-b bg-background/95 backdrop-blur flex flex-wrap items-center justify-between px-2 sm:px-4 z-10 shrink-0">
                <ToggleGroup type="single" aria-label="View mode" value={viewMode} onValueChange={(v: string) => { if (isViewMode(v)) setViewMode(v); }} size="sm" className="gap-0.5 sm:gap-1">
                    <ToggleGroupItem value="single" className="px-2 sm:px-3 text-xs sm:text-sm h-7 sm:h-9">Single</ToggleGroupItem>
                    <ToggleGroupItem value="split" className="px-2 sm:px-3 text-xs sm:text-sm h-7 sm:h-9">Split</ToggleGroupItem>
                    <ToggleGroupItem value="compare" className="px-2 sm:px-3 text-xs sm:text-sm h-7 sm:h-9">Compare</ToggleGroupItem>
                </ToggleGroup>

                <div className="flex items-center gap-1 sm:gap-2">
                    <span className="hidden min-[390px]:inline text-xs text-muted-foreground mr-1 sm:mr-2">{Math.round(scale * 100)}%</span>
                    <Button variant="ghost" size="icon" aria-label="Zoom out" className="h-7 w-7 sm:h-9 sm:w-9" onClick={() => setScale(s => Math.max(0.5, s - 0.25))}><ZoomOut className="h-3.5 w-3.5 sm:h-4 sm:w-4" /></Button>
                    <Button variant="ghost" size="icon" aria-label="Center / Reset view" className="h-7 w-7 sm:h-9 sm:w-9" onClick={() => { setScale(1); setPan({ x: 0, y: 0 }); }}><Crosshair className="h-3.5 w-3.5 sm:h-4 sm:w-4" /></Button>
                    <Button variant="ghost" size="icon" aria-label="Zoom in" className="h-7 w-7 sm:h-9 sm:w-9" onClick={() => setScale(s => Math.min(5, s + 0.25))}><ZoomIn className="h-3.5 w-3.5 sm:h-4 sm:w-4" /></Button>
                    <div className="w-px h-4 sm:h-5 bg-border mx-0.5 sm:mx-1" />
                    <Button variant="ghost" size="icon" aria-label="Remove image" className="h-7 w-7 sm:h-9 sm:w-9" onClick={() => { pending.current++; setLoading(false); setImage(null); setScale(1); setPan({ x: 0, y: 0 }); }}>
                        <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </Button>
                </div>
            </div>

            {image.isRaf && (
                <p className="border-b bg-background px-2 py-1 text-center text-xs text-muted-foreground">
                    RAF · Embedded JPEG · {image.width} × {image.height}
                </p>
            )}
            {/* Viewport */}
            <div
                className="flex-1 relative overflow-hidden bg-canvas-viewport cursor-grab active:cursor-grabbing touch-none"
                ref={containerRef}
                onPointerDown={handlePanDown}
                onPointerMove={handlePanMove}
                onPointerUp={handlePanUp}
                onPointerCancel={handlePanUp}
                onPointerLeave={handlePanUp}
            >
                <div
                    className="absolute inset-0 flex items-center justify-center transition-transform duration-75 motion-reduce:transition-none"
                    style={{ transform: `scale(${scale}) translate(${pan.x / scale}px, ${pan.y / scale}px)` }}
                >

                    {viewMode === 'single' && fittedSize && (
                        <img src={imageUrl} alt="Processed" className="block shadow-2xl" style={{ ...filterStyle, width: fittedSize.w, height: fittedSize.h }} draggable={false} />
                    )}

                    {viewMode === 'split' && fittedSize && (
                        <div ref={splitImageRef} className="relative group shadow-2xl" style={{ width: fittedSize.w, height: fittedSize.h }}>
                            <img src={imageUrl} alt="Original" className="block w-full h-full" draggable={false} />
                            <div
                                className="absolute inset-0 overflow-hidden"
                                style={{ clipPath: `inset(0 0 0 ${splitPos}%)` }}
                            >
                                <img src={imageUrl} alt="Processed" className="block w-full h-full" style={filterStyle} draggable={false} />
                            </div>
                            <div
                                data-slider
                                role="slider"
                                tabIndex={0}
                                aria-label="Before/after split position"
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={Math.round(splitPos)}
                                className="absolute top-0 bottom-0 w-1 bg-white cursor-col-resize hover:w-2 transition-[width] flex items-center justify-center shadow-[0_0_10px_rgba(0,0,0,0.5)] z-10 -ml-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                style={{ left: `${splitPos}%` }}
                                onKeyDown={(e) => {
                                    if (e.key === 'ArrowLeft') { e.preventDefault(); setSplitPos(p => Math.max(0, p - 2)); }
                                    if (e.key === 'ArrowRight') { e.preventDefault(); setSplitPos(p => Math.min(100, p + 2)); }
                                }}
                                onPointerDown={handleSliderPointerDown}
                            >
                                <div className="h-8 w-6 bg-white rounded-full flex items-center justify-center shadow-md">
                                    <GripVertical className="h-4 w-4 text-black" />
                                </div>
                            </div>
                        </div>
                    )}

                    {viewMode === 'compare' && (
                        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 h-full w-full justify-center p-4 sm:p-8">
                            <div className="flex flex-col items-center gap-2 min-h-0 min-w-0 flex-1 w-full sm:w-auto sm:h-full">
                                <select
                                    aria-label="Compare against"
                                    value={reference?.id ?? ""}
                                    onChange={event => setReferenceId(event.target.value)}
                                    className="max-w-full h-7 rounded bg-background px-2 text-xs font-medium shadow shrink-0 cursor-pointer"
                                >
                                    <option value="">Original</option>
                                    {recipeLibrary.filter(recipe => recipe.id !== "default").map(recipe => (
                                        <option key={recipe.id} value={recipe.id}>{recipe.name}</option>
                                    ))}
                                </select>
                                <img src={imageUrl} alt={reference?.name ?? "Original"} style={reference ? { filter: "url(#reference-filter)" } : undefined} className="min-h-0 min-w-0 max-w-full max-h-full object-contain shadow-xl" draggable={false} />
                            </div>
                            <div className="flex flex-col items-center gap-2 min-h-0 min-w-0 flex-1 w-full sm:w-auto sm:h-full">
                                <span className="max-w-full truncate bg-background/80 px-2 py-1 h-7 rounded text-xs backdrop-blur font-medium shadow text-primary shrink-0">Edited · {activeRecipe.name}</span>
                                <img src={imageUrl} alt="Processed" className="min-h-0 min-w-0 max-w-full max-h-full object-contain shadow-xl" style={filterStyle} draggable={false} />
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    )
}
