// anggota 3 - pixel grid interaktif ala GitHub home 2026:
// grid tile menutupi area hero; kursor di atas tile → tile berwarna pop, tetangga
// berwarna menyusul dengan transition-delay (persis perilaku NeighborTile GitHub).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

const COLS = 80
const ROWS = 22
const CELLS = COLS * ROWS

// Palet resmi pixel GitHub landing: hijau Copilot, ungu, oranye, biru muda.
const FOCUS_COLORS = ['#5FED83', '#C898FD', '#DA7210', '#8DD6FF', '#0FBF3E', '#5FB9FF', '#08872B']

interface CellSpec {
  focusColor: string
  delay: string
}

// Warna fokus & delay tetap per-cell (deterministik acak seed sederhana, sama tiap reload
// selama urutan render sama — seperti GitHub yang menetapkan warna statis per sel).
function buildCellSpecs(): CellSpec[] {
  return Array.from({ length: CELLS }, (_, i) => {
    const col = i % COLS
    const row = Math.floor(i / COLS)
    const seed = (col * 7 + row * 13 + ((col * row) % 5)) % FOCUS_COLORS.length
    const delayMs = 60 + ((col * 31 + row * 57) % 100)
    return { focusColor: FOCUS_COLORS[seed], delay: `${delayMs}ms` }
  })
}

export function PixelGrid() {
  const specs = useMemo(() => buildCellSpecs(), [])
  const gridRef = useRef<HTMLDivElement>(null)
  const focusedRef = useRef<number | null>(null)
  const [focused, setFocused] = useState<number | null>(null)

  const trailRef = useRef<Map<number, number>>(new Map())
  const [trailView, setTrailView] = useState<Set<number>>(new Set())
  const lastPointRef = useRef<{ x: number; y: number } | null>(null)
  const trailViewSyncedRef = useRef(false)

  const cellAt = useCallback((gx: number, gy: number): number => {
    const col = Math.min(COLS - 1, Math.max(0, Math.floor((gx / gridRef.current!.clientWidth) * COLS)))
    const row = Math.min(ROWS - 1, Math.max(0, Math.floor((gy / gridRef.current!.clientHeight) * ROWS)))
    return row * COLS + col
  }, [])

  // Catat trail untuk satu cell saja (tanpa tetangga — jejak tetap tipis)
  const igniteCell = useCallback((index: number, now: number) => {
    trailRef.current.set(index, now)
  }, [])

  const handleMove = useCallback(
    (event: MouseEvent) => {
      const grid = gridRef.current
      if (!grid) return
      const rect = grid.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      const now = Date.now()
      const outside = x < 0 || y < 0 || x > rect.width || y > rect.height

      if (outside) {
        if (focusedRef.current !== null) {
          trailRef.current.set(focusedRef.current, now)
          focusedRef.current = null
          setFocused(null)
          lastPointRef.current = null
        }
        return
      }

      const index = cellAt(x, y)

      // Interpolasi: kursor cepat melompat banyak cell — isi SEMUA cell di antara
      // posisi terakhir & sekarang biar trail tidak bolong.
      const last = lastPointRef.current
      if (last) {
        const steps = Math.max(Math.abs(x - last.x), Math.abs(y - last.y)) / 8
        if (steps > 1) {
          const n = Math.min(120, Math.ceil(steps))
          for (let s = 1; s < n; s++) {
            const t = s / n
            const ix = last.x + (x - last.x) * t
            const iy = last.y + (y - last.y) * t
            igniteCell(cellAt(ix, iy), now)
          }
        }
      }
      lastPointRef.current = { x, y }

      if (index !== focusedRef.current) {
        igniteCell(index, now)
        focusedRef.current = index
        setFocused(index)
      }
    },
    [cellAt, igniteCell],
  )

  // Gelombang klik: lingkaran warna menyebar dari titik klik ke seluruh grid.
  const rippleRef = useRef<{ cx: number; cy: number; start: number } | null>(null)
  const [ripple, setRipple] = useState<{ cx: number; cy: number; w: number; h: number } | null>(null)

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const grid = gridRef.current
      if (!grid) return
      const rect = grid.getBoundingClientRect()
      // hanya klik kiri & di dalam area grid
      if (event.button !== 0) return
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
        return
      rippleRef.current = {
        cx: event.clientX - rect.left,
        cy: event.clientY - rect.top,
        start: Date.now(),
      }
      setRipple({
        cx: rippleRef.current.cx,
        cy: rippleRef.current.cy,
        w: rect.width,
        h: rect.height,
      })
    }
    window.addEventListener('click', handleClick)
    return () => window.removeEventListener('click', handleClick)
  }, [])

  // Bersihkan trail kadaluarsa (1.5s) via interval ringan — fade CSS yang tampil lambat.
  useEffect(() => {
    const id = setInterval(() => {
      // selesaikan ripple lama (>5s: jarak terjauh + durasi animasi)
      setRipple((current) => {
        if (current && rippleRef.current && Date.now() - rippleRef.current.start > 5000) {
          rippleRef.current = null
          return null
        }
        return current
      })
      if (trailRef.current.size === 0 && !rippleRef.current) return
      const now = Date.now()
      let changed = false
      for (const [key, t] of trailRef.current) {
        if (now - t > 2200) {
          trailRef.current.delete(key)
          changed = true
        }
      }
      if (changed || !trailViewSyncedRef.current) {
        setTrailView(new Set(trailRef.current.keys()))
        trailViewSyncedRef.current = true
      }
    }, 250)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    window.addEventListener('mousemove', handleMove)
    return () => window.removeEventListener('mousemove', handleMove)
  }, [handleMove])

  return (
    <div
      ref={gridRef}
      className="pixel-grid"
      style={{ '--pixel-cols': COLS, '--pixel-rows': ROWS } as React.CSSProperties}
      aria-hidden="true"
    >
      {specs.map((spec, i) => {
        const isFocused = i === focused
        const isTrail = !isFocused && trailView.has(i)
        let rippleDelay = ''
        if (ripple) {
          const col = i % COLS
          const row = Math.floor(i / COLS)
          const cellW = ripple.w
          const cellH = ripple.h
          const cellX = ((col + 0.5) / COLS) * cellW
          const cellY = ((row + 0.5) / ROWS) * cellH
          const dist = Math.hypot(cellX - ripple.cx, cellY - ripple.cy)
          // gelombang 1.6px/ms: makin jauh dari titik klik makin lama menyala
          rippleDelay = `${Math.round(dist / 1.6)}ms`
        }
        return (
          <span
            key={i}
            className="pixel-cell"
            data-focused={isFocused ? 'true' : undefined}
            data-trail={isTrail ? 'true' : undefined}
            data-ripple={ripple ? 'true' : undefined}
            style={
              {
                '--focus-color': spec.focusColor,
                '--ripple-delay': rippleDelay,
              } as React.CSSProperties
            }
          />
        )
      })}
    </div>
  )
}
