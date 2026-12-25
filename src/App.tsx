import { Suspense, lazy, useEffect, useRef, useState } from "react"
import {
  ArrowDown,
  ArrowUpRight,
  Code2,
  Cpu,
  Mail,
  Zap,
} from "lucide-react"
import { GithubIcon, LinkedinIcon } from "@/components/BrandIcons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Counter, Reveal, Tilt, useReducedMotion } from "@/components/Reveal"
import Navbar from "@/components/Navbar"
import Projects from "@/components/Projects"
import OrbitStack from "@/components/OrbitStack"

const Scene3D = lazy(() => import("@/components/Scene3D"))

/* ---------------- Neural network background canvas ---------------- */
function NeuralCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const canvas = ref.current
    if (!canvas || !canvas.parentElement) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let W = 0
    let H = 0
    let nodes: { x: number; y: number; vx: number; vy: number; r: number }[] = []
    let mx = -9999
    let my = -9999
    let running = true
    let raf = 0

    const size = () => {
      const rect = canvas.parentElement!.getBoundingClientRect()
      W = canvas.width = rect.width
      H = canvas.height = rect.height
      const count = Math.min(85, Math.floor((W * H) / 22000))
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.8 + 0.8,
      }))
    }

    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const d = Math.hypot(dx, dy)
          if (d < 130) {
            ctx.strokeStyle = `rgba(155,140,255,${0.3 * (1 - d / 130)})`
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
        const dm = Math.hypot(a.x - mx, a.y - my)
        if (dm < 170) {
          ctx.strokeStyle = `rgba(0,229,255,${0.6 * (1 - dm / 170)})`
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(mx, my)
          ctx.stroke()
        }
      }
      ctx.fillStyle = "rgba(165,243,252,.95)"
      nodes.forEach((n) => {
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2)
        ctx.fill()
      })
    }

    const step = () => {
      if (!running) return
      nodes.forEach((n) => {
        n.x += n.vx
        n.y += n.vy
        if (n.x < 0 || n.x > W) n.vx *= -1
        if (n.y < 0 || n.y > H) n.vy *= -1
      })
      draw()
      raf = requestAnimationFrame(step)
    }

    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      mx = e.clientX - rect.left
      my = e.clientY - rect.top
    }
    const onResize = () => {
      size()
      if (reduced) draw()
    }

    size()
    if (reduced) {
      draw()
    } else {
      raf = requestAnimationFrame(step)
      window.addEventListener("pointermove", onPointer, { passive: true })
      const io = new IntersectionObserver(
        (entries) => entries.forEach((e) => (running = e.isIntersecting)),
        { threshold: 0 }
      )
      io.observe(canvas)
      return () => {
        cancelAnimationFrame(raf)
        window.removeEventListener("pointermove", onPointer)
        io.disconnect()
      }
    }
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [reduced])

  return <canvas ref={ref} className="absolute inset-0 h-full w-full opacity-85" aria-hidden />
}

/* ---------------- Role typer ---------------- */
const ROLES = ["AI/ML Engineer", "Edge Inference Specialist", "Deep Learning Builder", "Systems Engineer"]

function RoleTyper() {
  const [text, setText] = useState(ROLES[0])
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced) return
    let roleIdx = 0
    let charIdx = ROLES[0].length
    let deleting = true
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      const current = ROLES[roleIdx]
      if (deleting) {
        charIdx--
        setText(current.slice(0, charIdx))
        if (charIdx === 0) {
          deleting = false
          roleIdx = (roleIdx + 1) % ROLES.length
          timer = setTimeout(tick, 350)
          return
        }
        timer = setTimeout(tick, 38)
      } else {
        charIdx++
        setText(current.slice(0, charIdx))
        if (charIdx === current.length) {
          deleting = true
          timer = setTimeout(tick, 1800)
          return
        }
        timer = setTimeout(tick, 65)
      }
    }
    timer = setTimeout(tick, 1400)
    return () => clearTimeout(timer)
  }, [reduced])

  return (
    <p className="mt-4 min-h-7 text-xl leading-7 font-semibold" aria-label={`Roles: ${ROLES.join(", ")}`}>
      <span aria-hidden>{text}</span>
      <span className="caret ml-1 inline-block h-5 w-[2px] bg-cyan-400 align-[-3px]" aria-hidden />
    </p>
  )
}

