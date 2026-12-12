import { createRoot } from "react-dom/client"
import Home from "@/app/page"
import About from "@/app/about/page"
import Privacy from "@/app/privacy-policy/page"
import { ThemeProvider } from "@/components/theme-provider"

const root = createRoot(document.getElementById("editor")!)

function render() {
  const page = location.hash.slice(1)
  const View = page === "/about" ? About : page === "/privacy-policy" ? Privacy : Home
  const title = View === About ? "About" : View === Privacy ? "Privacy" : ""
  document.title = title ? title + " | filmsim" : "filmsim"
  root.render(
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <View />
    </ThemeProvider>
  )
  window.scrollTo(0, 0)
}

window.addEventListener("hashchange", render)
render()
