import type { Metadata } from "next"
import Link from "next/link"
import { PageNav } from "@/components/PageNav"
import { siteUrl } from "@/lib/site"

export const metadata: Metadata = {
  title: "Privacy",
  description: "How filmsim handles your photos, recipes and preferences.",
  alternates: { canonical: siteUrl && `${siteUrl}/privacy-policy` },
}

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PageNav />
      <main className="max-w-2xl mx-auto px-6 py-12 space-y-6 text-sm leading-relaxed">
        <h1 className="text-3xl font-bold">Privacy</h1>
        <section>
          <h2 className="text-lg font-semibold mb-2">Photos and exports</h2>
          <p>
            Your browser opens and edits photos locally. filmsim does not upload your files,
            store your photos in the recipe library or require an account. Exported images and
            recipes go to your device’s download location.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2">Saved settings</h2>
          <p>
            Your browser stores recipes, including their names, the active adjustments, the view
            mode and the theme in local storage. Clearing site data removes these settings and
            any saved recipes. Export recipes you want to keep first.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2">Site requests</h2>
          <p>
            The app includes no analytics scripts and serves fonts locally. The server delivering
            the site receives requests for pages and assets and may log your IP address,
            browser information and access time. See the{" "}
            <Link href="/imprint" className="underline">imprint</Link> for operator details.
          </p>
        </section>
      </main>
    </div>
  )
}
