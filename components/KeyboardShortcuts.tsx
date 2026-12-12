"use client"

import { useEffect } from "react"
import { useAppStore } from "@/lib/store"

export function KeyboardShortcuts() {
    const { setViewMode, setExportModalOpen, image } = useAppStore()

    useEffect(() => {
        function handleKeyDown(e: KeyboardEvent) {
            if (e.defaultPrevented || e.isComposing || e.altKey) return
            if (e.target instanceof Element && e.target.closest(
                'input, textarea, select, [contenteditable="true"], [role="dialog"]'
            )) return

            // Leave browser zoom shortcuts, especially Ctrl/Cmd+0, untouched.
            if (e.ctrlKey || e.metaKey) {
                if (e.key === "e" && image) {
                    e.preventDefault()
                    setExportModalOpen(true)
                }
                return
            }

            if (e.key === "1") setViewMode("single")
            if (e.key === "2") setViewMode("split")
            if (e.key === "3") setViewMode("compare")
            if (e.key === "+" || e.key === "=") window.dispatchEvent(new CustomEvent("filmsim:zoom", { detail: "in" }))
            if (e.key === "-") window.dispatchEvent(new CustomEvent("filmsim:zoom", { detail: "out" }))
            if (e.key === "0") window.dispatchEvent(new CustomEvent("filmsim:zoom", { detail: "fit" }))
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [setViewMode, setExportModalOpen, image])

    return null
}
