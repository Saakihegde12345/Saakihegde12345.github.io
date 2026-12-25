import { useEffect, useRef, useState, type CSSProperties } from "react"
import {
  ArrowDown,
  ArrowUpRight,
  CheckCircle2,
  ChevronsLeftRight,
} from "lucide-react"
import { GithubIcon } from "@/components/BrandIcons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Counter, Reveal, Tilt, useReducedMotion } from "@/components/Reveal"
import { cn } from "@/lib/utils"

/* ---------------- Aero-Predict chart ---------------- */
function AeroChart() {
  return (
    <div className="pop3d-visual overflow-hidden rounded-xl border border-border bg-[#0c0c26]">
      <svg viewBox="0 0 340 150" className="block h-auto w-full" role="img" aria-label="Chart showing predicted remaining useful life with an uncertainty band">
        <defs>
          <linearGradient id="bandGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFB020" stopOpacity=".3" />
            <stop offset="1" stopColor="#FFB020" stopOpacity=".05" />
          </linearGradient>
        </defs>
        <g stroke="#2e2e5e" strokeWidth="1">
          <line x1="36" y1="30" x2="324" y2="30" />
          <line x1="36" y1="64" x2="324" y2="64" />
          <line x1="36" y1="98" x2="324" y2="98" />
          <line x1="36" y1="132" x2="324" y2="132" />
        </g>
        <path d="M40 34 C110 44, 170 62, 230 92 C270 112, 300 126, 320 130 L320 136 C280 128, 220 108, 170 80 C110 48, 70 36, 40 40 Z" fill="url(#bandGrad)" />
        <path className="chart-line" d="M40 37 C110 47, 170 66, 230 96 C270 115, 300 128, 320 133" fill="none" stroke="#FFB020" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M40 40 C115 52, 175 70, 232 100 C272 119, 302 131, 320 135" fill="none" stroke="#B9B9E6" strokeWidth="1.8" strokeDasharray="5 4" strokeLinecap="round" />
        <circle cx="320" cy="133" r="4" fill="#FFB020" />
        <text x="36" y="22" fill="#B9B9E6" fontSize="10" fontFamily="Manrope,sans-serif">RUL</text>
        <text x="252" y="146" fill="#B9B9E6" fontSize="10" fontFamily="Manrope,sans-serif">engine cycles</text>
      </svg>
      <div className="flex items-center justify-between gap-2 border-t border-border px-3.5 py-2.5 text-xs text-muted-foreground">
        <span><span className="text-amber-400">●</span> predicted &nbsp;- - actual</span>
        <span>uncertainty band</span>
      </div>
    </div>
  )
}

