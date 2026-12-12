"use client"
import { Menu, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { useAppStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { ExportModal } from "@/components/ExportModal"

export function Header() {
    const { resolvedTheme, setTheme } = useTheme()
    const { setMobileSidebarOpen } = useAppStore()

    return (
        <header className="flex items-center justify-between px-6 py-3 border-b bg-background h-14 shrink-0">
            <h1 className="font-bold text-xl tracking-tight">filmsim</h1>
            <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={() => setMobileSidebarOpen(true)} className="md:hidden">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Open controls</span>
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setTheme(resolvedTheme === "light" ? "dark" : "light")}>
                    <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                    <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                    <span className="sr-only">Toggle theme</span>
                </Button>
                <ExportModal />
            </div>
        </header>
    )
}
