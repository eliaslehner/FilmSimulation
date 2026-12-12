"use client"
import * as React from "react"
import { useAppStore } from "@/lib/store"
import { ControlSidebar } from "./ControlSidebar"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"

export function MobileSidebar() {
    const { mobileSidebarOpen, setMobileSidebarOpen } = useAppStore()
    const closeRef = React.useRef<HTMLButtonElement>(null);

    React.useEffect(() => {
        if (!mobileSidebarOpen) return;
        const timer = setTimeout(() => closeRef.current?.focus(), 200);
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setMobileSidebarOpen(false);
        };
        document.addEventListener('keydown', onKeyDown);
        return () => {
            clearTimeout(timer);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [mobileSidebarOpen, setMobileSidebarOpen]);

    if (!mobileSidebarOpen) return null

    return (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Controls panel">
            <div
                className="absolute inset-0 bg-black/50 animate-in fade-in duration-200"
                onClick={() => setMobileSidebarOpen(false)}
            />
            <div className="absolute right-0 top-0 bottom-0 w-[320px] max-w-[85vw] bg-background border-l shadow-xl flex flex-col animate-in slide-in-from-right duration-200">
                <div className="flex items-center justify-between px-4 py-3 border-b shrink-0">
                    <span className="font-semibold">Controls</span>
                    <Button ref={closeRef} variant="ghost" size="icon" onClick={() => setMobileSidebarOpen(false)}>
                        <X className="h-4 w-4" />
                        <span className="sr-only">Close</span>
                    </Button>
                </div>
                <div className="flex-1 overflow-hidden">
                    <div className="p-4 flex flex-col h-full overflow-hidden">
                        <ControlSidebar />
                    </div>
                </div>
            </div>
        </div>
    )
}