/* ---------------- FPSer before/after slider ---------------- */
function SceneSVG({ ghost }: { ghost?: boolean }) {
  if (!ghost) {
    return (
      <svg viewBox="0 0 400 225" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <defs>
          <linearGradient id="skyA" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#312E81" />
            <stop offset=".6" stopColor="#7C3AED" />
            <stop offset="1" stopColor="#F472B6" />
          </linearGradient>
        </defs>
        <rect width="400" height="225" fill="url(#skyA)" />
        <circle cx="315" cy="58" r="26" fill="#FDE68A" />
        <polygon points="0,150 90,80 170,150" fill="#1E1B4B" />
        <polygon points="120,150 230,66 330,150" fill="#2E1065" />
        <polygon points="260,150 340,95 400,150" fill="#1E1B4B" />
        <rect y="150" width="400" height="75" fill="#111827" />
        <rect y="150" width="400" height="5" fill="#F9FAFB" opacity=".85" />
        <g>
          <rect x="150" y="168" width="84" height="26" rx="8" fill="#F8FAFC" />
          <rect x="172" y="148" width="42" height="24" rx="7" fill="#E2E8F0" />
          <circle cx="172" cy="196" r="11" fill="#0F172A" stroke="#94A3B8" strokeWidth="3" />
          <circle cx="214" cy="196" r="11" fill="#0F172A" stroke="#94A3B8" strokeWidth="3" />
        </g>
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 400 225" className="h-full w-full" preserveAspectRatio="xMidYMid slice" style={{ filter: "saturate(.55) contrast(.92)" }} aria-hidden>
      <rect width="400" height="225" fill="#3F3F46" />
      <circle cx="315" cy="58" r="26" fill="#A8A29E" />
      <polygon points="0,150 90,80 170,150" fill="#27272A" />
      <polygon points="120,150 230,66 330,150" fill="#3F3F46" />
      <polygon points="260,150 340,95 400,150" fill="#27272A" />
      <rect y="150" width="400" height="75" fill="#18181B" />
      <rect y="150" width="400" height="5" fill="#D4D4D8" opacity=".7" />
      <g opacity=".35"><rect x="116" y="168" width="84" height="26" rx="8" fill="#D4D4D8" /><rect x="138" y="148" width="42" height="24" rx="7" fill="#A1A1AA" /><circle cx="138" cy="196" r="11" fill="#09090B" /><circle cx="180" cy="196" r="11" fill="#09090B" /></g>
      <g opacity=".65"><rect x="133" y="168" width="84" height="26" rx="8" fill="#E4E4E7" /><rect x="155" y="148" width="42" height="24" rx="7" fill="#C4C4CC" /><circle cx="155" cy="196" r="11" fill="#09090B" /><circle cx="197" cy="196" r="11" fill="#09090B" /></g>
      <g><rect x="150" y="168" width="84" height="26" rx="8" fill="#F4F4F5" /><rect x="172" y="148" width="42" height="24" rx="7" fill="#D4D4D8" /><circle cx="172" cy="196" r="11" fill="#09090B" stroke="#71717A" strokeWidth="3" /><circle cx="214" cy="196" r="11" fill="#09090B" stroke="#71717A" strokeWidth="3" /></g>
    </svg>
  )
}

function BeforeAfter() {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState(50)
  const dragging = useRef(false)

  const update = (clientX: number) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    setPos(Math.max(4, Math.min(96, ((clientX - rect.left) / rect.width) * 100)))
  }

  return (
    <div className="pop3d-visual overflow-hidden rounded-xl border border-border bg-[#0c0c26]">
      <div
        ref={ref}
        className="ba"
        style={{ "--pos": `${pos}%` } as CSSProperties}
        role="slider"
        tabIndex={0}
        aria-label="Drag to compare input frames with interpolated output"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        onPointerDown={(e) => {
          dragging.current = true
          ref.current?.setPointerCapture(e.pointerId)
          update(e.clientX)
        }}
        onPointerMove={(e) => dragging.current && update(e.clientX)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault()
            setPos((p) => Math.max(4, Math.min(96, p + (e.key === "ArrowRight" ? 4 : -4))))
          }
        }}
      >
        <div className="absolute inset-0"><SceneSVG /></div>
        <div className="ba-before absolute inset-0"><SceneSVG ghost /></div>
        <span className="absolute top-2.5 left-3 z-[2] rounded-full border border-white/20 bg-black/55 px-2.5 py-0.5 text-xs font-semibold text-white backdrop-blur-sm">Input frames</span>
        <span className="absolute top-2.5 right-3 z-[2] rounded-full border border-white/20 bg-black/55 px-2.5 py-0.5 text-xs font-semibold text-white backdrop-blur-sm">Interpolated</span>
        <div className="ba-handle absolute top-0 bottom-0 z-[3] w-[2px] -translate-x-px bg-white shadow-[0_0_16px_rgba(0,0,0,.6)]" aria-hidden>
          <span className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-black shadow-lg">
            <ChevronsLeftRight className="size-4" />
          </span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-border px-3.5 py-2.5 text-xs text-muted-foreground">
        <span>Drag to compare</span>
        <span>VFI-Edge v2 · on device</span>
      </div>
    </div>
  )
}

/* ---------------- TorrentToDDL phone mock ---------------- */
const PHONE_ROWS = [
  { name: "ubuntu-24.04.iso", pct: "72%", w: "72%" },
  { name: "fedora-workstation.iso", pct: "38%", w: "38%" },
  { name: "tailscale-setup.exe", pct: "100%", w: "100%" },
]

