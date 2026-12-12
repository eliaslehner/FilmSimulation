import type { Metadata } from "next"
import { PageNav } from "@/components/PageNav"
import { hasOperatorDetails, siteUrl } from "@/lib/site"

export const metadata: Metadata = {
  title: "Imprint",
  alternates: { canonical: siteUrl && `${siteUrl}/imprint` },
}

export default function ImprintPage() {
  const { SITE_OPERATOR, SITE_ADDRESS, SITE_EMAIL } = process.env
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PageNav />
      <main className="max-w-2xl mx-auto px-6 py-12 space-y-6">
        <h1 className="text-3xl font-bold">Imprint</h1>
        {hasOperatorDetails ? (
          <address className="not-italic space-y-2 break-words">
            <p>{SITE_OPERATOR}</p>
            <p className="whitespace-pre-line">{SITE_ADDRESS}</p>
            {SITE_EMAIL && <a className="underline" href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>}
          </address>
        ) : (
          <p>You can run filmsim on your own computer without entering a name, address or email.</p>
        )}
      </main>
    </div>
  )
}
