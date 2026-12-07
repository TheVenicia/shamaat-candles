import { memo, useId } from 'react';
import type { ProductArt } from '../types';

/**
 * Lightweight illustrated product art (inline SVG, ~2–4 KB each, crisp at any size).
 * Used until real product photos are uploaded from the admin panel.
 * The small flame is unlit by default and only fades in when the site is in Night Mode.
 */
function CandleArtImpl({ art, title }: { art: ProductArt; title: string }) {
  const id = useId().replace(/:/g, '');
  const g = (n: string) => `${id}-${n}`;
  const { shape, wax, accent, deco = 'none' } = art;

  const flame = (x: number, y: number, s = 1) => (
    <g className="ca-flame" transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="-9" rx="16" ry="20" fill={`url(#${g('fg')})`} />
      <path d="M0 2 C-4.6 0 -5.6 -6 -3 -10.5 C-1.6 -13.4 -0.4 -16 0.4 -19.5 C1.4 -16 3.2 -13.4 4 -10.5 C5.6 -6 4.6 0 0 2Z" fill="#FFA641" />
      <path d="M0 1.2 C-2.8 0 -3.2 -4.6 -1.6 -7.8 C-0.8 -9.6 0 -11 0.3 -13 C0.9 -11 1.8 -9.6 2.4 -7.8 C3.4 -4.6 2.8 0 0 1.2Z" fill="#FFE9A8" />
    </g>
  );
  const wick = (x: number, y: number, h = 9) => (
    <>
      <path d={`M${x} ${y} L${x + 0.5} ${y - h}`} stroke="#2A1E18" strokeWidth="1.6" strokeLinecap="round" />
      {flame(x + 0.5, y - h + 1.5, 0.9)}
    </>
  );

  const decoEl = (() => {
    switch (deco) {
      case 'lavender':
        return (
          <g>
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${148 + i * 9} 178) rotate(${-24 + i * 9})`}>
                <path d="M0 0 L0 -62" stroke="#7E8A66" strokeWidth="1.3" />
                {Array.from({ length: 9 }).map((_, k) => (
                  <ellipse key={k} cx={k % 2 ? 2.4 : -2.4} cy={-30 - k * 3.6} rx="2.6" ry="3.6" fill={k % 3 ? '#9C86C2' : '#8670B0'} />
                ))}
              </g>
            ))}
          </g>
        );
      case 'rose':
        return (
          <g transform="translate(156 168)">
            <circle r="15" fill="#D99AA0" />
            <path d="M-9 -2 C-6 -12 6 -12 9 -2 C5 -7 -5 -7 -9 -2Z" fill="#C7808A" />
            <path d="M-6 3 C-2 -6 6 -4 7 3 C3 0 -2 0 -6 3Z" fill="#B66F7A" />
            <ellipse cx="-20" cy="6" rx="9" ry="4.5" transform="rotate(-25 -20 6)" fill="#9DAA86" />
          </g>
        );
      case 'vanilla':
        return (
          <g>
            <path d="M136 182 C150 176 170 172 192 170" stroke="#3A2A20" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M138 186 C152 182 172 178 194 178" stroke="#4A3527" strokeWidth="2.6" strokeLinecap="round" fill="none" />
            <g transform="translate(160 162)">
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx="0" cy="-8" rx="4.6" ry="9" transform={`rotate(${a})`} fill="#FBF3DE" stroke="#E7D7B2" strokeWidth="0.6" />
              ))}
              <circle r="3" fill="#E8C86B" />
            </g>
          </g>
        );
      case 'wood':
        return (
          <g>
            <rect x="140" y="160" width="46" height="9" rx="2" fill="#8A6648" transform="rotate(-8 163 164)" />
            <rect x="146" y="171" width="44" height="8" rx="2" fill="#A07B59" transform="rotate(4 168 175)" />
          </g>
        );
      case 'leaf':
        return (
          <g>
            <path d="M150 182 Q160 140 176 112" stroke="#8B9475" strokeWidth="1.3" fill="none" />
            {[0, 1, 2, 3].map((i) => (
              <ellipse key={i} cx={156 + i * 5} cy={168 - i * 15} rx="6" ry="9.5" transform={`rotate(${i % 2 ? 35 : -30} ${156 + i * 5} ${168 - i * 15})`} fill="#A6AE90" />
            ))}
          </g>
        );
      default: return null;
    }
  })();

  const body = (() => {
    switch (shape) {
      case 'jar':
      case 'tumbler':
      case 'marble':
      case 'tin': {
        const w = shape === 'tumbler' ? 66 : 74; const top = shape === 'tin' ? 112 : 78; const x = 100 - w / 2;
        const glassy = shape === 'jar' || shape === 'tumbler';
        return (
          <g>
            <ellipse cx="100" cy="182" rx={w / 2 + 16} ry="7" fill="#5C4334" opacity="0.14" />
            <path d={`M${x} ${top} L${x} 172 Q${x} 182 ${x + 10} 182 L${x + w - 10} 182 Q${x + w} 182 ${x + w} 172 L${x + w} ${top}Z`}
              fill={shape === 'marble' ? `url(#${g('marble')})` : shape === 'tin' ? `url(#${g('tin')})` : wax} />
            {glassy && <path d={`M${x} ${top} L${x} 172 Q${x} 182 ${x + 10} 182 L${x + w - 10} 182 Q${x + w} 182 ${x + w} 172 L${x + w} ${top}Z`} fill={`url(#${g('glass')})`} stroke="#FFFFFF" strokeOpacity="0.7" />}
            {shape === 'marble' && (
              <g stroke={accent} strokeWidth="1.2" fill="none" opacity="0.8">
                <path d={`M${x} 110 C${x + 20} 120 ${x + 30} 104 ${x + 46} 132 S${x + 62} 150 ${x + w} 146`} />
                <path d={`M${x + 8} 168 C${x + 24} 152 ${x + 40} 160 ${x + 56} 140`} />
              </g>
            )}
            <ellipse cx="100" cy={top} rx={w / 2} ry="7" fill={shape === 'tin' ? '#C8B49A' : '#F2E9DC'} stroke={glassy ? '#FFFFFF' : accent} strokeOpacity="0.6" />
            <ellipse cx="100" cy={top + (glassy ? 9 : 2)} rx={w / 2 - 4} ry="5.5" fill={wax} stroke="#00000014" />
            {glassy && (
              <g>
                <rect x={100 - 20} y="122" width="40" height="34" rx="2.5" fill="#FBF7F1" stroke={accent} strokeWidth="0.8" />
                <path d="M100 129 C97 133 97.5 136 100 138 C102.5 136 103 133 100 129Z" fill="none" stroke={accent} strokeWidth="0.9" />
                <rect x="88" y="143" width="24" height="2" rx="1" fill={accent} opacity="0.6" />
                <rect x="92" y="148" width="16" height="1.6" rx="0.8" fill={accent} opacity="0.4" />
              </g>
            )}
            {shape === 'tin' && <rect x={x} y="132" width={w} height="22" fill="#F5EEE3" stroke={accent} strokeWidth="0.6" />}
            {wick(100, top + (glassy ? 9 : 2))}
          </g>
        );
      }
      case 'pillar':
      case 'ribbed': {
        const w = 52; const x = 100 - w / 2; const top = 70;
        return (
          <g>
            <ellipse cx="100" cy="182" rx="42" ry="7" fill="#5C4334" opacity="0.14" />
            <rect x={x} y={top} width={w} height={182 - top} rx="4" fill={`url(#${g('pillar')})`} />
            {shape === 'ribbed' && Array.from({ length: 7 }).map((_, i) => (
              <path key={i} d={`M${x + 4 + i * 7.4} ${top + 4} L${x + 4 + i * 7.4} 180`} stroke="#00000018" strokeWidth="2.6" />
            ))}
            <ellipse cx="100" cy={top} rx={w / 2} ry="6" fill={wax} stroke="#0000000f" />
            {wick(100, top)}
          </g>
        );
      }
      case 'bubble': {
        const balls: [number, number][] = [];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) balls.push([76 + c * 24, 160 - r * 24]);
        return (
          <g>
            <ellipse cx="100" cy="182" rx="50" ry="7" fill="#5C4334" opacity="0.14" />
            {balls.map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="14.5" fill={`url(#${g('ball')})`} />
            ))}
            {wick(100, 98, 8)}
          </g>
        );
      }
      case 'gift':
        return (
          <g>
            <ellipse cx="100" cy="182" rx="66" ry="8" fill="#5C4334" opacity="0.14" />
            <rect x="44" y="104" width="112" height="78" rx="4" fill="#EADBC6" stroke="#D2BEA2" />
            <rect x="40" y="94" width="120" height="18" rx="3" fill="#F1E5D4" stroke="#D2BEA2" />
            <rect x="94" y="94" width="12" height="88" fill={accent} opacity="0.85" />
            <path d="M100 94 C84 70 66 78 78 92 Z M100 94 C116 70 134 78 122 92 Z" fill={accent} opacity="0.9" />
            <rect x="122" y="60" width="26" height="34" rx="3" fill={wax} stroke="#FFFFFF" />
            <ellipse cx="135" cy="60" rx="13" ry="3.5" fill="#F7F0E5" />
            {wick(135, 60, 7)}
          </g>
        );
      case 'snuffer':
        return (
          <g>
            <ellipse cx="100" cy="176" rx="64" ry="12" fill="#E3D6C4" stroke="#CDBCA5" />
            <ellipse cx="100" cy="174" rx="58" ry="9" fill="#EFE5D7" />
            <path d="M48 160 L146 70" stroke={`url(#${g('gold')})`} strokeWidth="4.5" strokeLinecap="round" />
            <path d="M138 64 Q150 52 160 66 L152 82 Q142 78 138 64Z" fill={`url(#${g('gold')})`} />
            <path d="M60 168 L150 118" stroke={`url(#${g('gold')})`} strokeWidth="3" strokeLinecap="round" />
            <circle cx="62" cy="170" r="6" fill="none" stroke={`url(#${g('gold')})`} strokeWidth="2.4" />
            <circle cx="74" cy="168" r="6" fill="none" stroke={`url(#${g('gold')})`} strokeWidth="2.4" />
          </g>
        );
    }
  })();

  return (
    <svg className="ca" viewBox="0 0 200 200" role="img" aria-label={title} preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id={g('fg')}><stop offset="0" stopColor="#FFD58A" stopOpacity="0.8" /><stop offset="1" stopColor="#FFB547" stopOpacity="0" /></radialGradient>
        <linearGradient id={g('glass')} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" /><stop offset="0.18" stopColor="#fff" stopOpacity="0.1" />
          <stop offset="0.8" stopColor="#fff" stopOpacity="0.06" /><stop offset="1" stopColor="#fff" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id={g('pillar')} x1="0" x2="1">
          <stop offset="0" stopColor={wax} /><stop offset="0.4" stopColor="#FFFDF8" stopOpacity="0.9" /><stop offset="1" stopColor={wax} />
        </linearGradient>
        <radialGradient id={g('ball')} cx="0.38" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#FFFDF8" /><stop offset="0.7" stopColor={wax} /><stop offset="1" stopColor="#D9CAB4" />
        </radialGradient>
        <linearGradient id={g('marble')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#E7E1D8" /></linearGradient>
        <linearGradient id={g('tin')} x1="0" x2="1"><stop offset="0" stopColor="#B59E82" /><stop offset="0.5" stopColor="#E3D3BC" /><stop offset="1" stopColor="#A88F72" /></linearGradient>
        <linearGradient id={g('gold')} x1="0" x2="1"><stop offset="0" stopColor="#9C7742" /><stop offset="0.5" stopColor="#E3C58D" /><stop offset="1" stopColor="#A9824A" /></linearGradient>
      </defs>
      <ellipse cx="100" cy="186" rx="96" ry="12" fill="var(--art-surface)" />
      {decoEl}
      {body}
    </svg>
  );
}

export default memo(CandleArtImpl);
