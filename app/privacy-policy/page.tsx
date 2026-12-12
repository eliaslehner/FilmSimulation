import type { Metadata } from "next"
import { PageNav } from "@/components/PageNav"

export const metadata: Metadata = {
  title: "Privacy",
  description: "Where filmsim keeps your photos, recipes and preferences.",
}

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PageNav />
      <main className="max-w-2xl mx-auto px-6 py-12 space-y-6 text-sm leading-relaxed">
        <h1 className="text-3xl font-bold">Privacy</h1>
        <section>
          <h2 className="text-lg font-semibold mb-2">Your photos</h2>
          <p>
            Your browser opens and edits each photo on your device. filmsim does not upload the
            file or add it to a photo library. Reloading or closing the page clears the open photo.
            Use <strong>Export</strong> to download a copy before you leave.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2">What your browser remembers</h2>
          <p>
            Your browser keeps recipe names and settings, the last adjustments, view mode and
            theme in local storage. Use the same browser profile and address to find them again.
            If you open the portable HTML file directly, storage depends on the browser and
            file path. Export your recipes before moving or replacing the file.
          </p>
          <p className="mt-2">
            Before clearing site data, select each recipe you want to keep and choose{" "}
            <strong>Create → Export Recipe</strong>. The JSON file includes the recipe name
            and adjustments without the photo. Clearing site data removes saved settings
            and recipes from this browser. Downloaded files remain on your computer.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2">Local connection</h2>
          <p>
            The browser loads the editor and its fonts from the portable file or a server
            on your own computer. The editor requires no account and includes no analytics scripts.
          </p>
        </section>
      </main>
    </div>
  )
}
