import type { Metadata } from "next"
import { PageNav } from "@/components/PageNav"

import { siteUrl } from "@/lib/site"

export const metadata: Metadata = {
  title: "About",
  description:
    "filmsim is a free, browser-based film recipe simulator. Apply classic film stock emulations to your photos without uploads or accounts. Built with privacy in mind.",
  alternates: {
    canonical: siteUrl && `${siteUrl}/about`,
  },
  openGraph: {
    title: "About | filmsim",
    description:
      "A free, browser-based film recipe simulator. Apply classic film stock emulations to your photos without uploads or accounts.",
    url: siteUrl && `${siteUrl}/about`,
  },
}

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PageNav />
      <div className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-2">About filmsim</h1>
        <p className="text-sm text-muted-foreground mb-8">
          A free, browser-based film recipe simulator.
        </p>

        <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">
          <section>
            <h2 className="text-lg font-semibold text-foreground mb-2">What is filmsim?</h2>
            <p>
              filmsim lets you apply classic film stock emulations to your photos directly in
              the browser. There are no uploads, no accounts, and no server-side processing.
              Your images are processed entirely on your device and never leave it.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-2">How it works</h2>
            <p>
              Open a JPEG, PNG, WebP or the embedded JPEG in a Fujifilm RAF. Choose a preset inspired by
              iconic film stocks like Kodak Portra 400, Kodak Gold 200, Fujifilm Velvia, Classic
              Chrome, and more. Adjust contrast, saturation, brightness, grain, split toning
              and the tone curve. In Compare mode, pick another recipe in place of the original.
            </p>
            <p className="mt-2">
              A RAF preview already includes the camera’s settings. The editor works on that JPEG
              at its embedded resolution. It does not develop the sensor data or reproduce
              Fujifilm’s proprietary processing.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-2">Built-in presets</h2>
            <p>filmsim ships with a neutral default and eight creative presets.</p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li><span className="text-foreground font-medium">Classic Chrome</span> — Muted tones with warm highlights and cool shadows</li>
              <li><span className="text-foreground font-medium">Classic Negative</span> — High contrast with inverted color cast</li>
              <li><span className="text-foreground font-medium">Portra 400</span> — Soft, pastel tones with lifted shadows</li>
              <li><span className="text-foreground font-medium">Kodak Gold 200</span> — Warm, saturated consumer film look</li>
              <li><span className="text-foreground font-medium">Velvia 100</span> — Vivid colors with deep contrast</li>
              <li><span className="text-foreground font-medium">Acros</span> — High-contrast black and white with grain</li>
              <li><span className="text-foreground font-medium">Cinematic</span> — Teal-and-orange split toning</li>
              <li><span className="text-foreground font-medium">Faded Film</span> — Low contrast with heavy grain and lifted blacks</li>
            </ul>
            <p className="mt-2">
              Every preset can be used as a starting point. Adjust any parameter, then save
              it as your own custom recipe. Recipes can be exported as JSON files and shared
              with others.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-2">Features</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>Real-time preview with GPU-accelerated SVG filters</li>
              <li>Three view modes: single, before/after split, and side-by-side compare</li>
              <li>Zoom (0.5x to 5x) and pan controls</li>
              <li>Export to JPEG, PNG, or WebP with adjustable quality</li>
              <li>Save, import, and export recipes as JSON</li>
              <li>Keyboard shortcuts for fast editing</li>
              <li>Light and dark theme</li>
              <li>Fully responsive with dedicated mobile interface</li>
              <li>All settings saved locally between sessions</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-2">Privacy</h2>
            <p>
              Your browser stores recipes, view settings and theme locally. It does not save
              your photos in the recipe library. You can export your edited image separately.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-2">Tech stack</h2>
            <p>
              filmsim is built with Next.js, React, Tailwind CSS, and Zustand. The UI
              components are based on shadcn/ui. Image processing uses a combination of SVG
              filter primitives for real-time preview and canvas pixel manipulation for
              full-quality export.
            </p>
          </section>

        </div>
      </div>
    </div>
  )
}
