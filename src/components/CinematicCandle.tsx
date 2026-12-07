import { memo, useEffect, useRef, useState } from 'react';

/**
 * CinematicCandle — the signature hero candle.
 *
 * The scene is the brand's own photograph (day + night versions, flames removed)
 * placed inside ONE SVG coordinate system (1520×428 photo pixels). The flame is
 * translated to the photographed wick tip in those same units, so it scales with
 * the SVG and can never drift from the wick at any viewport size. Breakpoints only
 * change which window of the photo is shown (viewBox), never the coordinates.
 *
 * State machine: OFF → IGNITING → BURNING → EXTINGUISHING → OFF
 * - One requestAnimationFrame loop, created on demand and cancelled when OFF,
 *   when the candle scrolls off-screen, and on unmount.
 * - Rapid toggles re-target from the current flame size (no restarts, no duplicates).
 * - Motion = smooth multi-octave value noise (coherent in time), never per-frame random.
 * - Per frame only ~20 SVG attributes inside a small element are updated: no
 *   full-screen filters, no React re-renders.
 */

type Phase = 'OFF' | 'IGNITING' | 'BURNING' | 'EXTINGUISHING';

interface Props {
  lit: boolean;
  reducedMotion?: boolean;
  /** delay before the spark, so the page can darken first (ms) */
  igniteDelay?: number;
  className?: string;
  label?: string;
}

// ── Scene geometry (SVG units = pixels of the hero photographs, 1520×428) ─────
// The photos are the user's own day/night scene with the flames digitally removed,
// so the wick is real photography and the flame is drawn exactly on it.
const IMG_W = 1520;
const IMG_H = 428;
const WICK_TIP = { x: 759, y: 136 };       // ← main jar wick (measured on the photo)
const VOTIVE_TIP = { x: 1131, y: 260 };    // ← small ribbed votive wick
const RIM = { cx: 754, cy: 117, rx: 184, ry: 11 };
const FLAME_H = 78;
const FLAME_W = 16.5;
/** Visible window of the photo per breakpoint (x, width). Same coordinate system → the flame never drifts. */
const DAY_SRC = 'images/hero-day.webp';
const NIGHT_SRC = 'images/hero-night.webp';
const VIEWS = [
  { mq: '(min-width: 1024px)', x: 230, w: 1060 },
  { mq: '(min-width: 600px)', x: 330, w: 860 },
  { mq: 'all', x: 455, w: 610 },
];

// ── Timing (ms) ───────────────────────────────────────────────────────────────
const SPARK_MS = 230;
const GROW_MS = 640;
const OUT_MS = 720;
const SMOKE_MS = 1250;

// ── Smooth noise ──────────────────────────────────────────────────────────────
function hash(i: number) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function vnoise(x: number) {
  const i = Math.floor(x); const f = x - i;
  const u = f * f * f * (f * (f * 6 - 15) + 10);        // quintic fade → C2-smooth
  return (hash(i) * (1 - u) + hash(i + 1) * u) * 2 - 1;  // [-1, 1]
}
function fbm(x: number, seed: number) {
  return vnoise(x + seed) * 0.6 + vnoise(x * 2.03 + seed * 1.7) * 0.28 + vnoise(x * 4.11 + seed * 2.3) * 0.12;
}
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

/** Teardrop flame path, base at (0,0), tip at (tip,-h). */
function flamePath(h: number, wl: number, wr: number, sway: number, tip: number, base = 3) {
  const f = (n: number) => n.toFixed(2);
  return [
    `M0 ${f(base)}`,
    `C${f(-wl * 0.92)} ${f(base - 0.5)} ${f(-wl * 1.12)} ${f(-h * 0.26)} ${f(-wl * 0.66 + sway * 0.28)} ${f(-h * 0.54)}`,
    `C${f(-wl * 0.34 + sway * 0.6)} ${f(-h * 0.78)} ${f(tip - wl * 0.06)} ${f(-h * 0.93)} ${f(tip)} ${f(-h)}`,
    `C${f(tip + wr * 0.06)} ${f(-h * 0.93)} ${f(wr * 0.34 + sway * 0.6)} ${f(-h * 0.78)} ${f(wr * 0.66 + sway * 0.28)} ${f(-h * 0.54)}`,
    `C${f(wr * 1.12)} ${f(-h * 0.26)} ${f(wr * 0.92)} ${f(base - 0.5)} 0 ${f(base)}Z`,
  ].join('');
}

