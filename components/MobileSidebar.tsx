"use client"

import { useEffect, useState } from "react"
import { Menu, X } from "lucide-react"
import { Dialog } from "radix-ui"
import { Button } from "@/components/ui/button"
import { ControlSidebar } from "./ControlSidebar"

export function MobileSidebar() {
    const [open, setOpen] = useState(false)

    useEffect(() => {
        if (!open) return
        const desktop = window.matchMedia("(min-width: 48rem)")
        const handleChange = () => {
            if (desktop.matches) setOpen(false)
        }
        desktop.addEventListener("change", handleChange)
        return () => desktop.removeEventListener("change", handleChange)
    }, [open])

    return (
        <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Open controls</span>
                </Button>
            </Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 motion-safe:animate-in motion-safe:fade-in-0" />
                <Dialog.Content
                    aria-describedby={undefined}
                    className="fixed inset-y-0 right-0 z-50 flex w-[320px] max-w-[85vw] flex-col border-l bg-background shadow-xl motion-safe:animate-in motion-safe:slide-in-from-right motion-safe:duration-200"
                >
                    <div className="flex items-center justify-between border-b px-4 py-3">
                        <Dialog.Title className="text-sm font-semibold">Controls</Dialog.Title>
                        <Dialog.Close asChild>
                            <Button variant="ghost" size="icon">
                                <X className="h-4 w-4" />
                                <span className="sr-only">Close</span>
                            </Button>
                        </Dialog.Close>
                    </div>
                    <div className="min-h-0 flex-1 overflow-hidden p-4">
                        <ControlSidebar />
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    )
}
