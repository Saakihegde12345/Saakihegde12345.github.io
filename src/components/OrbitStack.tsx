import { useEffect, useRef, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Reveal, useReducedMotion } from "@/components/Reveal"
import { cn } from "@/lib/utils"

const ITEMS = [
  { name: "PyTorch", sub: "Deep learning core", accent: "#00e5ff" },
  { name: "TensorRT", sub: "GPU inference", accent: "#a855f7" },
  { name: "ONNX Runtime", sub: "Cross platform inference", accent: "#ff4d9d" },
  { name: "Vulkan · Metal", sub: "Low level GPU compute", accent: "#ffb020" },
  { name: "Kotlin · Android", sub: "Native apps + NDK", accent: "#2ee6a8" },
  { name: "C++", sub: "Systems engine", accent: "#bfff3c" },
]

const DATA = [
  {
    title: "PyTorch",
    desc: "Core deep learning framework behind Aero-Predict (Bayesian LSTM with Monte Carlo Dropout) and the research models inside FPSer.",
    tags: ["Bayesian LSTM", "MC Dropout", "SHAP", "Time series"],
  },
  {
    title: "TensorRT",
    desc: "Production inference optimization for FPSer low latency, zero copy video pipeline, tuned for desktop GPUs with tight frame budgets.",
    tags: ["FP16 / INT8", "Layer fusion", "Zero copy", "Low latency"],
  },
  {
    title: "ONNX Runtime",
    desc: "Cross platform inference backbone carrying the same models across Windows, macOS, Linux, Android, and iOS builds of FPSer.",
    tags: ["Cross platform", "Quantization", "Session options"],
  },
  {
    title: "Vulkan · Metal",
    desc: "Low level GPU compute backends that bring neural inference to open graphics stacks on desktop and mobile hardware.",
    tags: ["GPU compute", "NCNN / MNN", "FFmpeg / NVDEC"],
  },
  {
    title: "Kotlin · Android",
    desc: "Native Android and Compose Desktop systems: TorrentToDDL streaming gateway, Pocket-Terminal workspace, and signed CI releases.",
    tags: ["Jetpack Compose", "NDK", "CI/CD releases"],
  },
  {
    title: "C++ Systems",
    desc: "Systems core of FPSer media engine and the TorrentToDDL iOS bridge, from FFmpeg decode paths to native inference glue.",
    tags: ["Qt / QML bridge", "SwiftUI + C++", "Media pipelines"],
  },
]

