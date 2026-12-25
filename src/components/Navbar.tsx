import { useEffect, useRef, useState } from "react"
import { ArrowUpRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const LINKS = [
  { href: "#projects", label: "Projects", id: "projects" },
  { href: "#orbit", label: "Stack", id: "orbit" },
  { href: "#skills", label: "Skills", id: "skills" },
  { href: "#experience", label: "Experience", id: "experience" },
]

export default function Navbar() {
  const [progress, setProgress] = useState(0)
  const [hidden, setHidden] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState("")
  const lastY = useRef(0)

  useEffect(() => {
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        const y = window.scrollY
        const max = document.documentElement.scrollHeight - window.innerHeight
        setProgress(max > 0 ? y / max : 0)
        if (y > 120 && y > lastY.current && !menuOpen) setHidden(true)
        else setHidden(false)
        lastY.current = y
        ticking = false
      })
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [menuOpen])

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id)
        })
      },
      { rootMargin: "-40% 0px -55% 0px" }
    )
    LINKS.forEach((l) => {
      const el = document.getElementById(l.id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [menuOpen])

  return (
    <>
      <div
        aria-hidden
        className="fixed top-0 left-0 z-[90] h-[3px] w-full origin-left bg-gradient-to-r from-cyan-400 via-violet-500 to-pink-500"
        style={{ transform: `scaleX(${progress})` }}
      />
      <header className="fixed top-4 left-1/2 z-[80] w-[calc(100%-32px)] max-w-3xl -translate-x-1/2">
        <nav
          aria-label="Primary"
          className={cn(
            "flex items-center justify-between rounded-2xl border border-white/10 bg-[#141430]/80 px-3 py-2 backdrop-blur-xl transition-all duration-500",
            hidden && "-translate-y-24 opacity-0"
          )}
        >
          <a href="#top" className="px-2 py-1 text-base font-bold">
            Saaki<span className="text-muted-foreground">.dev</span>
          </a>
          <div className="hidden items-center gap-1 md:flex">
            {LINKS.map((l) => (
              <a
                key={l.id}
                href={l.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                  active === l.id ? "text-white" : "text-muted-foreground hover:text-white"
                )}
              >
                {l.label}
              </a>
            ))}
            <Button
              asChild
              size="sm"
              className="bg-gradient-to-r from-cyan-400 to-violet-500 font-bold text-black shadow-lg shadow-violet-500/30 hover:opacity-90"
            >
              <a href="#contact">
                Get in touch <ArrowUpRight className="size-4" />
              </a>
            </Button>
          </div>
          <button
            type="button"
            className="flex h-10 w-10 flex-col items-center justify-center gap-[5px] rounded-lg md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobileMenu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span className={cn("block h-[2px] w-5 rounded-full bg-white transition-transform duration-300", menuOpen && "translate-y-[7px] rotate-45")} />
            <span className={cn("block h-[2px] w-5 rounded-full bg-white transition-opacity duration-300", menuOpen && "opacity-0")} />
            <span className={cn("block h-[2px] w-5 rounded-full bg-white transition-transform duration-300", menuOpen && "-translate-y-[7px] -rotate-45")} />
          </button>
        </nav>
      </header>

      {menuOpen && (
        <div id="mobileMenu" className="fixed inset-0 z-[70] bg-[#070714]/95 backdrop-blur-2xl md:hidden">
          <nav className="flex flex-col gap-2 px-8 pt-28" aria-label="Mobile">
            {[...LINKS, { href: "#about", label: "About", id: "about" }, { href: "#contact", label: "Contact", id: "contact" }].map((l) => (
              <a
                key={l.id}
                href={l.href}
                onClick={() => setMenuOpen(false)}
                className="py-2 text-xl font-semibold"
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </>
  )
}