function PhoneMock() {
  return (
    <div className="pop3d-visual overflow-hidden rounded-xl border border-border bg-[#0c0c26]">
      <div className="flex justify-center bg-[radial-gradient(ellipse_at_50%_0%,rgba(52,211,153,.14),transparent_65%)] px-0 pt-6 pb-2">
        <div className="w-[196px] rounded-[28px] border border-border bg-[#0b0b22] p-2.5 shadow-[0_24px_48px_rgba(0,0,0,.55)]" aria-hidden>
          <div className="mx-auto mt-0.5 mb-3 h-[5px] w-14 rounded-full bg-[#45458a]" />
          <div className="rounded-lg border border-border bg-secondary px-2 py-1 text-center text-[11px] font-semibold text-emerald-300">192.168.1.42:8080/stream</div>
          {PHONE_ROWS.map((row) => (
            <div key={row.name} className="mt-3">
              <p className="flex justify-between text-[11px] text-muted-foreground"><span>{row.name}</span><span>{row.pct}</span></p>
              <div className="mt-1 h-[5px] overflow-hidden rounded-full bg-[#2e2e5e]">
                <span className="phone-bar-fill block h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" style={{ "--w": row.w } as CSSProperties} />
              </div>
            </div>
          ))}
          <div className="mt-3.5 rounded-lg bg-gradient-to-r from-emerald-400 to-cyan-400 py-1.5 text-center text-[11px] font-bold text-black">Resume all</div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-border px-3.5 py-2.5 text-xs text-muted-foreground">
        <span>Byte range streaming · ETag resume</span>
        <span>Android + Desktop</span>
      </div>
    </div>
  )
}

/* ---------------- Pocket-Terminal typing demo ---------------- */
const TERM_LINES = [
  { t: "$ ssh lab@192.168.1.10", c: "prompt" },
  { t: "Connected to lab (OpenSSH)", c: "out" },
  { t: "$ apt update", c: "prompt" },
  { t: "Reading package lists... Done", c: "out" },
  { t: "$ pocket --split vertical", c: "prompt" },
  { t: "pane 1 · pane 2 ready", c: "out" },
  { t: "$ workspace export backup.json", c: "prompt" },
  { t: "workspace saved", c: "out" },
] as const

