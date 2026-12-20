import { useEffect, useRef, useState } from 'react';

/**
 * PipeScrollbar — the page scrollbar drawn as a data pipeline.
 * A metal pipe runs down the right edge, jogs sideways a few times like
 * house plumbing, and is filled with flowing data up to where you are on
 * the page. Drag the glowing valve (or press anywhere on the pipe) to scroll.
 *
 * Desktop mouse only (≥1024px, fine pointer). On touch screens the native
 * scrollbar stays. Native scrolling (wheel, keys, screen readers) is untouched;
 * this only replaces how the bar looks and is dragged.
 */

const W = 40;            // column width in px
const PAD_T = 14;        // space above the pipe
const PAD_B = 14;        // space below the pipe
const THUMB_H = 34;      // valve height
const X_A = 24;          // two pipe lines the runs alternate between
const X_B = 14;

type Pt = { x: number; y: number };
type Station = { id: string; label: string; y: number; f: number };

const SECTIONS: [string, string][] = [
  ['pipeline', 'Pipeline'],
  ['about', 'About'],
  ['work', 'Work'],
  ['skills', 'Skills'],
  ['certifications', 'Certifications'],
  ['contact', 'Contact'],
];

/** Pipe points: vertical runs joined by short 45° offset bends. */
function buildPoints(h: number): Pt[] {
  const top = PAD_T;
  const bot = h - PAD_B;
  const len = bot - top;
  const d = X_A - X_B; // horizontal jog = vertical length of the bend (45°)
  // where each bend starts, as a fraction of the pipe height
  const bends = [0.2, 0.43, 0.64, 0.84];
  const pts: Pt[] = [{ x: X_A, y: top }];
  let x = X_A;
  for (const f of bends) {
    const y = top + len * f;
    pts.push({ x, y });
    x = x === X_A ? X_B : X_A;
    pts.push({ x, y: y + d });
  }
  pts.push({ x, y: bot });
  return pts;
}

function toPath(pts: Pt[], dx = 0): string {
  return pts.map((p, i) => `${i ? 'L' : 'M'}${(p.x + dx).toFixed(2)} ${p.y.toFixed(2)}`).join(' ');
}

function xAt(pts: Pt[], y: number): number {
  if (y <= pts[0].y) return pts[0].x;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    if (y <= b.y) {
      const t = b.y === a.y ? 0 : (y - a.y) / (b.y - a.y);
      return a.x + (b.x - a.x) * t;
    }
  }
  return pts[pts.length - 1].x;
}

type LenisLike = { scrollTo: (target: number, opts?: { immediate?: boolean; duration?: number }) => void };
function scrollToY(y: number, immediate: boolean) {
  const lenis = (window as unknown as { __lenis?: LenisLike }).__lenis;
  if (lenis) lenis.scrollTo(y, immediate ? { immediate: true } : { duration: 0.9 });
  else window.scrollTo({ top: y, behavior: immediate ? 'auto' : 'smooth' });
}

