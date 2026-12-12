import { hasOperatorDetails } from "@/lib/site"
import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import { Toaster } from "@/components/ui/sonner"
import { ControlSidebar } from "@/components/ControlSidebar"
import { ImageCanvas } from "@/components/ImageCanvas"
import { MobileSidebar } from "@/components/MobileSidebar"
import { KeyboardShortcuts } from "@/components/KeyboardShortcuts"

export default function Home() {
  return (
    <div className="flex flex-col h-dvh overflow-hidden bg-background text-foreground">
      <Header />
      <main className="flex-1 flex overflow-hidden">
        {/* Center: Image Viewer (Flex-grow) */}
        <div className="flex-1 bg-canvas overflow-hidden relative border-r">
          <ImageCanvas />
        </div>

        {/* Right Sidebar: Control Panel (Fixed Width) */}
        <div className="w-[320px] shrink-0 bg-background overflow-y-auto hidden md:block">
          <div className="p-4 flex flex-col h-full overflow-y-hidden overflow-x-clip">
            <ControlSidebar />
          </div>
        </div>
      </main>
      <Footer showImprint={hasOperatorDetails} />
      <MobileSidebar />
      <KeyboardShortcuts />
      <Toaster position="bottom-right" />
    </div>
  )
}