/* ---------------- Live IST clock ---------------- */
function IstClock() {
  const [time, setTime] = useState("--:--:--")
  useEffect(() => {
    const tick = () =>
      setTime(
        new Date().toLocaleTimeString("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      )
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  return <span>{time} IST</span>
}

/* ---------------- Tagline word reveal ---------------- */
const TAGLINE = "Models that ship. Systems that run fast. Predictions that explain themselves."

function Tagline() {
  const ref = useRef<HTMLParagraphElement>(null)
  const [lit, setLit] = useState(0)
  const reduced = useReducedMotion()
  const words = TAGLINE.split(" ")

  useEffect(() => {
    if (reduced) {
      setLit(words.length)
      return
    }
    const el = ref.current
    if (!el) return
    let interval: ReturnType<typeof setInterval>
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          io.disconnect()
          interval = setInterval(() => {
            setLit((n) => {
              if (n >= words.length) {
                clearInterval(interval)
                return n
              }
              return n + 1
            })
          }, 95)
        }
      },
      { rootMargin: "-45% 0px -45% 0px" }
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearInterval(interval)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced])

  return (
    <section className="relative py-20 sm:py-24" aria-label="Tagline">
      <span className="float-chip tc1" data-depth="1.4" aria-hidden><span className="float-inner" style={{ animationDelay: ".2s" }}>uncertainty aware</span></span>
      <span className="float-chip tc2" data-depth="1" aria-hidden><span className="float-inner" style={{ animationDelay: ".9s" }}>explainable AI</span></span>
      <span className="float-chip tc3" data-depth="1.8" aria-hidden><span className="float-inner" style={{ animationDelay: "1.4s" }}>real time</span></span>
      <span className="float-chip tc4" data-depth="1.2" aria-hidden><span className="float-inner" style={{ animationDelay: ".5s" }}>on device</span></span>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <p ref={ref} className="max-w-[900px] text-4xl leading-[40px] font-bold tracking-tight text-balance sm:text-6xl sm:leading-none">
          {words.map((w, i) => (
            <span key={i} className={lit > i ? "word lit" : "word"}>{w}{i < words.length - 1 ? " " : ""}</span>
          ))}
        </p>
      </div>
      <style>{`.tc1,.tc2,.tc3,.tc4{display:none}@media(min-width:900px){.tc1{display:block;top:6%;left:3%}.tc2{display:block;top:10%;right:3%}.tc3{display:block;bottom:8%;left:6%}.tc4{display:block;bottom:16%;right:6%}}`}</style>
    </section>
  )
}

/* ---------------- Mobile CTA bar ---------------- */
function MobileCta() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 500)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])
  return (
    <div id="mobileCta" className={`fixed right-3 bottom-3 left-3 z-[75] flex gap-2.5 md:hidden ${show ? "show" : ""}`}>
      <Button asChild className="flex-1 bg-gradient-to-r from-cyan-400 to-violet-500 font-bold text-black shadow-xl">
        <a href="mailto:{{email}}"><Mail className="size-4" /> Email me</a>
      </Button>
      <Button asChild variant="outline" className="flex-1 bg-[#141430]/90 font-semibold backdrop-blur">
        <a href="#projects"><ArrowDown className="size-4" /> Projects</a>
      </Button>
    </div>
  )
}

