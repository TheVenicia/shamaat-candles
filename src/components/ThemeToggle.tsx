import { useTheme } from '../lib/theme';

export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const night = theme === 'dark';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={night}
      aria-label={night ? 'الوضع الليلي مفعّل — اضغط لإطفاء الشمعة والعودة للوضع النهاري' : 'الوضع النهاري — اضغط لإشعال الشمعة وتفعيل الوضع الليلي'}
      title={night ? 'إطفاء الشمعة' : 'إشعال الشمعة'}
      className={`tt ${night ? 'is-night' : ''}`}
      onClick={toggle}
      data-testid="theme-toggle"
    >
      <span className="tt-track" aria-hidden="true">
        <svg className="tt-sun" viewBox="0 0 24 24" width="13" height="13"><circle cx="12" cy="12" r="4" fill="currentColor" /><g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M12 2.5v2.2" transform={`rotate(${a} 12 12)`} />)}</g></svg>
        <svg className="tt-moon" viewBox="0 0 24 24" width="13" height="13"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor" /></svg>
        <span className="tt-knob">
          <svg viewBox="0 0 24 32" width="18" height="24">
            <defs>
              <radialGradient id="tt-g"><stop offset="0" stopColor="#FFD58A" stopOpacity="0.9" /><stop offset="1" stopColor="#FFB547" stopOpacity="0" /></radialGradient>
            </defs>
            <g className="tt-flame">
              <circle cx="12" cy="8" r="7" fill="url(#tt-g)" />
              <path d="M12 13 C9.6 12 9 9.4 10.4 7 C11.2 5.6 11.7 4.4 12 2.6 C12.5 4.4 13.3 5.6 14 7 C15.2 9.4 14.4 12 12 13Z" fill="#FFA641" />
              <path d="M12 12.4 C10.8 11.8 10.6 10 11.4 8.6 C11.7 8 12 7.4 12.1 6.6 C12.4 7.4 12.8 8 13 8.6 C13.6 10 13.2 11.8 12 12.4Z" fill="#FFF0BC" />
            </g>
            <path d="M12 15.4 L12 12.6" stroke="#2A1E18" strokeWidth="1.2" strokeLinecap="round" />
            <rect x="6.5" y="15" width="11" height="14" rx="2" className="tt-wax" />
            <ellipse cx="12" cy="15.2" rx="5.5" ry="1.4" fill="#FBF6EE" />
          </svg>
        </span>
      </span>
    </button>
  );
}
