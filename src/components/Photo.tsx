import { PHOTOS } from '../data/photos';

/**
 * Day/night photo pair from public/images (flames digitally removed in both),
 * with live candle flames + rising smoke drawn on the photographed wicks.
 *
 * The overlay SVG uses the photo's own pixel coordinates and the same framing as
 * the image (`object-fit: cover` ≙ `preserveAspectRatio="xMidYMid slice"`), so the
 * flames stay on the wicks at every card size. Day: candles unlit. Night: they
 * ignite (CSS transition) and flicker/sway with layered CSS animations.
 */
export default function Photo({ k, alt, eager = false, className = '' }: { k: string; alt: string; eager?: boolean; className?: string }) {
  const load = eager ? 'eager' : 'lazy';
  const meta = PHOTOS[k];
  return (
    <span className={`photo ${className}`}>
      <img className="ph-day" src={`images/${k}-day.webp`} alt={alt} loading={load} decoding="async" draggable={false} />
      <img className="ph-night" src={`images/${k}-night.webp`} alt="" aria-hidden="true" loading={load} decoding="async" draggable={false} />
      {meta && meta.flames.length > 0 && (
        <svg className="live-flames" viewBox={`0 0 ${meta.w} ${meta.h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {meta.flames.map((f, i) => {
            const s = f.h / 80;
            const seed = (f.x * 7 + f.y * 13 + i * 31) % 17;
            return (
              <g key={i} transform={`translate(${f.x} ${f.y + 1}) scale(${s.toFixed(3)})`}>
                <g className="lf-smoke" style={{ animationDelay: `${-seed * 0.37}s` }}>
                  <use href="#lf-smoke" />
                </g>
                <g className="lf">
                  <use href="#lf-glow" className="lf-glow" style={{ animationDelay: `${-seed * 0.23}s` }} />
                  <g className="lf-sway" style={{ animationDelay: `${-seed * 0.41}s`, animationDuration: `${2.9 + (seed % 5) * 0.23}s` }}>
                    <g className="lf-flick" style={{ animationDelay: `${-seed * 0.29}s`, animationDuration: `${1.7 + (seed % 4) * 0.19}s` }}>
                      <use href="#lf-flame" />
                    </g>
                  </g>
                </g>
              </g>
            );
          })}
        </svg>
      )}
    </span>
  );
}

/** Shared flame + smoke artwork, rendered once in the page (see App). Base of the flame at (0,0), height 80. */
export function FlameDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="lfg-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFE3A0" stopOpacity="0.75" />
          <stop offset="0.35" stopColor="#FFB547" stopOpacity="0.28" />
          <stop offset="1" stopColor="#FF8A2B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lfg-outer" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FF9B3D" stopOpacity="0.35" />
          <stop offset="0.1" stopColor="#FFAE45" stopOpacity="0.95" />
          <stop offset="0.6" stopColor="#FFA236" />
          <stop offset="0.86" stopColor="#FF8A2A" stopOpacity="0.85" />
          <stop offset="1" stopColor="#F2661F" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="lfg-mid" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FFE07A" stopOpacity="0.3" />
          <stop offset="0.15" stopColor="#FFE58C" />
          <stop offset="0.75" stopColor="#FFD460" />
          <stop offset="1" stopColor="#FFBF45" stopOpacity="0.4" />
        </linearGradient>
        <radialGradient id="lfg-core" cx="0.5" cy="0.6" r="0.62">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.55" stopColor="#FFFDF2" />
          <stop offset="0.85" stopColor="#FFF4CC" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFE9A6" stopOpacity="0.4" />
        </radialGradient>
        <radialGradient id="lfg-blue" cx="0.5" cy="0.62" r="0.5">
          <stop offset="0" stopColor="#3A2A40" stopOpacity="0.2" />
          <stop offset="0.55" stopColor="#5C7BFF" stopOpacity="0.55" />
          <stop offset="1" stopColor="#5C7BFF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lfg-smoke" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#F1E2D0" stopOpacity="0.7" />
          <stop offset="1" stopColor="#EAD8C2" stopOpacity="0" />
        </radialGradient>
        <filter id="lff-soft" x="-60%" y="-30%" width="220%" height="160%"><feGaussianBlur stdDeviation="1.5" /></filter>
        <filter id="lff-soft2" x="-60%" y="-30%" width="220%" height="160%"><feGaussianBlur stdDeviation="0.9" /></filter>

        <ellipse id="lf-glow" cx="0" cy="-34" rx="44" ry="58" fill="url(#lfg-glow)" />
        <g id="lf-flame">
          <path d="M0 3C-15.3 2.5-18.5-20.8-10.9-43.2C-5.6-62.4-1.2-74.4 0.4-80C1.9-74.4 5.9-62.4 10.9-43.2C18.5-20.8 15.3 2.5 0 3Z" fill="url(#lfg-outer)" filter="url(#lff-soft)" />
          <path d="M0 2.6C-12.8 2.1-15.4-18.7-9.2-38.9C-4.6-56.2-1-67-0.3-72C1.2-67 4.9-56.2 9.2-38.9C15.4-18.7 12.8 2.1 0 2.6Z" fill="url(#lfg-mid)" filter="url(#lff-soft2)" />
          <path d="M0 1.2C-9.6 0.8-11.6-15-6.9-30.3C-3.4-43.7-0.8-52.2-0.1-57.6C0.9-52.2 3.6-43.7 6.9-30.3C11.6-15 9.6 0.8 0 1.2Z" fill="url(#lfg-core)" filter="url(#lff-soft2)" />
          <ellipse cx="0" cy="-2.5" rx="7.5" ry="5.5" fill="url(#lfg-blue)" opacity="0.5" />
          {/* the real photographed wick shows through the flame base; only its glowing tip is added */}
          <circle cx="0.6" cy="-4" r="1.5" fill="#FF7A22" opacity="0.7" filter="url(#lff-soft2)" />
        </g>
        <g id="lf-smoke">
          <circle className="lfs lfs1" cx="0" cy="-74" r="8" fill="url(#lfg-smoke)" />
          <circle className="lfs lfs2" cx="0" cy="-74" r="8" fill="url(#lfg-smoke)" />
          <circle className="lfs lfs3" cx="0" cy="-74" r="8" fill="url(#lfg-smoke)" />
        </g>
      </defs>
    </svg>
  );
}
