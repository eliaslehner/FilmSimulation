"use client"
import Link from "next/link"
import { useAppStore } from "@/lib/store"

export function Footer({ showImprint }: { showImprint: boolean }) {
    const { activeRecipe } = useAppStore();

    return (
        <footer className="flex items-center justify-between gap-3 px-3 sm:px-6 py-2 border-t bg-muted/40 text-xs text-muted-foreground h-10 shrink-0">
            <nav className="flex gap-3 shrink-0">
                <Link href="/about" className="hover:text-foreground">About</Link>
                <Link href="/privacy-policy" className="hover:text-foreground">Privacy</Link>
                {showImprint && <Link href="/imprint" className="hover:text-foreground">Imprint</Link>}
            </nav>
            <span className="truncate">
                <span className="hidden sm:inline">Recipe · </span>
                <span className="font-medium text-foreground">{activeRecipe.name}</span>
            </span>
        </footer>
    )
}