export default function PipeScrollbar() {
  const [enabled, setEnabled] = useState(false);
  const [h, setH] = useState(0);
  const [stations, setStations] = useState<Station[]>([]);
  const [hover, setHover] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<SVGGElement>(null);
  const fillRef = useRef<SVGRectElement>(null);
  const stationRefs = useRef<(SVGGElement | null)[]>([]);
  const ptsRef = useRef<Pt[]>([]);
  const stRef = useRef<Station[]>([]);
  const drag = useRef<{ on: boolean; off: number; id: number }>({ on: false, off: 0, id: -1 });

  // Only on wide screens with a real mouse
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)');
    const apply = () => setEnabled(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  // Hide the native scrollbar while the pipe is shown
  useEffect(() => {
    const el = document.documentElement;
    if (enabled) el.classList.add('pipe-scroll');
    else el.classList.remove('pipe-scroll');
    return () => el.classList.remove('pipe-scroll');
  }, [enabled]);

  // Geometry, stations and live position
  useEffect(() => {
    if (!enabled) return;
    let raf = 0;

    const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const track = () => {
      const vh = window.innerHeight;
      return { top: PAD_T + THUMB_H / 2, len: Math.max(1, vh - PAD_T - PAD_B - THUMB_H) };
    };

    const measure = () => {
      const vh = window.innerHeight;
      setH(vh);
      ptsRef.current = buildPoints(vh);
      const max = maxScroll();
      const { top, len } = track();
      const list: Station[] = [];
      for (const [id, label] of SECTIONS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const docTop = el.getBoundingClientRect().top + window.scrollY;
        const f = Math.min(1, Math.max(0, (docTop - vh * 0.35) / max));
        list.push({ id, label, f, y: top + f * len });
      }
      stRef.current = list;
      setStations(list);
      update();
    };

    const update = () => {
      raf = 0;
      const pts = ptsRef.current;
      if (!pts.length) return;
      const p = Math.min(1, Math.max(0, window.scrollY / maxScroll()));
      const { top, len } = track();
      const y = top + p * len;
      const x = xAt(pts, y);
      if (thumbRef.current) thumbRef.current.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      if (fillRef.current) fillRef.current.setAttribute('height', Math.max(0, y).toFixed(1));
      stRef.current.forEach((s, i) => {
        const g = stationRefs.current[i];
        if (g) g.classList.toggle('on', p >= s.f - 0.002);
      });
      if (rootRef.current) rootRef.current.setAttribute('aria-valuenow', String(Math.round(p * 100)));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    // page height changes when images load or project filters change
    const ro = new ResizeObserver(() => measure());
    ro.observe(document.body);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [enabled]);

  if (!enabled || !h) return null;

  const pts = buildPoints(h);
  const main = toPath(pts);
  const hi = toPath(pts, -2.1);
  const lo = toPath(pts, 2.3);

  // clamps holding the pipe to the "wall" (right edge), on the long runs
  const clamps: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (a.x !== b.x) continue;
    const run = b.y - a.y;
    const n = run > 260 ? 2 : run > 90 ? 1 : 0;
    for (let k = 1; k <= n; k++) clamps.push({ x: a.x, y: a.y + (run * k) / (n + 1) });
  }
  // flanges where each bend meets a straight run
  const flanges: Pt[] = pts.slice(1, -1);

  const posFromEvent = (clientY: number) => {
    const vh = window.innerHeight;
    const top = PAD_T + THUMB_H / 2;
    const len = Math.max(1, vh - PAD_T - PAD_B - THUMB_H);
    const max = Math.max(1, document.documentElement.scrollHeight - vh);
    return { top, len, max, p: (window.scrollY / max), y: clientY };
  };

  const onPointerDown = (e: React.PointerEvent<SVGRectElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const { top, len, max, p } = posFromEvent(e.clientY);
    const thumbY = top + p * len;
    const near = Math.abs(e.clientY - thumbY) <= THUMB_H * 0.7;
    drag.current = { on: true, off: near ? e.clientY - thumbY : 0, id: e.pointerId };
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    setDragging(true);
    if (!near) {
      const f = Math.min(1, Math.max(0, (e.clientY - top) / len));
      scrollToY(f * max, false);
    }
  };
  const onPointerMove = (e: React.PointerEvent<SVGRectElement>) => {
    if (!drag.current.on || e.pointerId !== drag.current.id) return;
    const { top, len, max } = posFromEvent(e.clientY);
    const f = Math.min(1, Math.max(0, (e.clientY - drag.current.off - top) / len));
    scrollToY(f * max, true);
  };
  const endDrag = (e: React.PointerEvent<SVGRectElement>) => {
    if (e.pointerId !== drag.current.id) return;
    drag.current.on = false;
    setDragging(false);
  };

  return (
    <div
      ref={rootRef}
      className={`pipe-bar${dragging ? ' is-dragging' : ''}`}
      role="scrollbar"
      aria-label="Page scroll"
      aria-orientation="vertical"
      aria-controls="root"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      style={{ width: W, height: h }}
    >
      <svg width={W} height={h} viewBox={`0 0 ${W} ${h}`} aria-hidden="true">
        <defs>
          <clipPath id="pipe-fill-clip">
            <rect ref={fillRef} x="0" y="0" width={W} height="0" />
          </clipPath>
          <radialGradient id="pipe-valve" cx="35%" cy="30%" r="80%">
            <stop offset="0" stopColor="#d9fdff" />
            <stop offset="0.45" stopColor="#00F0FF" />
            <stop offset="1" stopColor="#00707f" />
          </radialGradient>
          <linearGradient id="pipe-flange" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#4a5a6e" />
            <stop offset="0.35" stopColor="#8b9bb0" />
            <stop offset="1" stopColor="#1c2633" />
          </linearGradient>
        </defs>

        {/* wall clamps */}
        {clamps.map((c, i) => (
          <g key={`c${i}`} className="pipe-clamp">
            <rect x={c.x} y={c.y - 2} width={W - c.x} height="4" rx="1" />
            <rect x={c.x - 7} y={c.y - 3.5} width="14" height="7" rx="2" className="strap" />
          </g>
        ))}

        {/* the pipe: shadow, metal body, inner channel, highlight */}
        <path d={main} className="pipe-outline" />
        <path d={main} className="pipe-body" />
        <path d={lo} className="pipe-shadow" />
        <path d={main} className="pipe-channel" />
        <path d={main} className="pipe-idle" />

        {/* data that has already flowed (top of page down to here) */}
        <g clipPath="url(#pipe-fill-clip)">
          <path d={main} className="pipe-fill" />
          <path d={main} className="pipe-flow" />
          <path d={main} className="pipe-flow pipe-flow-2" />
        </g>

        <path d={hi} className="pipe-highlight" />

        {/* flanges at the bends */}
        {flanges.map((f, i) => (
          <rect key={`f${i}`} x={f.x - 8} y={f.y - 2.5} width="16" height="5" rx="1.5" fill="url(#pipe-flange)" className="pipe-flange" />
        ))}

        {/* one station per section: lights up once the data has reached it */}
        {stations.map((s, i) => {
          const x = xAt(pts, s.y);
          return (
            <g
              key={s.id}
              ref={(el) => { stationRefs.current[i] = el; }}
              className="pipe-station"
              transform={`translate(${x.toFixed(2)} ${s.y.toFixed(2)})`}
            >
              <circle r="6.5" className="ring" />
              <circle r="2.4" className="dot" />
            </g>
          );
        })}

        {/* the valve you drag */}
        <g ref={thumbRef} className="pipe-thumb">
          <rect x="-8.5" y={-THUMB_H / 2} width="17" height={THUMB_H} rx="5" className="housing" />
          <rect x="-5" y={-THUMB_H / 2 + 4} width="10" height={THUMB_H - 8} rx="3" fill="url(#pipe-valve)" className="core" />
          <line x1="-3" x2="3" y1="-4" y2="-4" className="grip" />
          <line x1="-3" x2="3" y1="0" y2="0" className="grip" />
          <line x1="-3" x2="3" y1="4" y2="4" className="grip" />
        </g>

        {/* hit area: press or drag anywhere on the pipe */}
        <rect
          x="0"
          y="0"
          width={W}
          height={h}
          fill="transparent"
          className="pipe-hit"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={() => setHover(null)}
          onMouseMove={(e) => {
            let best: string | null = null;
            for (const s of stRef.current) if (Math.abs(e.clientY - s.y) < 9) best = s.id;
            setHover(best);
          }}
        />
      </svg>

      {/* station label on hover */}
      {hover && (() => {
        const s = stations.find((t) => t.id === hover);
        if (!s) return null;
        return (
          <div className="pipe-label" style={{ top: s.y }}>
            {s.label}
          </div>
        );
      })()}
    </div>
  );
}
