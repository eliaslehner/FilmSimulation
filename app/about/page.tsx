import type { Metadata } from "next"
import { PageNav } from "@/components/PageNav"
import { siteUrl } from "@/lib/site"

export const metadata: Metadata = {
  title: "About",
  description: "How to compare film looks, reuse a recipe and export a photo in filmsim.",
  alternates: { canonical: siteUrl && `${siteUrl}/about` },
}

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PageNav />
      <main className="max-w-2xl mx-auto px-6 py-12 space-y-6 text-sm leading-relaxed">
        <h1 className="text-3xl font-bold">About filmsim</h1>
        <p>
          filmsim is a local photo editor for quick edits in your browser. Open one photo at a
          time, try a few film looks and download a copy. Your original file stays untouched.
        </p>

        <section>
          <h2 className="text-lg font-semibold mb-2">Try two looks on one photo</h2>
          <ol className="list-decimal pl-5 space-y-2">
            <li>Drop a JPEG, PNG, WebP or Fujifilm RAF onto the editor, or choose <strong>Browse Files</strong>.</li>
            <li>Open <strong>Library</strong> and choose <strong>Classic Chrome</strong> for muted colours.</li>
            <li>
              Select <strong>Compare</strong>. Change <strong>Original</strong> to <strong>Acros</strong> to
              see the same photo in black and white. To make Acros your active edit, select it in the library.
            </li>
            <li>
              Use <strong>Create</strong> to adjust brightness, contrast, saturation, grain, split toning
              and the tone curve. Choose <strong>Split</strong> and drag the divider to check the original.
            </li>
          </ol>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">Download the edited photo</h2>
          <p>
            <strong>Export</strong> saves the version labelled <strong>Edited</strong>. Pick JPEG, PNG
            or WebP, then click <strong>Download</strong>. Zoom and pan only change your view.
            The download includes the whole photo. Fine grain may look different at full size.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">Reuse your adjustments</h2>
          <p>
            Drop another photo onto the editor to apply the same settings. To keep them for later,
            enter a recipe name under <strong>Create</strong> and click <strong>Save</strong>.
            Use <strong>Export Recipe</strong> to download those settings as JSON.
            You can load the file in another browser with <strong>Library → Import</strong>.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">Working with Fujifilm RAF files</h2>
          <p>
            filmsim reads the camera’s embedded JPEG, which already includes its colour and tone
            settings. The dimensions above the photo show the available export size. For a larger
            image, open a full-size JPEG from the camera or a RAW converter. The presets approximate
            film looks and do not process raw sensor data.
          </p>
        </section>
      </main>
    </div>
  )
}