export default function OrbitStack() {
  const stageRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const angle = useRef(0)
  const vel = useRef(0.14)
  const dragging = useRef(false)
  const lastX = useRef(0)
  const moved = useRef(0)
  const spinTarget = useRef<number | null>(null)
  const running = useRef(true)
  const frontIdx = useRef(-1)
  const reduced = useReducedMotion()
  const [front, setFront] = useState(-1)
  const [selected, setSelected] = useState(0)
  const [swap, setSwap] = useState(false)

  useEffect(() => {
    vel.current = reduced ? 0 : 0.14
  }, [reduced])

  useEffect(() => {
    let raf = 0
    const idle = reduced ? 0 : 0.14
    const loop = () => {
      if (running.current && ringRef.current) {
        if (spinTarget.current !== null) {
          angle.current += (spinTarget.current - angle.current) * 0.075
          if (Math.abs(spinTarget.current - angle.current) < 0.15) {
            angle.current = spinTarget.current
            spinTarget.current = null
          }
        } else if (!dragging.current) {
          vel.current += (idle - vel.current) * 0.03
          angle.current += vel.current
        }
        ringRef.current.style.transform = `translate(-50%,-50%) rotateY(${angle.current.toFixed(2)}deg)`
        const idx = ((Math.round(-angle.current / 60) % 6) + 6) % 6
        if (idx !== frontIdx.current) {
          frontIdx.current = idx
          setFront(idx)
        }
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [reduced])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => (running.current = e.isIntersecting)),
      { threshold: 0.05 }
    )
    io.observe(stage)
    return () => io.disconnect()
  }, [])

  const select = (i: number, animate = true) => {
    setSelected(i)
    setSwap(true)
    window.setTimeout(() => setSwap(false), reduced ? 0 : 240)
    if (animate) {
      const k = Math.round((angle.current + i * 60) / 360)
      spinTarget.current = k * 360 - i * 60
    }
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragging.current = true
    moved.current = 0
    spinTarget.current = null
    lastX.current = e.clientX
    stageRef.current?.classList.add("grabbing")
    try {
      stageRef.current?.setPointerCapture(e.pointerId)
    } catch {
      /* noop */
    }
  }
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return
    const dx = e.clientX - lastX.current
    lastX.current = e.clientX
    moved.current += Math.abs(dx)
    angle.current += dx * 0.28
    vel.current = dx * 0.28
  }
  const endDrag = () => {
    dragging.current = false
    stageRef.current?.classList.remove("grabbing")
  }

  const detail = DATA[selected]

  return (
    <section id="orbit" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="mx-auto mb-4 max-w-[680px] text-center">
          <span className="eyebrow justify-center">Interactive orbit</span>
          <h2 className="text-4xl leading-[40px] font-bold tracking-tight text-balance sm:text-5xl sm:leading-[48px]">
            Spin the <span className="grad-text">stack</span>
          </h2>
          <p className="mt-3 text-muted-foreground">
            The runtimes and languages production systems ship on. Drag to rotate, click a panel to inspect it.
          </p>
        </Reveal>

        <Reveal>
          <div
            ref={stageRef}
            className="orbit-stage relative h-[330px] sm:h-[380px]"
            aria-label="3D carousel of technology stack. Drag to rotate."
            tabIndex={0}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                e.preventDefault()
                spinTarget.current =
                  Math.round(angle.current / 60) * 60 + (e.key === "ArrowRight" ? -60 : 60)
              }
            }}
          >
            <div
              className="pointer-events-none absolute top-1/2 left-1/2 flex size-[110px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 text-center text-[13px] leading-4.5 font-extrabold"
              style={{ background: "radial-gradient(circle at 35% 30%, rgba(0,229,255,.3), rgba(20,20,48,.92) 65%)" }}
              aria-hidden
            >
              ML
              <br />
              Systems
            </div>
            <div className="orbit-tilt">
              <div ref={ringRef} className="orbit-ring3d absolute top-1/2 left-1/2 h-[104px] w-[158px] sm:h-[120px] sm:w-[190px]">
                {ITEMS.map((item, i) => (
                  <button
                    key={item.name}
                    type="button"
                    className={cn(
                      "orbit-item absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-2xl border border-white/15 bg-[#141430]/90 p-3 text-white backdrop-blur-sm transition-colors hover:border-white/40",
                      front === i && "border-current bg-[#2d2d5f]/95"
                    )}
                    style={{ "--ra": `${i * 60}deg`, "--accent": item.accent, color: front === i ? item.accent : undefined } as React.CSSProperties}
                    aria-label={`${item.name} details`}
                    onClick={() => {
                      if (moved.current > 8) {
                        moved.current = 0
                        return
                      }
                      select(i)
                    }}
                  >
                    <span className="absolute inset-x-3 top-0 h-[3px] rounded bg-gradient-to-r from-current to-transparent" style={{ color: item.accent }} aria-hidden />
                    <span className="text-base leading-6 font-bold sm:text-lg">{item.name}</span>
                    <span className="text-[11px] font-semibold text-muted-foreground sm:text-xs">{item.sub}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className={cn("orbit-detail mx-auto mt-2 max-w-[680px] text-center", swap && "swap")} aria-live="polite">
            <h3 className="text-xl leading-7 font-semibold">{detail.title}</h3>
            <p className="mt-2 text-muted-foreground">{detail.desc}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {detail.tags.map((t) => (
                <Badge key={t} variant="outline" className="border-border bg-secondary text-muted-foreground">
                  {t}
                </Badge>
              ))}
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-muted-foreground">Drag to spin · click a panel to bring it front</p>
        </Reveal>
      </div>
    </section>
  )
}
