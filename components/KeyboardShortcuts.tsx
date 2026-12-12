"use client"

import { useEffect } from "react"
import { useAppStore } from "@/lib/store"

export function KeyboardShortcuts() {
    const { setViewMode, resetActiveRecipe, setMobileSidebarOpen, setExportModalOpen, image } = useAppStore()

    useEffect(() => {
        function handleKeyDown(e: KeyboardEvent) {
            const target = e.target
            if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) return
            if (target instanceof Element && target.closest('[role="dialog"]')) return

            const mod = e.ctrlKey || e.metaKey

            // View modes
            if (!mod && e.key === "1") { e.preventDefault(); setViewMode("single") }
            if (!mod && e.key === "2") { e.preventDefault(); setViewMode("split") }
            if (!mod && e.key === "3") { e.preventDefault(); setViewMode("compare") }

            // Reset recipe
            if (mod && e.key === "0") { e.preventDefault(); resetActiveRecipe() }

            // Export modal
            if (mod && e.key === "e") { e.preventDefault(); if (image) setExportModalOpen(true) }

            // Zoom
            if (e.key === "+" || e.key === "=") { window.dispatchEvent(new CustomEvent("filmsim:zoom", { detail: "in" })) }
            if (e.key === "-") { window.dispatchEvent(new CustomEvent("filmsim:zoom", { detail: "out" })) }
            if (!mod && e.key === "0") { window.dispatchEvent(new CustomEvent("filmsim:zoom", { detail: "fit" })) }

            // Close mobile sidebar
            if (e.key === "Escape") { setMobileSidebarOpen(false) }
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [setViewMode, resetActiveRecipe, setMobileSidebarOpen, setExportModalOpen, image])

    return null
}