function smokePath(p: number, t: number) {
  // A rising, slowly curling wisp; length grows with p.
  const len = 40 + p * 150;
  const pts: string[] = [];
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const y = -k * len;
    const x = Math.sin(k * 5.2 + t * 2.2) * (2 + k * 14) + fbm(k * 2 + t * 0.8, 50) * 6 * k;
    pts.push(`${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  return pts.join('');
}


function CinematicCandleImpl({ lit, reducedMotion = false, igniteDelay = 380, className, label = 'شمعة فاخرة في جرة زجاجية' }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const r = useRef<Record<string, SVGElement | null>>({});
  const ref = (k: string) => (el: SVGElement | null) => { r.current[k] = el; };

  const sm = useRef({
    phase: 'OFF' as Phase,
    level: 0, from: 0, start: 0, spark: false,
    smokeStart: -1,
    raf: 0, visible: true, t0: performance.now(),
  });

  // ── frame renderer (pure DOM writes) ───────────────────────────────────────
  const render = (now: number) => {
    const s = sm.current; const e = r.current;
    const t = (now - s.t0) / 1000;
    let level = s.level; let spark = 0;

    if (s.phase === 'IGNITING') {
      const el = now - s.start - (s.spark ? igniteDelay : 0);
      if (s.spark) {
        spark = el < 0 ? 0 : el < SPARK_MS ? Math.sin((el / SPARK_MS) * Math.PI * 0.5) : clamp01(1 - (el - SPARK_MS) / 380);
      }
      const p = clamp01((el - (s.spark ? SPARK_MS * 0.7 : 0)) / GROW_MS);
      level = s.from + (1 - s.from) * easeOutCubic(p);
      if (p >= 1 && spark <= 0) { s.phase = 'BURNING'; level = 1; }
    } else if (s.phase === 'EXTINGUISHING') {
      const p = clamp01((now - s.start) / OUT_MS);
      level = s.from * (1 - easeInOutSine(p));
      if (p >= 1) {
        level = 0;
        if (s.smokeStart < 0 && s.from > 0.25 && !reducedMotion) s.smokeStart = now;
        if (s.smokeStart < 0 || now - s.smokeStart > SMOKE_MS) { s.phase = 'OFF'; s.smokeStart = -1; }
      }
    } else if (s.phase === 'BURNING') level = 1;
    else level = 0;
    s.level = level;

    // coherent motion signals
    const still = reducedMotion ? 0 : 1;
    const n1 = fbm(t * 0.55, 1) * still;
    const n2 = fbm(t * 1.25, 7) * still;
    const n3 = fbm(t * 2.6, 13) * still;
    const sway = (n1 * 0.7 + n2 * 0.3) * 5.2;
    const tip = sway * 1.9 + n3 * 1.3;
    const lean = Math.pow(level, 1.5);                       // shrinking flame sits lower
    const h = FLAME_H * lean * (1 + 0.075 * n2 + 0.035 * n3);
    const w = FLAME_W * Math.sqrt(level) * (1 - 0.05 * n2 + 0.025 * n1);
    const asym = n1 * 0.06;
    const flick = 0.93 + 0.07 * (n2 * 0.55 + n3 * 0.45);    // brightness flicker [~0.86, 1]
    const glow = level * flick;

    if (level > 0.002) {
      const outerD = flamePath(h, w * (1 + asym), w * (1 - asym), sway, tip);
      e.bloom?.setAttribute('d', outerD);
      e.outer?.setAttribute('d', outerD);
      e.mid?.setAttribute('d', flamePath(h * 0.9, w * 0.84, w * 0.84, sway * 0.85, tip * 0.82, 2.6));
      e.core?.setAttribute('d', flamePath(h * 0.72, w * 0.64, w * 0.64, sway * 0.6, tip * 0.55, 1.2));
      e.wickIn?.setAttribute('transform', `skewX(${(-sway * 1.2).toFixed(2)})`);
    }
    const vis = level > 0.002 ? '1' : '0';
    e.flame?.setAttribute('opacity', vis);
    e.outer?.setAttribute('opacity', (0.92 * clamp01(level * 1.4)).toFixed(3));
    e.core?.setAttribute('opacity', (0.95 * clamp01(level * 1.6)).toFixed(3));
    e.baseDark?.setAttribute('opacity', (0.42 * clamp01(level * 2)).toFixed(3));
    e.bloom?.setAttribute('opacity', (0.6 * glow).toFixed(3));
    e.wickIn?.setAttribute('opacity', (0.55 * clamp01(level * 1.5)).toFixed(3));
    e.flameGlow?.setAttribute('opacity', (0.85 * glow).toFixed(3));
    e.flameGlow?.setAttribute('transform', `translate(${(sway * 0.5).toFixed(2)} ${(-h * 0.45).toFixed(2)}) scale(${(0.6 + 0.4 * level).toFixed(3)})`);
    e.ember?.setAttribute('opacity', (Math.max(spark, level * 0.9)).toFixed(3));

    // spark
    e.spark?.setAttribute('opacity', spark.toFixed(3));
    e.spark?.setAttribute('r', (0.8 + spark * 2.2).toFixed(2));
    e.sparkGlow?.setAttribute('opacity', (spark * 0.9).toFixed(3));

    // ambient light. The night photograph carries the baked, physically-plausible
    // candlelight; it fades in with the flame and breathes with its flicker.
    const nightA = clamp01(level * 1.15) * (0.93 + 0.07 * flick);
    e.nightImg?.setAttribute('opacity', nightA.toFixed(3));
    e.halo?.setAttribute('opacity', (0.5 * glow).toFixed(3));
    e.halo?.setAttribute('transform', `translate(${(sway * 0.8).toFixed(2)} 0)`);
    e.waxTop?.setAttribute('opacity', (0.55 * glow).toFixed(3));
    e.waxTop?.setAttribute('transform', `translate(${(sway * 1.2).toFixed(2)} 0)`);
    e.reflL?.setAttribute('opacity', (0.42 * glow * (1 + n2 * 0.15)).toFixed(3));
    e.reflR?.setAttribute('opacity', (0.34 * glow * (1 - n2 * 0.15)).toFixed(3));
    e.reflL?.setAttribute('transform', `translate(${(sway * 0.5).toFixed(2)} ${(-n2 * 3).toFixed(2)})`);
    e.reflR?.setAttribute('transform', `translate(${(sway * 0.5).toFixed(2)} ${(-n2 * 3).toFixed(2)})`);
    e.rim?.setAttribute('opacity', (0.55 * glow * (0.9 + 0.1 * n3)).toFixed(3));
    e.plateGlow?.setAttribute('opacity', (0.45 * glow).toFixed(3));

    // second, smaller flame in the ribbed votive (lights just after the main candle)
    const vl = s.phase === 'IGNITING' && s.spark ? clamp01((level - 0.45) / 0.55) : level;
    const vn = fbm(t * 1.4, 31) * still; const vn2 = fbm(t * 2.9, 37) * still;
    const vh = FLAME_H * Math.pow(vl, 1.5) * (1 + 0.07 * vn + 0.03 * vn2);
    const vw = FLAME_W * Math.sqrt(vl) * (1 - 0.05 * vn);
    const vs = vn * 3.2; const vtip = vs * 1.8 + vn2;
    if (vl > 0.002) {
      e.vOuter?.setAttribute('d', flamePath(vh, vw, vw, vs, vtip));
      e.vMid?.setAttribute('d', flamePath(vh * 0.8, vw * 0.72, vw * 0.72, vs * 0.75, vtip * 0.7, 2.4));
      e.vCore?.setAttribute('d', flamePath(vh * 0.5, vw * 0.42, vw * 0.42, vs * 0.45, vtip * 0.4, 1.6));
    }
    e.votive?.setAttribute('opacity', (vl > 0.002 ? 0.82 : 0).toFixed(3));
    e.vGlow?.setAttribute('opacity', (0.7 * vl * flick).toFixed(3));

    // continuous thin curling wisp above the burning flame
    const wa = reducedMotion ? 0 : clamp01((level - 0.6) / 0.4) * (0.85 + 0.15 * flick);
    e.wisp?.setAttribute('opacity', wa.toFixed(3));
    if (wa > 0.003) {
      const top = -h - 4;
      for (let j = 0; j < 2; j++) {
        const pts: string[] = [];
        for (let i = 0; i <= 22; i++) {
          const k = i / 22, y = top - k * 150;
          const x = tip + Math.sin(k * 9 - t * (1.5 + j * 0.4) + j * 2.1) * (0.6 + k * k * 15) + fbm(k * 2.2 - t * 0.35, 60 + j * 9) * k * 12;
          pts.push(`${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`);
        }
        (j ? e.wispB : e.wispA)?.setAttribute('d', pts.join(''));
      }
    }

    // smoke
    if (s.smokeStart >= 0) {
      const p = clamp01((now - s.smokeStart) / SMOKE_MS);
      const a = Math.sin(p * Math.PI) * 0.55 * (1 - p * 0.3);
      e.smoke?.setAttribute('opacity', a.toFixed(3));
      e.smokeA?.setAttribute('d', smokePath(p, t));
      e.smokeB?.setAttribute('d', smokePath(p * 0.85, t + 0.7));
    } else e.smoke?.setAttribute('opacity', '0');

    svgRef.current?.setAttribute('data-state', s.phase);
  };

  const loop = (now: number) => {
    const s = sm.current;
    render(now);
    if (s.phase === 'OFF' || (s.phase === 'BURNING' && (reducedMotion || !s.visible))) { s.raf = 0; return; }
    s.raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!sm.current.raf) sm.current.raf = requestAnimationFrame(loop); };

  // ── react to lit changes ───────────────────────────────────────────────────
  useEffect(() => {
    const s = sm.current; const now = performance.now();
    if (reducedMotion) {
      s.phase = lit ? 'BURNING' : 'OFF'; s.level = lit ? 1 : 0; s.smokeStart = -1;
      if (s.raf) { cancelAnimationFrame(s.raf); s.raf = 0; }
      render(now); return;
    }
    if (lit) {
      if (s.phase === 'BURNING' || s.phase === 'IGNITING') { kick(); return; }
      s.spark = s.level < 0.05;           // relight from scratch → spark; mid-fade → just grow back
      s.from = s.level; s.start = now; s.smokeStart = -1; s.phase = 'IGNITING';
    } else {
      if (s.phase === 'OFF' || s.phase === 'EXTINGUISHING') { kick(); return; }
      s.from = s.level; s.start = now; s.phase = 'EXTINGUISHING';
    }
    kick();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lit, reducedMotion]);

  // pause the loop while the candle is off-screen
  useEffect(() => {
    const el = svgRef.current; if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([en]) => {
      sm.current.visible = en.isIntersecting;
      if (en.isIntersecting && sm.current.phase !== 'OFF') kick();
    });
    io.observe(el);
    return () => io.disconnect();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => { if (sm.current.raf) cancelAnimationFrame(sm.current.raf); sm.current.raf = 0; }, []);

  // initial paint (also covers SSR-less first frame)
  useEffect(() => { render(performance.now()); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const [view, setView] = useState(() => VIEWS.find((v) => typeof matchMedia === 'undefined' || matchMedia(v.mq).matches) ?? VIEWS[0]);
  useEffect(() => {
    const mqs = VIEWS.map((v) => matchMedia(v.mq));
    const on = () => setView(VIEWS[mqs.findIndex((m) => m.matches)] ?? VIEWS[VIEWS.length - 1]);
    mqs.forEach((m) => m.addEventListener('change', on));
    return () => mqs.forEach((m) => m.removeEventListener('change', on));
  }, []);

  // Photographic flame: lens bloom → soft orange rim → yellow body → over-exposed white core,
  // every layer slightly out of focus like a real camera exposure.
  const flameLayers = (pfx: string, refs: [string, string, string], bloom?: string) => (
    <>
      {bloom && <path ref={ref(bloom)} fill="#FFB24A" filter="url(#cc-bloom)" opacity="0" />}
      <path ref={ref(refs[0])} fill={`url(#${pfx}outer)`} filter="url(#cc-soft)" />
      <path ref={ref(refs[1])} fill={`url(#${pfx}mid)`} filter="url(#cc-soft2)" />
      <path ref={ref(refs[2])} fill={`url(#${pfx}core)`} filter="url(#cc-soft3)" />
    </>
  );

  return (
    <svg
      ref={svgRef}
      className={`cc ${className ?? ''}`}
      viewBox={`${view.x} 0 ${view.w} ${IMG_H}`}
      role="img"
      aria-label={label + (lit ? ' — مشتعلة' : ' — مطفأة')}
      data-state="OFF"
    >
      <defs>
        <radialGradient id="cc-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFC56B" stopOpacity="0.5" />
          <stop offset="0.35" stopColor="#E9AD5B" stopOpacity="0.2" />
          <stop offset="0.7" stopColor="#B86B2B" stopOpacity="0.05" />
          <stop offset="1" stopColor="#7A3E16" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cc-flameglow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFE7A8" stopOpacity="0.85" />
          <stop offset="0.3" stopColor="#FFB547" stopOpacity="0.32" />
          <stop offset="1" stopColor="#FF8A2B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cc-outer" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FF9B3D" stopOpacity="0.35" />
          <stop offset="0.1" stopColor="#FFAE45" stopOpacity="0.95" />
          <stop offset="0.6" stopColor="#FFA236" />
          <stop offset="0.86" stopColor="#FF8A2A" stopOpacity="0.85" />
          <stop offset="1" stopColor="#F2661F" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="cc-mid" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FFE07A" stopOpacity="0.3" />
          <stop offset="0.15" stopColor="#FFE58C" />
          <stop offset="0.75" stopColor="#FFD460" />
          <stop offset="1" stopColor="#FFBF45" stopOpacity="0.4" />
        </linearGradient>
        <radialGradient id="cc-core" cx="0.5" cy="0.6" r="0.62">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.55" stopColor="#FFFDF2" />
          <stop offset="0.85" stopColor="#FFF4CC" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFE9A6" stopOpacity="0.4" />
        </radialGradient>
        <radialGradient id="cc-basedark" cx="0.5" cy="0.62" r="0.5">
          <stop offset="0" stopColor="#3A2A40" stopOpacity="0.2" />
          <stop offset="0.55" stopColor="#5C7BFF" stopOpacity="0.55" />
          <stop offset="1" stopColor="#5C7BFF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cc-refl" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFD594" stopOpacity="0" />
          <stop offset="0.3" stopColor="#FFD594" stopOpacity="0.9" />
          <stop offset="0.7" stopColor="#F0B061" stopOpacity="0.45" />
          <stop offset="1" stopColor="#F0B061" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="cc-rim" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#F3C27A" stopOpacity="0.15" />
          <stop offset="0.5" stopColor="#FFE0A3" stopOpacity="1" />
          <stop offset="1" stopColor="#F3C27A" stopOpacity="0.15" />
        </linearGradient>
        <radialGradient id="cc-pool" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFE2A6" stopOpacity="0.9" />
          <stop offset="0.5" stopColor="#F5B865" stopOpacity="0.35" />
          <stop offset="1" stopColor="#D88A3E" stopOpacity="0" />
        </radialGradient>
        <filter id="cc-soft" x="-60%" y="-30%" width="220%" height="160%"><feGaussianBlur stdDeviation="1.4" /></filter>
        <filter id="cc-soft2" x="-60%" y="-30%" width="220%" height="160%"><feGaussianBlur stdDeviation="1" /></filter>
        <filter id="cc-soft3" x="-60%" y="-30%" width="220%" height="160%"><feGaussianBlur stdDeviation="0.7" /></filter>
        <filter id="cc-bloom" x="-150%" y="-80%" width="400%" height="260%"><feGaussianBlur stdDeviation="7" /></filter>
 <linearGradient id="cc-wispgrad" gradientUnits="userSpaceOnUse" x1="0" y1="-80" x2="0" y2="-240">
          <stop offset="0" stopColor="#E8D3B8" stopOpacity="0" />
          <stop offset="0.12" stopColor="#F0DDC4" stopOpacity="0.9" />
          <stop offset="0.6" stopColor="#D8C8B6" stopOpacity="0.45" />
          <stop offset="1" stopColor="#B8AFA6" stopOpacity="0" />
        </linearGradient>
        <filter id="cc-wispblur" x="-200%" y="-20%" width="500%" height="140%"><feGaussianBlur stdDeviation="1.3" /></filter>
        <filter id="cc-smoke" x="-100%" y="-20%" width="300%" height="140%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
      </defs>

      {/* 1 · daylight photograph — candle unlit */}
      <image href={DAY_SRC} x="0" y="0" width={IMG_W} height={IMG_H} preserveAspectRatio="none" />
      {/* 2 · the room darkens with the theme (CSS, 800 ms) */}
      <rect className="cc-night" x="0" y="0" width={IMG_W} height={IMG_H} />
      {/* 3 · candle-lit photograph, revealed by the flame itself */}
      <image ref={ref('nightImg')} href={NIGHT_SRC} x="0" y="0" width={IMG_W} height={IMG_H} preserveAspectRatio="none" opacity="0" />

      {/* 4 · live light that follows the flame */}
      <ellipse ref={ref('halo')} cx={WICK_TIP.x} cy={WICK_TIP.y - 30} rx="520" ry="300" fill="url(#cc-halo)" opacity="0" />
      <ellipse ref={ref('plateGlow')} cx="760" cy="335" rx="330" ry="42" fill="url(#cc-pool)" opacity="0" />
      <ellipse ref={ref('waxTop')} cx={WICK_TIP.x - 2} cy="152" rx="150" ry="17" fill="url(#cc-pool)" opacity="0" />
      <path ref={ref('reflL')} d="M584 128 C579 180 579 240 586 300" stroke="url(#cc-refl)" strokeWidth="9" strokeLinecap="round" fill="none" opacity="0" />
      <path ref={ref('reflR')} d="M926 128 C931 180 931 240 924 300" stroke="url(#cc-refl)" strokeWidth="7" strokeLinecap="round" fill="none" opacity="0" />
      <ellipse ref={ref('rim')} cx={RIM.cx} cy={RIM.cy} rx={RIM.rx} ry={RIM.ry} fill="none" stroke="url(#cc-rim)" strokeWidth="2.6" opacity="0" />
      <circle ref={ref('ember')} cx={WICK_TIP.x} cy={WICK_TIP.y + 1} r="3" fill="#FF7A2A" opacity="0" />

      {/* 5 · votive flame (seen through ribbed glass) */}
      <g ref={ref('votive')} transform={`translate(${VOTIVE_TIP.x} ${VOTIVE_TIP.y + 1}) scale(0.6)`} opacity="0">
        <ellipse ref={ref('vGlow')} cx="0" cy="-34" rx="40" ry="56" fill="url(#cc-flameglow)" opacity="0" />
        {flameLayers('cc-', ['vOuter', 'vMid', 'vCore'])}
      </g>

      {/* 6 · main flame, anchored to the photographed wick */}
      <g id="cc-flame-root" ref={ref('flame')} transform={`translate(${WICK_TIP.x} ${WICK_TIP.y + 2})`} opacity="0">
        <ellipse ref={ref('flameGlow')} cx="0" cy="0" rx="46" ry="62" fill="url(#cc-flameglow)" opacity="0" />
        {flameLayers('cc-', ['outer', 'mid', 'core'], 'bloom')}
        {/* translucent blue zone at the base + the wick seen through the flame */}
        <ellipse ref={ref('baseDark')} cx="0" cy="-2.5" rx="7.5" ry="5.5" fill="url(#cc-basedark)" filter="url(#cc-soft)" opacity="0" />
        <g ref={ref('wickIn')} opacity="0">
          <path d="M0 2 C-0.6 -3 0.4 -7 1.6 -10.5" stroke="#3A2416" strokeWidth="2.4" strokeLinecap="round" fill="none" filter="url(#cc-soft3)" />
          <circle cx="1.7" cy="-10.8" r="1.7" fill="#FF7A22" filter="url(#cc-soft3)" />
        </g>
      </g>

      {/* ignition spark, exactly at the wick tip */}
      <g transform={`translate(${WICK_TIP.x} ${WICK_TIP.y - 1})`}>
        <circle ref={ref('sparkGlow')} r="10" fill="url(#cc-flameglow)" opacity="0" />
        <circle ref={ref('spark')} r="1" fill="#FFB347" opacity="0" />
      </g>

      {/* thin wisp rising from the flame while it burns */}
      <g ref={ref('wisp')} transform={`translate(${WICK_TIP.x} ${WICK_TIP.y + 2})`} opacity="0" filter="url(#cc-wispblur)">
        <path ref={ref('wispA')} stroke="url(#cc-wispgrad)" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        <path ref={ref('wispB')} stroke="url(#cc-wispgrad)" strokeWidth="1.3" fill="none" strokeLinecap="round" opacity="0.7" />
      </g>

      {/* smoke wisp after extinguishing */}
      <g ref={ref('smoke')} transform={`translate(${WICK_TIP.x} ${WICK_TIP.y - 2})`} opacity="0" filter="url(#cc-smoke)">
        <path ref={ref('smokeA')} stroke="#9C928A" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        <path ref={ref('smokeB')} stroke="#B8AFA6" strokeWidth="1.7" fill="none" strokeLinecap="round" opacity="0.7" />
      </g>

      <circle id="cc-wick-anchor" cx={WICK_TIP.x} cy={WICK_TIP.y} r="0.5" fill="none" />
    </svg>
  );
}
export default memo(CinematicCandleImpl);