/* ---------------- Skills data ---------------- */
const SKILLS = [
  {
    title: "AI / ML and Deep Learning",
    icon: Cpu,
    color: "#00e5ff",
    bars: [
      { name: "PyTorch", level: "Core", w: "95%" },
      { name: "Time Series Forecasting", level: "Core", w: "92%" },
      { name: "Computer Vision", level: "Advanced", w: "88%" },
    ],
    chips: ["TensorFlow", "SHAP (XAI)", "BERT", "Predictive Modeling", "Deep Learning"],
  },
  {
    title: "Inference and Acceleration",
    icon: Zap,
    color: "#a855f7",
    bars: [
      { name: "ONNX Runtime", level: "Core", w: "92%" },
      { name: "TensorRT", level: "Core", w: "90%" },
      { name: "Vulkan / Metal", level: "Advanced", w: "85%" },
    ],
    chips: ["NCNN / MNN", "Model Quantization", "llama.cpp", "Ollama", "Local LLM Inference"],
  },
  {
    title: "Languages",
    icon: Code2,
    color: "#ff4d9d",
    bars: [
      { name: "Python", level: "3+ yrs · Core", w: "95%" },
      { name: "C++", level: "Advanced", w: "90%" },
      { name: "Kotlin", level: "Advanced", w: "88%" },
    ],
    chips: ["Java 17", "TypeScript", "SQL / NoSQL"],
  },
  {
    title: "Systems, App Dev, and DevOps",
    icon: ArrowUpRight,
    color: "#2ee6a8",
    bars: [
      { name: "Android SDK / NDK", level: "Advanced", w: "90%" },
      { name: "CI/CD · GitHub Actions", level: "Advanced", w: "88%" },
      { name: "PySide6 / Qt QML", level: "Advanced", w: "85%" },
    ],
    chips: ["Jetpack Compose", "React 19", "Vite", "Tailwind CSS", "FFmpeg", "Docker", "Linux", "Power BI"],
  },
]

