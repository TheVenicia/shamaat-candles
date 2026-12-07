import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Icon } from './Icons';
import ThemeToggle from './ThemeToggle';
import { useCart } from '../lib/cart';
import { useStore } from '../lib/store';
import { go, setSearchQuery, type Route } from '../lib/router';

export function Logo({ compact = false }: { compact?: boolean }) {
  const { settings } = useStore();
  return (
    <a href="#home" className="logo" aria-label={`${settings.storeName} — الصفحة الرئيسية`}>
      <svg viewBox="0 0 48 48" width="42" height="42" aria-hidden="true" className="logo-mark">
        <path d="M24 6 C19 13 18 19 24 24 C30 19 29 13 24 6Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M24 13 C22 16.5 22 19 24 21 C26 19 26 16.5 24 13Z" fill="currentColor" opacity="0.55" />
        <path d="M8 30 C14 26 19 27 24 31 C29 27 34 26 40 30" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M11 35 C17 40 31 40 37 35" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
      {!compact && (
        <span className="logo-text">
          <strong>{settings.storeName}</strong>
          <small>بوتيك الشموع الفاخرة</small>
        </span>
      )}
    </a>
  );
}

const NAV: { href: string; label: string; key: string }[] = [
  { href: '#home', label: 'الرئيسية', key: 'home' },
  { href: '#shop', label: 'جميع المنتجات', key: 'shop' },
  { href: '#categories', label: 'التصنيفات', key: 'categories' },
  { href: '#gifts', label: 'مجموعات الهدايا', key: 'gifts' },
  { href: '#offers', label: 'العروض', key: 'offers' },
  { href: '#about', label: 'من نحن', key: 'about' },
  { href: '#contact', label: 'تواصل معنا', key: 'contact' },
];

function activeKey(route: Route): string {
  if (route.name === 'shop') return route.offers ? 'offers' : route.category === 'gifts' ? 'gifts' : route.category ? 'categories' : 'shop';
  return route.name;
}

export default function Header({ route }: { route: Route }) {
  const { count, setOpen, wishlist } = useCart();
  const { categories, settings } = useStore();
  const [menu, setMenu] = useState(false);
  const [drop, setDrop] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const dropRef = useRef<HTMLLIElement>(null);
  const act = activeKey(route);

  useEffect(() => {
    const on = () => setScrolled(scrollY > 8);
    on(); addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setMenu(false); setDrop(false); }, [route]);
  useEffect(() => {
    document.body.classList.toggle('no-scroll', menu);
  }, [menu]);
  useEffect(() => {
    if (!drop) return;
    const on = (e: MouseEvent) => { if (!dropRef.current?.contains(e.target as Node)) setDrop(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setDrop(false); };
    addEventListener('mousedown', on); addEventListener('keydown', key);
    return () => { removeEventListener('mousedown', on); removeEventListener('keydown', key); };
  }, [drop]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSearchQuery(q.trim());
    setSearchOpen(false);
    go('search');
  };

  return (
    <>
      {settings.announcement && <div className="announce">{settings.announcement}</div>}
      <header className={`hdr ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="hdr-in container">
          <button className="icon-btn only-mobile" aria-label="فتح القائمة" aria-expanded={menu} onClick={() => setMenu(true)}>
            <Icon name="menu" />
          </button>
          <Logo />
          <nav className="nav only-desktop" aria-label="القائمة الرئيسية">
            <ul>
              {NAV.map((n) => n.key === 'categories' ? (
                <li key={n.key} ref={dropRef} className="has-drop">
                  <button className={`nav-link ${act === 'categories' ? 'is-active' : ''}`} aria-expanded={drop} aria-haspopup="true" onClick={() => setDrop((d) => !d)}>
                    {n.label} <Icon name="chevron" size={14} />
                  </button>
                  <div className={`drop ${drop ? 'is-open' : ''}`} role="menu">
                    {categories.map((c) => (
                      <a key={c.id} role="menuitem" href={`#category-${c.id}`} onClick={() => setDrop(false)}>{c.name}</a>
                    ))}
                  </div>
                </li>
              ) : (
                <li key={n.key}><a className={`nav-link ${act === n.key ? 'is-active' : ''}`} href={n.href} aria-current={act === n.key ? 'page' : undefined}>{n.label}</a></li>
              ))}
            </ul>
          </nav>
          <div className="hdr-actions">
            <form className={`search ${searchOpen ? 'is-open' : ''}`} role="search" onSubmit={submit}>
              <label className="sr-only" htmlFor="site-search">ابحث في المتجر</label>
              <input id="site-search" type="search" placeholder="ابحثي عن شمعتكِ…" value={q} onChange={(e) => setQ(e.target.value)} />
              <button type="submit" className="icon-btn" aria-label="بحث"><Icon name="search" size={18} /></button>
            </form>
            <button className="icon-btn search-trigger" aria-label="فتح البحث" onClick={() => setSearchOpen((s) => !s)}><Icon name="search" /></button>
            <a className="icon-btn hide-xs" href="#wishlist" aria-label={`المفضلة (${wishlist.length})`}>
              <Icon name="heart" />{wishlist.length > 0 && <span className="badge">{wishlist.length}</span>}
            </a>
            <a className="icon-btn hide-xs" href="#account" aria-label="حسابي"><Icon name="user" /></a>
            <button className="icon-btn" aria-label={`سلة التسوق (${count})`} onClick={() => setOpen(true)} data-testid="cart-button">
              <Icon name="bag" />{count > 0 && <span className="badge" data-testid="cart-count">{count}</span>}
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* mobile navigation */}
      <div className={`mnav-scrim ${menu ? 'is-open' : ''}`} onClick={() => setMenu(false)} aria-hidden="true" />
      <aside className={`mnav ${menu ? 'is-open' : ''}`} aria-label="قائمة الجوال" aria-hidden={!menu} inert={!menu}>
        <div className="mnav-top">
          <Logo />
          <button className="icon-btn" aria-label="إغلاق القائمة" onClick={() => setMenu(false)}><Icon name="x" /></button>
        </div>
        <nav>
          {NAV.filter((n) => n.key !== 'categories').map((n) => (
            <a key={n.key} href={n.href} className={act === n.key ? 'is-active' : ''}>{n.label}</a>
          ))}
          <p className="mnav-h">التصنيفات</p>
          {categories.map((c) => <a key={c.id} className="sub" href={`#category-${c.id}`}>{c.name}</a>)}
          <p className="mnav-h">حسابي</p>
          <a className="sub" href="#wishlist">المفضلة ({wishlist.length})</a>
          <a className="sub" href="#account">الحساب</a>
        </nav>
      </aside>
    </>
  );
}
