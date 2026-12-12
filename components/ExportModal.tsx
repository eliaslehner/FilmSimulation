"use client"
import * as React from "react"
import { useAppStore } from "@/lib/store"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { Download } from "lucide-react"
import { applyRecipeToCanvas } from "@/lib/film-processing"

export function ExportModal() {
    const { image, activeRecipe, exportModalOpen, setExportModalOpen } = useAppStore();
    const [format, setFormat] = React.useState("image/jpeg");
    const [quality, setQuality] = React.useState(90);
    const [isExporting, setIsExporting] = React.useState(false);

    const handleExport = async () => {
        if (!image) return;
        setIsExporting(true);
        try {
            const img = new Image();
            img.src = image.url;
            await img.decode();

            const canvas = document.createElement("canvas");
            canvas.width = image.width;
            canvas.height = image.height;
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            if (!ctx) throw new Error("Could not get canvas context");

            ctx.drawImage(img, 0, 0);
            await applyRecipeToCanvas(ctx, canvas.width, canvas.height, activeRecipe);
            const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, format, quality / 100));
            canvas.width = 0;
            if (!blob || blob.type !== format) {
                toast.error("Export failed. Try a different format.");
                return;
            }
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const extension = format === "image/jpeg" ? "jpg" : format === "image/png" ? "png" : "webp";
            const originalName = image.name.replace(/\.[^.]+$/, "") || "export";
            a.download = `${originalName}_filmsim.${extension}`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            toast.success("Image exported!");
        } catch {
            toast.error("Could not export this image. Try a smaller image or another format.");
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <Dialog open={exportModalOpen} onOpenChange={setExportModalOpen}>
            <DialogTrigger asChild>
                <Button variant="default" size="sm" disabled={!image}>
                    <Download className="h-4 w-4 mr-2" /> Export
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Export Image</DialogTitle>
                    <DialogDescription>
                        {image?.isRaf ? "Source: embedded camera JPEG" : "Output size"} · {image?.width} × {image?.height} px
                    </DialogDescription>
                </DialogHeader>
                <div className="flex flex-col gap-4 py-4">
                    <div className="flex flex-col gap-2">
                        <Label>Format</Label>
                        <Select value={format} onValueChange={setFormat}>
                            <SelectTrigger aria-label="Format">
                                <SelectValue placeholder="Select format" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="image/jpeg">JPEG</SelectItem>
                                <SelectItem value="image/png">PNG</SelectItem>
                                <SelectItem value="image/webp">WebP</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {format !== "image/png" && (
                        <div className="flex flex-col gap-2">
                            <div className="flex justify-between">
                                <Label>Quality</Label>
                                <span className="text-xs text-muted-foreground">{quality}%</span>
                            </div>
                            <Slider aria-label="Quality" min={10} max={100} step={1} value={[quality]} onValueChange={v => setQuality(v[0])} />
                        </div>
                    )}

                    <p className="text-xs text-muted-foreground mt-2">
                        Grain effects may appear slightly different in exported images.
                    </p>

                </div>
                <div className="flex justify-end pt-2">
                    <Button onClick={handleExport} disabled={isExporting}>
                        {isExporting ? "Exporting..." : "Download"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