/* ---------------- Timeline with scroll progress ---------------- */
function Timeline() {
  const lineRef = useRef<HTMLSpanElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        const wrap = wrapRef.current
        const line = lineRef.current
        if (wrap && line) {
          const rect = wrap.getBoundingClientRect()
          const p = (window.innerHeight * 0.65 - rect.top) / rect.height
          line.style.transform = `scaleY(${Math.max(0, Math.min(1, p))})`
        }
        ticking = false
      })
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const entries = [
    {
      title: "Data & ML Intern",
      date: "{{start}} to {{end}}",
      placeholder: true,
      sub: "Vivarttana Technologies",
      points: [
        "Built Python data preprocessing pipelines, EDA, and feature engineering workflows on Walmart retail sales datasets",
        "Developed machine learning sales forecasting models and interactive Power BI dashboards for reporting",
      ],
    },
    {
      title: "M.Tech",
      date: "{{graduation-year}}",
      placeholder: true,
      sub: "{{university-name}}, India",
      points: [
        "Thesis: Aero-Predict. Bayesian LSTM with Monte Carlo Dropout and SHAP explainability for aircraft turbofan Remaining Useful Life prediction",
        "Trained on the 17.5 GB NASA N-CMAPSS dataset to RMSE 9.34 cycles, MAE 6.36 cycles, R² 0.8351",
      ],
    },
  ]

  return (
    <div ref={wrapRef} className="relative max-w-[760px]">
      <span className="absolute top-2 bottom-2 left-[11px] w-[2px] rounded bg-gradient-to-b from-cyan-400 via-violet-500 to-pink-500 opacity-40" aria-hidden />
      <span ref={lineRef} className="tl-progress absolute top-2 bottom-2 left-[11px] w-[2px] rounded bg-gradient-to-b from-cyan-400 via-violet-500 to-pink-500 shadow-[0_0_10px_rgba(0,229,255,.5)]" aria-hidden />
      {entries.map((e, i) => (
        <Reveal key={e.title} delay={i * 100} className="relative pb-10 pl-12 last:pb-0">
          <span className="absolute top-1.5 left-1 z-[2] size-4 rounded-full border-[3px] border-cyan-400 bg-[#141430]" aria-hidden />
          <Card className="gap-0 border-border bg-card p-6 transition-colors hover:border-[#45458a] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg leading-7 font-semibold">{e.title}</h3>
              <Badge variant="outline" className="rounded-full border-border bg-secondary text-xs text-muted-foreground">
                <span className="border-b border-dashed border-[#6b6b9e]">{e.date}</span>
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {e.placeholder ? <span className="border-b border-dashed border-[#6b6b9e]">{e.sub}</span> : e.sub}
            </p>
            <ul className="mt-4 space-y-2 text-sm font-medium text-muted-foreground">
              {e.points.map((pt) => (
                <li key={pt} className="flex gap-2">
                  <ArrowUpRight className="mt-0.5 size-3.5 shrink-0 text-cyan-300" aria-hidden />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </Card>
        </Reveal>
      ))}
      {/* TODO: add your undergraduate degree as a timeline entry above the internship. */}
      <Reveal delay={200} className="relative pl-12">
        <span className="status-dot absolute top-1.5 left-1 z-[2] size-4 rounded-full border-[3px] border-pink-400 bg-[#141430]" aria-hidden />
        <Card className="gap-0 border-border bg-card p-6 transition-colors hover:border-[#45458a]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg leading-7 font-semibold">Next chapter</h3>
            <Badge variant="outline" className="rounded-full border-pink-400/40 bg-pink-400/10 text-xs font-bold text-pink-300">Open to opportunities</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">AI/ML Engineer · Applied ML Engineer · Edge/Systems ML Engineer, remote friendly</p>
          <ul className="mt-4 space-y-2 text-sm font-medium text-muted-foreground">
            <li className="flex gap-2">
              <ArrowUpRight className="mt-0.5 size-3.5 shrink-0 text-pink-300" aria-hidden />
              <span>Deep learning, prognostics, and on device inference shipped as production systems</span>
            </li>
          </ul>
        </Card>
      </Reveal>
    </div>
  )
}

/* ---------------- App ---------------- */
const MARQUEE = ["PyTorch", "TensorRT", "ONNX Runtime", "Vulkan", "Metal", "NCNN / MNN", "C++", "Kotlin", "llama.cpp", "FFmpeg", "GitHub Actions", "SHAP"]
const HERO_CHIPS = [
  { label: "TensorRT", cls: "fc1", delay: "0s" },
  { label: "ONNX Runtime", cls: "fc2", delay: ".7s" },
  { label: "Vulkan", cls: "fc3", delay: "1.3s" },
  { label: "PyTorch", cls: "fc4", delay: ".4s" },
  { label: "C++", cls: "fc5", delay: "1.8s" },
  { label: "Kotlin", cls: "fc6", delay: "1s" },
]

export default function App() {
  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-secondary focus:px-3 focus:py-2">
        Skip to content
      </a>
      <Navbar />

      <main id="main">
        {/* ============ HERO ============ */}
        <section id="top" className="relative overflow-hidden pt-[140px] pb-20 sm:pt-[168px] sm:pb-24" style={{ perspective: "900px" }}>
          <NeuralCanvas />
          <div className="hero-floor" aria-hidden />
          <div className="pointer-events-none absolute -top-28 -left-20 size-[420px] rounded-full bg-cyan-400/25 blur-[90px]" aria-hidden />
          <div className="pointer-events-none absolute top-[10%] -right-40 size-[480px] rounded-full bg-violet-500/25 blur-[90px]" aria-hidden />

          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.12fr_.88fr]">
            <div className="min-w-0">
              <Reveal>
                <Badge variant="outline" className="gap-2 rounded-full border-white/15 bg-[#141430]/70 px-3 py-1 text-muted-foreground backdrop-blur">
                  <span className="status-dot size-2 rounded-full bg-green-400" aria-hidden />
                  Open to remote · AI/ML, Applied ML, Edge/Systems ML roles
                </Badge>
              </Reveal>

              <Reveal delay={80}>
                <h1 className="hero-name mt-6 max-w-[680px] text-4xl leading-10 font-extrabold tracking-tight text-balance sm:text-6xl sm:leading-none">
                  Saaketh<br />S Hegde
                </h1>
              </Reveal>

              <Reveal delay={160}>
                <RoleTyper />
              </Reveal>

              <Reveal delay={220}>
                <p className="mt-4 max-w-[680px] text-muted-foreground">
                  Building production machine learning systems, from deep learning architectures
                  and uncertainty aware prognostics to low latency, on device inference.
                </p>
              </Reveal>

              <Reveal delay={300}>
                <div className="mt-10 flex flex-wrap items-center gap-3">
                  <Button asChild size="lg" className="bg-gradient-to-r from-cyan-400 to-violet-500 font-bold text-black shadow-[0_8px_36px_rgba(99,102,241,.5)] transition-transform hover:-translate-y-0.5 active:translate-y-px">
                    <a href="#projects">View projects <ArrowDown className="size-4" /></a>
                  </Button>
                  {/* TODO: replace {{email}} with your real email address */}
                  <Button asChild size="lg" variant="outline" className="bg-[#141430]/60 font-semibold backdrop-blur transition-transform hover:-translate-y-0.5 active:translate-y-px">
                    <a href="mailto:{{email}}"><Mail className="size-4" /> Email me</a>
                  </Button>
                </div>
                <p className="mt-5 flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground">
                  <span className="status-dot size-2 rounded-full bg-green-400" aria-hidden />
                  Bengaluru, India · <IstClock /> · replies worldwide
                </p>
              </Reveal>

              <Reveal delay={380}>
                <div className="mt-14 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-2xl border border-white/10 bg-[#141430]/70 p-4 backdrop-blur transition-colors hover:border-white/25">
                    <p className="text-lg leading-7 font-semibold">M.Tech</p>
                    <p className="mt-1 text-xs text-muted-foreground">Thesis in predictive prognostics</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#141430]/70 p-4 backdrop-blur transition-colors hover:border-white/25">
                    <p className="text-lg leading-7 font-semibold"><Counter value={5} /> runtimes</p>
                    <p className="mt-1 text-xs text-muted-foreground">TensorRT · ONNX · Vulkan · Metal · NCNN</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#141430]/70 p-4 backdrop-blur transition-colors hover:border-white/25">
                    <p className="text-lg leading-7 font-semibold"><Counter value={17.5} decimals={1} /> GB</p>
                    <p className="mt-1 text-xs text-muted-foreground">NASA turbofan dataset trained on</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#141430]/70 p-4 backdrop-blur transition-colors hover:border-white/25">
                    <p className="text-lg leading-7 font-semibold"><Counter value={316} /> tests</p>
                    <p className="mt-1 text-xs text-muted-foreground">Passing across shipped Android apps</p>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* 3D scene column */}
            <Reveal delay={200} className="relative">
              <Tilt className="relative h-[380px] sm:h-[460px]">
                <div className="pointer-events-none absolute inset-0">
                  <Suspense fallback={null}>
                    <Scene3D />
                  </Suspense>
                </div>
                {HERO_CHIPS.map((c) => (
                  <span key={c.label} className={`float-chip ${c.cls}`} aria-hidden>
                    <span className="float-inner" style={{ animationDelay: c.delay }}>{c.label}</span>
                  </span>
                ))}
              </Tilt>
            </Reveal>
          </div>
        </section>

        {/* ============ MARQUEE ============ */}
        <div className="marquee overflow-hidden border-y border-border py-4 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]" aria-hidden>
          <div className="marquee-track flex w-max gap-12">
            {[...MARQUEE, ...MARQUEE].map((item, i) => (
              <span key={i} className="flex items-center gap-12 text-base font-bold whitespace-nowrap text-muted-foreground">
                {item}
                <i className="size-1.5 rounded-[2px] bg-gradient-to-br from-cyan-400 to-violet-500" />
              </span>
            ))}
          </div>
        </div>

        {/* ============ ABOUT ============ */}
        <section id="about" className="py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal className="grid gap-8 md:grid-cols-[200px_1fr] md:gap-16">
              <h2 className="text-4xl font-bold tracking-tight text-muted-foreground sm:text-5xl">About</h2>
              <div className="max-w-[680px]">
                {/* TODO: swap in your profile photo (public/photo.jpg), then uncomment:
                <img src="{{photo}}" alt="Portrait of Saaketh S Hegde" width={96} height={96} className="mb-6 rounded-2xl object-cover" />
                */}
                <p>
                  I'm an M.Tech graduate and AI/ML Engineer focused on taking models from research
                  to real world, resource constrained systems. My work spans deep learning, time
                  series forecasting, computer vision, and native cross platform inference across
                  TensorRT, ONNX Runtime, Vulkan, and Metal.
                </p>
                <p className="mt-5 text-muted-foreground">
                  Beyond modeling, I build native desktop and mobile systems software, combining
                  Python, C++, Kotlin, and automated CI/CD pipelines to ship fast, reliable tools.
                  Based in Shimoga / Bengaluru, Karnataka, India, open to remote.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <Badge variant="outline" className="border-border bg-secondary text-muted-foreground">Shimoga / Bengaluru, India</Badge>
                  <Badge variant="outline" className="border-border bg-secondary text-muted-foreground">Open to remote</Badge>
                  <Badge variant="outline" className="border-border bg-secondary text-muted-foreground">Deep learning · Edge inference · Systems</Badge>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <Tagline />

        {/* ============ SERVICES ============ */}
        <section id="services" className="py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal className="mb-12">
              <span className="eyebrow">What I do</span>
              <h2 className="text-4xl leading-[40px] font-bold tracking-tight text-balance sm:text-5xl sm:leading-[48px]">From notebook to production</h2>
              <p className="mt-3 text-muted-foreground">Three ways I help teams ship machine learning that survives the real world.</p>
            </Reveal>
            <div className="grid gap-5 sm:grid-cols-3">
              {[
                {
                  icon: Cpu,
                  color: "#00e5ff",
                  title: "Production ML Systems",
                  desc: "Models that survive contact with real data: uncertainty quantification, explainability, and rigorous evaluation baked in from the first notebook.",
                  chips: ["PyTorch", "Bayesian LSTM", "SHAP", "Forecasting"],
                  foot: "Thesis result: RMSE 9.34 cycles on NASA data",
                },
                {
                  icon: Zap,
                  color: "#a855f7",
                  title: "Edge & On-Device Inference",
                  desc: "Low latency inference on constrained hardware, with quantization pipelines that carry one model across desktop and mobile GPUs.",
                  chips: ["TensorRT", "ONNX Runtime", "Vulkan", "Metal", "NCNN"],
                  foot: "Windows · macOS · Linux · Android · iOS",
                },
                {
                  icon: Code2,
                  color: "#2ee6a8",
                  title: "Native Systems & Tooling",
                  desc: "Fast, reliable desktop and mobile tools with automated signed releases, checksums, and installers through CI/CD.",
                  chips: ["Kotlin", "C++", "Jetpack Compose", "GitHub Actions"],
                  foot: "2 open source Android apps shipped",
                },
              ].map((s, i) => (
                <Reveal key={s.title} delay={i * 100} className="h-full">
                  <Tilt className="h-full">
                    <Card className="relative h-full gap-0 overflow-hidden border-border bg-card p-6 sm:p-7" style={{ transformStyle: "preserve-3d" }}>
                      <div className="absolute inset-x-0 top-0 h-[3px]" style={{ background: `linear-gradient(90deg, ${s.color}, transparent)` }} aria-hidden />
                      <div className="pop3d-icon mb-4 flex size-11 items-center justify-center rounded-xl" style={{ background: `${s.color}26`, color: s.color }}>
                        <s.icon className="size-[22px]" aria-hidden />
                      </div>
                      <h3 className="text-lg leading-7 font-semibold">{s.title}</h3>
                      <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
                      <div className="mt-5 flex flex-wrap gap-2">
                        {s.chips.map((c) => (
                          <Badge key={c} variant="outline" className="border-border bg-secondary text-muted-foreground">{c}</Badge>
                        ))}
                      </div>
                      <p className="mt-5 border-t border-border pt-4 text-xs font-semibold text-muted-foreground">{s.foot}</p>
                    </Card>
                  </Tilt>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <Projects />

        <OrbitStack />

        {/* ============ SKILLS ============ */}
        <section id="skills" className="py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal className="mb-12">
              <span className="eyebrow">Capabilities</span>
              <h2 className="text-4xl leading-[40px] font-bold tracking-tight text-balance sm:text-5xl sm:leading-[48px]">Skills</h2>
              <p className="mt-3 text-muted-foreground">From model training to shipped binaries.</p>
            </Reveal>
            <div className="grid gap-5 md:grid-cols-2">
              {SKILLS.map((cat, i) => (
                <Reveal key={cat.title} delay={i % 2 === 1 ? 100 : 0} className="h-full">
                  <Card className="h-full gap-0 border-border bg-card p-6">
                    <h3 className="flex items-center gap-2 font-semibold">
                      <cat.icon className="size-[18px]" style={{ color: cat.color }} aria-hidden />
                      {cat.title}
                    </h3>
                    {cat.bars.map((b) => (
                      <div key={b.name} className="mt-4">
                        <div className="flex justify-between text-sm font-semibold">
                          <span>{b.name}</span>
                          <span className="font-medium text-muted-foreground">{b.level}</span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#2e2e5e]">
                          <span className="bar-fill block h-full rounded-full" style={{ "--w": b.w } as React.CSSProperties} />
                        </div>
                      </div>
                    ))}
                    <div className="mt-5 flex flex-wrap gap-2">
                      {cat.chips.map((c) => (
                        <Badge key={c} variant="outline" className="border-border bg-secondary font-medium text-muted-foreground transition-all hover:-translate-y-px hover:text-foreground">{c}</Badge>
                      ))}
                    </div>
                  </Card>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ============ EXPERIENCE & EDUCATION ============ */}
        <section id="experience" className="py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal className="mb-12">
              <span className="eyebrow">Journey</span>
              <h2 className="text-4xl leading-[40px] font-bold tracking-tight text-balance sm:text-5xl sm:leading-[48px]">Experience and education</h2>
            </Reveal>
            <Timeline />
          </div>
        </section>

        {/* ============ CONTACT ============ */}
        <section id="contact" className="py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal>
              <div className="rounded-3xl bg-gradient-to-br from-cyan-400 via-violet-500 to-pink-500 p-px shadow-[0_0_80px_rgba(99,102,241,.3)]">
                <div className="rounded-[calc(1.5rem-1px)] bg-[#101026] px-8 py-12 text-center sm:px-14 sm:py-14">
                  <span className="eyebrow justify-center">Contact</span>
                  <h2 className="text-4xl leading-[40px] font-bold tracking-tight text-balance sm:text-5xl sm:leading-[48px]">
                    Let's build <span className="grad-text">something</span>
                  </h2>
                  <p className="mx-auto mt-4 max-w-[680px] text-muted-foreground">
                    Hiring for an AI/ML role or need a model taken from notebook to production?
                    I'm open to remote work across time zones.
                  </p>
                  <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    {/* TODO: replace {{email}} with your real email address */}
                    <Button asChild size="lg" className="bg-gradient-to-r from-cyan-400 to-violet-500 font-bold text-black shadow-[0_8px_36px_rgba(99,102,241,.5)] transition-transform hover:-translate-y-0.5">
                      <a href="mailto:{{email}}">
                        <Mail className="size-4" />
                        <span className="border-b border-dashed border-black/40">{"{{email}}"}</span>
                      </a>
                    </Button>
                    <Button asChild size="lg" variant="outline" className="bg-background/60 font-semibold backdrop-blur transition-transform hover:-translate-y-0.5">
                      <a href="https://github.com/Saakihegde12345" target="_blank" rel="noopener noreferrer" aria-label="GitHub profile">
                        <GithubIcon className="size-4" /> GitHub
                      </a>
                    </Button>
                    <Button asChild size="lg" variant="outline" className="bg-background/60 font-semibold backdrop-blur transition-transform hover:-translate-y-0.5">
                      <a href="https://www.linkedin.com/in/saaketh-hegde/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile">
                        <LinkedinIcon className="size-4" /> LinkedIn
                      </a>
                    </Button>
                    {/* TODO: add your resume PDF to public/resume.pdf, then uncomment:
                    <Button asChild size="lg" variant="outline" className="bg-background/60 font-semibold backdrop-blur">
                      <a href="/resume.pdf"><FileText className="size-4" /> Resume</a>
                    </Button>
                    */}
                  </div>
                  <p className="mt-6 text-xs font-semibold text-muted-foreground">
                    Bengaluru, India · <IstClock /> · Open to remote roles worldwide
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* ============ FOOTER ============ */}
      <footer className="mt-8 border-t border-[#1d1d42]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-xs text-muted-foreground sm:px-8">
          <p>© 2026 Saaketh S Hegde. Shimoga / Bengaluru, India.</p>
          <div className="flex items-center gap-5">
            <a href="#projects" className="transition-colors hover:text-white">Projects</a>
            <a href="#skills" className="transition-colors hover:text-white">Skills</a>
            <a href="#contact" className="transition-colors hover:text-white">Contact</a>
            <a href="#top" className="flex items-center gap-1 transition-colors hover:text-white">
              Back to top <ArrowDown className="size-3.5 rotate-180" aria-hidden />
            </a>
          </div>
        </div>
      </footer>

      <MobileCta />
    </div>
  )
}
