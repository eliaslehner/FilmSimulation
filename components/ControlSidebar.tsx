"use client"
import * as React from "react"
import { useAppStore, isBuiltinRecipe } from "@/lib/store"
import { MAX_RECIPE_FILE_BYTES } from "@/lib/recipe-validation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import { ParameterSlider } from "./ParameterSlider"
import { Download, Upload, Save, RefreshCcw, Trash2 } from "lucide-react"

export function ControlSidebar() {
    const { activeRecipe, activeRecipeId, updateActiveRecipe, recipeLibrary, saveRecipe, applyRecipe, deleteRecipe, resetActiveRecipe, importRecipe } = useAppStore();
    const importInput = React.useRef<HTMLInputElement>(null);
    const [recipeNameDraft, setRecipeNameDraft] = React.useState({
        recipeId: activeRecipe.id,
        name: activeRecipe.name,
    });
    // Reset the draft when switching recipes, while keeping edits during slider changes.
    if (recipeNameDraft.recipeId !== activeRecipe.id) {
        setRecipeNameDraft({ recipeId: activeRecipe.id, name: activeRecipe.name });
    }
    const recipeNameInput = recipeNameDraft.recipeId === activeRecipe.id
        ? recipeNameDraft.name
        : activeRecipe.name;
    const scrollRef = React.useRef<HTMLDivElement>(null);
    const [canScrollDown, setCanScrollDown] = React.useState(false);

    const handleScroll = React.useCallback(() => {
        const el = scrollRef.current;
        if (!el) return;
        setCanScrollDown(el.scrollHeight - el.scrollTop - el.clientHeight > 8);
    }, []);

    React.useEffect(() => {
        handleScroll();
        window.addEventListener('resize', handleScroll);
        return () => window.removeEventListener('resize', handleScroll);
    }, [handleScroll]);

    const handleSave = () => {
        if (!recipeNameInput.trim()) {
            toast.error("Enter a name for your recipe.");
            return;
        }
        saveRecipe(recipeNameInput.trim());
        toast.success("Recipe saved.");
    };

    const downloadRecipe = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(activeRecipe, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", `${activeRecipe.name || 'recipe'}.json`);
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
        toast.success("Recipe exported.");
    };

    const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        if (file.size > MAX_RECIPE_FILE_BYTES) {
            toast.error("Recipe files must be 64 KB or smaller.");
            return;
        }

        const reader = new FileReader();
        const showReadError = () => toast.error("Couldn't read this file. Make sure it's a valid recipe.");
        reader.onerror = showReadError;
        reader.onabort = showReadError;
        reader.onload = () => {
            try {
                if (typeof reader.result !== 'string') {
                    showReadError();
                    return;
                }
                const json: unknown = JSON.parse(reader.result);
                if (importRecipe(json)) {
                    toast.success("Recipe imported.");
                } else {
                    toast.error("Use a name up to 50 characters and valid adjustment values.");
                }
            } catch {
                showReadError();
            }
        };
        try {
            reader.readAsText(file);
        } catch {
            showReadError();
        }
    };

    return (
        <div className="h-full flex flex-col min-h-0">
            <Tabs defaultValue="create" className="w-full flex-1 flex flex-col min-h-0">
                <TabsList className="grid w-full grid-cols-2 shrink-0">
                    <TabsTrigger value="create">Create</TabsTrigger>
                    <TabsTrigger value="library">Library</TabsTrigger>
                </TabsList>

                {/* --- CREATE TAB --- */}
                <TabsContent value="create" className="flex-1 flex flex-col overflow-y-hidden overflow-x-clip data-[state=active]:flex mt-2 min-h-0">

                    {/* Main Scroller for sliders */}
                    <div className="flex-1 relative min-h-0">
                    <div ref={scrollRef} onScroll={handleScroll} className="h-full overflow-y-auto px-0.5 -mx-0.5 pr-3 -mr-3 pb-6 space-y-4">

                        <div className="space-y-1">
                            <h2 className="text-sm font-medium leading-none mb-3">Basic Adjustments</h2>
                            <ParameterSlider
                                label="Contrast" value={activeRecipe.contrast} min={-100} max={100}
                                onChange={(val) => updateActiveRecipe({ contrast: val })}
                            />
                            <ParameterSlider
                                label="Saturation" value={activeRecipe.saturation} min={-100} max={100}
                                onChange={(val) => updateActiveRecipe({ saturation: val })}
                            />
                            <ParameterSlider
                                label="Brightness" value={activeRecipe.brightness} min={-100} max={100}
                                onChange={(val) => updateActiveRecipe({ brightness: val })}
                            />
                        </div>

                        <Separator />

                        <div className="space-y-1">
                            <h2 className="text-sm font-medium leading-none mb-3">Effects</h2>
                            <ParameterSlider
                                label="Grain" value={activeRecipe.grain} min={0} max={100}
                                onChange={(val) => updateActiveRecipe({ grain: val })}
                            />
                        </div>

                        <Separator />

                        <div className="space-y-1">
                            <h2 className="text-sm font-medium leading-none mb-3">Split Toning</h2>
                            <ParameterSlider
                                label="Highlights Hue" value={activeRecipe.highlightsHue} min={0} max={360}
                                onChange={(val) => updateActiveRecipe({ highlightsHue: val })}
                            />
                            <ParameterSlider
                                label="Highlights Saturation" value={activeRecipe.highlightsSat} min={0} max={100}
                                onChange={(val) => updateActiveRecipe({ highlightsSat: val })}
                            />
                            <ParameterSlider
                                label="Shadows Hue" value={activeRecipe.shadowsHue} min={0} max={360}
                                onChange={(val) => updateActiveRecipe({ shadowsHue: val })}
                            />
                            <ParameterSlider
                                label="Shadows Saturation" value={activeRecipe.shadowsSat} min={0} max={100}
                                onChange={(val) => updateActiveRecipe({ shadowsSat: val })}
                            />
                        </div>

                        <Separator />

                        <div className="space-y-1">
                            <h2 className="text-sm font-medium leading-none mb-3">Tone Curve</h2>
                            <ParameterSlider
                                label="Highlights" value={activeRecipe.curveHighlights} min={-100} max={100}
                                onChange={(val) => updateActiveRecipe({ curveHighlights: val })}
                            />
                            <ParameterSlider
                                label="Midtones" value={activeRecipe.curveMidtones} min={-100} max={100}
                                onChange={(val) => updateActiveRecipe({ curveMidtones: val })}
                            />
                            <ParameterSlider
                                label="Shadows" value={activeRecipe.curveShadows} min={-100} max={100}
                                onChange={(val) => updateActiveRecipe({ curveShadows: val })}
                            />
                        </div>

                    </div>
                    {canScrollDown && (
                        <div className="absolute bottom-0 left-0 right-3 h-8 bg-gradient-to-t from-background to-transparent pointer-events-none" />
                    )}
                    </div>

                    {/* Action Footer */}
                    <div className="pt-4 border-t space-y-3 shrink-0">
                        <div className="flex items-center gap-2">
                            <Input
                                aria-label="Recipe Name"
                                placeholder="Recipe Name"
                                value={recipeNameInput}
                                onChange={(e) => setRecipeNameDraft({ recipeId: activeRecipe.id, name: e.target.value })}
                                onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); }}
                                maxLength={50}
                                className="h-8 text-sm"
                            />
                            <Button size="sm" onClick={handleSave} className="shrink-0 h-8">
                                <Save className="h-4 w-4 mr-1" /> Save
                            </Button>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button size="sm" variant="outline" onClick={downloadRecipe} className="h-8 flex-1">
                                <Download className="h-4 w-4 mr-1" /> Export Recipe
                            </Button>
                            <Button size="sm" variant="outline" onClick={resetActiveRecipe} className="shrink-0 h-8 text-destructive hover:text-destructive hover:bg-destructive/10">
                                <RefreshCcw className="h-4 w-4 mr-1" /> Reset
                            </Button>
                        </div>
                    </div>
                </TabsContent>

                {/* --- LIBRARY TAB --- */}
                <TabsContent value="library" className="flex-1 flex flex-col data-[state=active]:flex overflow-y-hidden overflow-x-clip mt-2 min-h-0">
                    <div className="flex items-center justify-between pb-4 shrink-0">
                        <span className="text-sm font-medium">Saved Recipes</span>
                        <div className="relative">
                            <Button size="sm" variant="secondary" className="h-8" onClick={() => importInput.current?.click()}>
                                <Upload className="h-4 w-4 mr-1" /> Import
                            </Button>
                            <input
                                ref={importInput}
                                type="file"
                                accept=".json"
                                aria-label="Import recipe file"
                                className="hidden"
                                onChange={handleImport}
                            />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto px-0.5 -mx-0.5 pr-3 -mr-3 space-y-2">
                        {recipeLibrary.map(recipe => (
                            <div
                                key={recipe.id}
                                className={`rounded-md border transition-colors flex items-center group ${activeRecipeId === recipe.id ? 'bg-primary/10 border-primary' : 'hover:bg-muted'
                                    }`}
                            >
                                <button
                                    type="button"
                                    aria-pressed={activeRecipeId === recipe.id}
                                    onClick={() => applyRecipe(recipe.id)}
                                    className="flex flex-1 flex-col min-w-0 p-3 text-left rounded-md cursor-pointer focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                >
                                    <span className="text-sm font-medium truncate">{recipe.name}</span>
                                    <span className="text-xs text-muted-foreground">Contrast: {recipe.contrast}, Sat: {recipe.saturation}</span>
                                </button>
                                {!isBuiltinRecipe(recipe.id) && (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label={`Delete ${recipe.name}`}
                                        className="h-7 w-7 mr-2 shrink-0 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-50 text-destructive/70 hover:text-destructive transition-opacity"
                                        onClick={() => deleteRecipe(recipe.id)}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                )}
                            </div>
                        ))}
                        {recipeLibrary.length === 0 && (
                            <p className="text-sm text-balance text-center text-muted-foreground mt-8">No saved recipes yet.</p>
                        )}
                    </div>
                </TabsContent>

            </Tabs>
        </div>
    )
}
