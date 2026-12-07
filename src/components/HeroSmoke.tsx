import { useEffect, useRef } from 'react';

/**
 * Atmospheric candle smoke for Night Mode.
 * A small canvas of soft, slowly rising and curling smoke puffs that start just
 * above the hero candle's flame (position read from the SVG wick anchor, so it
 * follows the candle on every screen size). Lightweight: ~16 sprites, drawn at
 * reduced resolution, loop stops completely when idle or off-screen.
 */
interface P { x: number; y: number; vx: number; vy: number; r: number; gr: number; a: number; life: number; age: number; rot: number; vr: number; seed: number }

function makeSprite(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  let s = 11;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 46; i++) {
    const ang = rnd() * Math.PI * 2, d = Math.pow(rnd(), 0.7) * 34;
    const x = 64 + Math.cos(ang) * d, y = 64 + Math.sin(ang) * d * 0.85, r = 10 + rnd() * 22;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, 'rgba(255,255,255,0.16)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  // tint: warm smoke lit by candlelight
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = 'rgb(226,205,182)';
  g.fillRect(0, 0, 128, 128);
  return c;
}

export default function HeroSmoke({ active, anchorSelector = '#cc-wick-anchor' }: { active: boolean; anchorSelector?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef({ raf: 0, active, visible: true, parts: [] as P[], last: 0, spawn: 0, fade: 0, sprite: null as HTMLCanvasElement | null, ax: 0, ay: 0, k: 1 });

  useEffect(() => {
    const cv = ref.current!;
    const S = st.current;
    S.sprite = makeSprite();
    const ctx = cv.getContext('2d')!;
    const RES = 0.75;

    const measure = () => {
      const host = cv.parentElement!;
      const hb = host.getBoundingClientRect();
      cv.width = Math.round(hb.width * RES); cv.height = Math.round(hb.height * RES);
      const el = document.querySelector(anchorSelector) as SVGGraphicsElement | null;
      const a = el?.getBoundingClientRect();
      const svg = el?.ownerSVGElement;
      if (a && svg) {
        S.ax = (a.x + a.width / 2 - hb.x) * RES; S.ay = (a.y - hb.y) * RES;
        S.k = (svg.getBoundingClientRect().width / svg.viewBox.baseVal.width) * RES;   // canvas px per photo px
      }
    };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(cv.parentElement!);
    const io = new IntersectionObserver(([e]) => { S.visible = e.isIntersecting; if (S.visible) kick(); });
    io.observe(cv);

    const spawn = () => {
      const k = S.k;                                           // scale with the photo on screen
      S.parts.push({
        x: S.ax + (Math.random() - 0.5) * 8 * k, y: S.ay - 95 * k,
        vx: (Math.random() - 0.5) * 10 * k, vy: -(26 + Math.random() * 18) * k,
        r: (12 + Math.random() * 8) * k, gr: (14 + Math.random() * 18) * k,
        a: 0.7 + Math.random() * 0.3, life: 7 + Math.random() * 4, age: 0,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.25, seed: Math.random() * 100,
      });
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - (S.last || now)) / 1000); S.last = now;
      S.fade += ((S.active ? 1 : 0) - S.fade) * Math.min(1, dt * (S.active ? 0.6 : 2.2));
      if (S.active) { S.spawn -= dt; if (S.spawn <= 0 && S.parts.length < 18) { spawn(); S.spawn = 0.55 + Math.random() * 0.4; } }
      ctx.clearRect(0, 0, cv.width, cv.height);
      const t = now / 1000;
      S.parts = S.parts.filter((p) => (p.age += dt) < p.life);
      for (const p of S.parts) {
        const u = p.age / p.life;
        // gentle curling drift (smooth, time-coherent)
        p.vx += Math.sin(t * 0.7 + p.seed) * 7 * dt * S.k;
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy *= 1 - 0.06 * dt; p.rot += p.vr * dt;
        const r = p.r + p.gr * p.age;
        const alpha = p.a * Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5) * (1 - u) * (1 - u) * S.fade;
        if (alpha < 0.003) continue;
        ctx.globalAlpha = alpha;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.drawImage(S.sprite!, -r, -r, r * 2, r * 2);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      const idle = !S.active && S.fade < 0.01;
      if (idle) { S.parts = []; ctx.clearRect(0, 0, cv.width, cv.height); }
      if (idle || !S.visible) { S.raf = 0; S.last = 0; return; }
      S.raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!S.raf && (S.active || S.fade > 0.01)) { measure(); S.raf = requestAnimationFrame(frame); } };
    (S as unknown as { kick: () => void }).kick = kick;
    kick();
    return () => { ro.disconnect(); io.disconnect(); if (S.raf) cancelAnimationFrame(S.raf); S.raf = 0; };
  }, [anchorSelector]);

  useEffect(() => {
    const S = st.current; S.active = active;
    (S as unknown as { kick?: () => void }).kick?.();
  }, [active]);

  return <canvas ref={ref} className="hero-smoke" aria-hidden="true" />;
}
