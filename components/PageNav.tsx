"use client"

import Link from "next/link"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"

export function PageNav() {
    const { resolvedTheme, setTheme } = useTheme()

    return (
        <header className="flex items-center justify-between px-6 py-3 border-b bg-background h-14 shrink-0">
            <Link href="/" className="font-bold text-xl tracking-tight hover:opacity-80 transition-opacity">
                filmsim
            </Link>
            <Button variant="ghost" size="icon" onClick={() => setTheme(resolvedTheme === "light" ? "dark" : "light")}>
                <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="sr-only">Toggle theme</span>
            </Button>
        </header>
    )
}