function TerminalDemo() {
  const bodyRef = useRef<HTMLDivElement>(null)
  const [started, setStarted] = useState(false)
  const reduced = useReducedMotion()

  useEffect(() => {
    const el = bodyRef.current
    if (!el || reduced) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setStarted(true)
          io.disconnect()
        }
      },
      { threshold: 0.25 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [reduced])

  const [html, setHtml] = useState("")
  useEffect(() => {
    if (reduced) {
      setHtml(TERM_LINES.map((l) => `<span class="${l.c}">${l.t}</span>`).join("\n"))
      return
    }
    if (!started) return
    let cancelled = false
    let timer: ReturnType<typeof setTimeout>
    const typeAll = () => {
      let li = 0
      let ci = 0
      let done = ""
      const step = () => {
        if (cancelled) return
        if (li >= TERM_LINES.length) {
          timer = setTimeout(typeAll, 3200)
          return
        }
        const line = TERM_LINES[li]
        ci++
        setHtml(done + `<span class="${line.c}">${line.t.slice(0, ci)}</span>`)
        if (ci >= line.t.length) {
          done += `<span class="${line.c}">${line.t}</span>\n`
          li++
          ci = 0
          timer = setTimeout(step, line.c === "prompt" ? 260 : 420)
        } else {
          timer = setTimeout(step, 26)
        }
      }
      setHtml("")
      step()
    }
    typeAll()
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [started, reduced])

  return (
    <div className="pop3d-visual overflow-hidden rounded-xl border border-border bg-[#06110a]">
      <div className="flex items-center gap-1.5 border-b border-border px-3.5 py-2.5" aria-hidden>
        <span className="size-2.5 rounded-full bg-red-400" />
        <span className="size-2.5 rounded-full bg-amber-400" />
        <span className="size-2.5 rounded-full bg-green-400" />
        <span className="ml-2 text-xs text-muted-foreground">pocket-terminal</span>
      </div>
      <div
        ref={bodyRef}
        className="min-h-[168px] px-4 py-3.5 font-mono text-[12.5px] leading-5 whitespace-pre-wrap text-[#c9e7c0] [&_.prompt]:font-bold [&_.prompt]:text-lime-300 [&_.out]:text-[#8fa98a]"
        aria-label="Animated terminal demo"
      >
        <span dangerouslySetInnerHTML={{ __html: html }} />
        <span className="term-cursor inline-block h-3.5 w-2 bg-lime-300 align-[-2px]" aria-hidden />
      </div>
    </div>
  )
}

/* ---------------- Project data + cards ---------------- */
type Project = {
  id: string
  name: string
  badge: string
  badgeClass: string
  accent: string
  desc: string
  stack: string[]
  repo?: string
  visual: React.ReactNode
  metrics?: { value: number; decimals: number; label: string }[]
  highlights?: string[]
}

const PROJECTS: Project[] = [
  {
    id: "aero",
    name: "Aero-Predict",
    badge: "M.Tech thesis",
    badgeClass: "border-amber-400/40 bg-amber-400/15 text-amber-300",
    accent: "#ffb020",
    desc: "Uncertainty aware Remaining Useful Life (RUL) prediction for aircraft turbofans, trained on the NASA N-CMAPSS degradation dataset. Bayesian LSTM with Monte Carlo Dropout for predictive uncertainty and SHAP for feature level explainability.",
    stack: ["PyTorch", "Bayesian LSTM", "MC Dropout", "SHAP"],
    visual: <AeroChart />,
    metrics: [
      { value: 9.34, decimals: 2, label: "RMSE, cycles" },
      { value: 6.36, decimals: 2, label: "MAE, cycles" },
      { value: 0.8351, decimals: 4, label: "R²" },
    ],
  },
  {
    id: "fpser",
    name: "FPSer",
    badge: "Closed source",
    badgeClass: "border-violet-400/40 bg-violet-400/15 text-violet-300",
    accent: "#a855f7",
    desc: "Cross platform real time video frame interpolation media player engineered for low latency, zero copy AI video processing. Custom clarity first neural architecture (VFI-Edge v2) with RepMobileOne blocks, hybrid attention, and perceptual losses (LPIPS / DISTS).",
    stack: ["C++", "Qt QML", "TensorRT", "ONNX Runtime", "Vulkan", "Metal"],
    visual: <BeforeAfter />,
    highlights: [
      "Quantization and inference pipelines across Windows, macOS, Linux, Android, and iOS",
      "NCNN / MNN backends with FFmpeg and NVDEC decode path",
    ],
  },
  {
    id: "torrent",
    name: "TorrentToDDL",
    badge: "Source",
    badgeClass: "border-emerald-400/40 bg-emerald-400/15 text-emerald-300",
    accent: "#2ee6a8",
    desc: "Turns an Android device, and Windows, macOS, or Linux via Compose Desktop, into a local torrent to HTTP streaming gateway for direct downloads and LAN sharing.",
    stack: ["Kotlin", "Jetpack Compose", "libtorrent4j", "SwiftUI", "C++", "GitHub Actions"],
    repo: "https://github.com/Saakihegde12345/TorrentToDDL",
    visual: <PhoneMock />,
    highlights: [
      "HTTP byte range streaming with stable ETags and If-Match resume support",
      "Shared engine Compose Desktop workspace and a SwiftUI + C++ iOS developer preview",
      "Signed APK releases, checksums, and desktop installers automated via CI/CD",
    ],
  },
  {
    id: "pocket",
    name: "Pocket-Terminal",
    badge: "Source",
    badgeClass: "border-lime-400/40 bg-lime-400/15 text-lime-300",
    accent: "#bfff3c",
    desc: "Open source native Android terminal workspace built around Termux's emulator and package runtime, engineered for real day to day remote work on the device.",
    stack: ["Java 17", "Android NDK 29", "OpenSSH", "APT", "Gradle"],
    repo: "https://github.com/Saakihegde12345/Pocket-Terminal",
    visual: <TerminalDemo />,
    highlights: [
      "Split terminal panes, saved SSH/SFTP hosts, and a searchable scrollback inspector",
      "Atomic UTF-8 file editor with external change detection and versioned workspace export",
      "167 unit tests plus 149 SDK independent assertions, with automated universal APK builds",
    ],
  },
]

const MORE = [
  {
    name: "Word Sense Clustering",
    cat: "NLP",
    desc: "Structured English polysemy dataset of 60+ polysemous words with contextual word sense clustering built on BERT.",
    accent: "#00e5ff",
    repo: undefined as string | undefined,
  },
  {
    name: "Vedanada Music School",
    cat: "Web",
    desc: "Logo design plus a deployed Vite and Netlify web platform for a Hindustani and Karnatic music institution.",
    accent: "#ff4d9d",
    repo: "https://github.com/Saakihegde12345/Vedanada_Website",
  },
  {
    name: "IoT Food Safety Monitor",
    cat: "Embedded",
    desc: "Wokwi ESP32 simulations with DHT22 and MQ2 sensors feeding a Django REST and Channels backend for real time safety monitoring.",
    accent: "#2ee6a8",
    repo: undefined as string | undefined,
  },
]

export default function Projects() {
  return (
    <section id="projects" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">Selected work</span>
            <h2 className="text-4xl leading-[40px] font-bold tracking-tight text-balance sm:text-5xl sm:leading-[48px]">Featured projects</h2>
            <p className="mt-3 text-muted-foreground">Four builds across deep learning, edge inference, and native systems.</p>
          </div>
          <Button asChild variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
            <a href="https://github.com/Saakihegde12345" target="_blank" rel="noopener noreferrer">
              <GithubIcon className="size-4" /> All repos on GitHub <ArrowUpRight className="size-3.5" />
            </a>
          </Button>
        </Reveal>

        <div className="grid gap-5 md:grid-cols-2">
          {PROJECTS.map((p, i) => (
            <Reveal key={p.id} delay={i % 2 === 1 ? 100 : 0} className="h-full">
              <Tilt className="h-full">
                <Card className="relative h-full gap-0 overflow-hidden border-border bg-card p-6 shadow-[0_20px_50px_rgba(0,0,0,.35)] sm:p-8" style={{ transformStyle: "preserve-3d" }}>
                  <div className="absolute inset-x-0 top-0 h-[3px]" style={{ background: `linear-gradient(90deg, ${p.accent}, transparent)` }} aria-hidden />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-xl leading-7 font-semibold">{p.name}</h3>
                    {p.repo ? (
                      <Button asChild variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                        <a href={p.repo} target="_blank" rel="noopener noreferrer">
                          <GithubIcon className="size-3.5" /> {p.badge}
                          <ArrowUpRight className="size-3.5" />
                        </a>
                      </Button>
                    ) : (
                      <Badge variant="outline" className={cn("rounded-full px-3 font-bold", p.badgeClass)}>{p.badge}</Badge>
                    )}
                  </div>
                  <p className="mt-4 text-muted-foreground">{p.desc}</p>
                  <div className="mt-6">{p.visual}</div>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {p.stack.map((s) => (
                      <Badge key={s} variant="outline" className="border-border bg-secondary font-medium text-muted-foreground transition-all hover:-translate-y-px hover:text-foreground">
                        {s}
                      </Badge>
                    ))}
                  </div>
                  {p.metrics && (
                    <div className="pop3d-metrics mt-6 grid grid-cols-3 gap-3">
                      {p.metrics.map((m) => (
                        <div key={m.label} className="rounded-xl border border-border px-3 py-2">
                          <p className="font-semibold"><Counter value={m.value} decimals={m.decimals} /></p>
                          <p className="text-xs text-muted-foreground">{m.label}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {p.highlights && (
                    <ul className="mt-6 space-y-2 text-sm font-medium text-muted-foreground">
                      {p.highlights.map((h) => (
                        <li key={h} className="flex gap-2">
                          <CheckCircle2 className="mt-0.5 size-[18px] shrink-0 text-emerald-400" aria-hidden />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              </Tilt>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-12">
          <h3 className="mb-5 text-lg font-semibold text-muted-foreground">More work</h3>
          <div className="grid gap-5 sm:grid-cols-3">
            {MORE.map((m) => (
              <Tilt key={m.name} className="h-full">
                <Card className="relative h-full gap-0 overflow-hidden border-border bg-card p-6 transition-colors hover:border-[#45458a]">
                  <div className="absolute inset-x-0 top-0 h-[3px]" style={{ background: `linear-gradient(90deg, ${m.accent}, transparent)` }} aria-hidden />
                  <h4 className="font-semibold">{m.name}</h4>
                  <p className="mt-1 text-xs text-muted-foreground">{m.cat}</p>
                  <p className="mt-3 text-sm font-medium text-muted-foreground">{m.desc}</p>
                  {m.repo && (
                    <Button asChild variant="ghost" size="sm" className="mt-4 -ml-2 text-muted-foreground hover:text-foreground">
                      <a href={m.repo} target="_blank" rel="noopener noreferrer">
                        <GithubIcon className="size-3.5" /> Repo <ArrowDown className="hidden" />
                      </a>
                    </Button>
                  )}
                </Card>
              </Tilt>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
