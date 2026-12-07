import { useEffect, useRef } from 'react';
import { useCart } from '../lib/cart';
import { useStore } from '../lib/store';
import { fmt, go } from '../lib/router';
import { Icon } from './Icons';
import { ProductMedia } from './ProductCard';

export function QtyStepper({ value, max, onChange, label }: { value: number; max: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="qty" role="group" aria-label={`الكمية — ${label}`}>
      <button type="button" aria-label="زيادة الكمية" disabled={value >= max} onClick={() => onChange(value + 1)}><Icon name="plus" size={14} /></button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label="إنقاص الكمية" disabled={value <= 1} onClick={() => onChange(value - 1)}><Icon name="minus" size={14} /></button>
    </div>
  );
}

export default function CartDrawer() {
  const { rows, open, setOpen, setQty, remove, subtotal, count } = useCart();
  const { settings } = useStore();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.body.classList.toggle('no-scroll', open);
    if (open) setTimeout(() => closeRef.current?.focus(), 60);
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    if (open) addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [open, setOpen]);

  const remaining = settings.freeDeliveryOver > 0 ? settings.freeDeliveryOver - subtotal : 0;

  return (
    <>
      <div className={`scrim ${open ? 'is-open' : ''}`} onClick={() => setOpen(false)} aria-hidden="true" />
      <aside className={`drawer ${open ? 'is-open' : ''}`} role="dialog" aria-modal="true" aria-label="سلة التسوق" aria-hidden={!open} inert={!open} data-testid="cart-drawer">
        <div className="drawer-hd">
          <h2>سلة التسوق <small>({count})</small></h2>
          <button ref={closeRef} className="icon-btn" aria-label="إغلاق السلة" onClick={() => setOpen(false)}><Icon name="x" /></button>
        </div>
        {rows.length === 0 ? (
          <div className="empty">
            <svg viewBox="0 0 120 120" width="110" height="110" aria-hidden="true">
              <ellipse cx="60" cy="104" rx="40" ry="6" fill="currentColor" opacity="0.08" />
              <rect x="38" y="44" width="44" height="58" rx="6" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.5" />
              <ellipse cx="60" cy="44" rx="22" ry="5" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.5" />
              <path d="M60 44 L60 34" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
            </svg>
            <p>سلّتكِ فارغة حاليًا</p>
            <small>اكتشفي شموعنا واختاري ما يناسب أمسياتكِ.</small>
            <button className="btn btn-primary" onClick={() => { setOpen(false); go('shop'); }}>تصفّحي المنتجات</button>
          </div>
        ) : (
          <>
            <ul className="lines">
              {rows.map(({ product: p, qty, lineTotal }) => (
                <li key={p.id} className="line" data-testid="cart-line">
                  <a href={`#product-${p.id}`} className="line-media" onClick={() => setOpen(false)}><ProductMedia p={p} /></a>
                  <div className="line-info">
                    <a href={`#product-${p.id}`} onClick={() => setOpen(false)}><strong>{p.name}</strong></a>
                    <span className="muted">{fmt(p.price)} للقطعة</span>
                    <div className="line-row">
                      <QtyStepper value={qty} max={p.stock} label={p.name} onChange={(n) => setQty(p.id, n)} />
                      <span className="line-total" data-testid="line-total">{fmt(lineTotal)}</span>
                    </div>
                  </div>
                  <button className="icon-btn line-rm" aria-label={`حذف ${p.name} من السلة`} onClick={() => remove(p.id)}><Icon name="trash" size={18} /></button>
                </li>
              ))}
            </ul>
            <div className="drawer-ft">
              {settings.freeDeliveryOver > 0 && (
                <p className="free-note">{remaining > 0 ? <>أضيفي {fmt(+remaining.toFixed(2))} للحصول على توصيل مجاني</> : <>طلبك مؤهل للتوصيل المجاني ✓</>}</p>
              )}
              <div className="sum-row"><span>المجموع الفرعي</span><strong data-testid="cart-subtotal">{fmt(subtotal)}</strong></div>
              <p className="muted small">تُحسب رسوم التوصيل حسب المحافظة عند إتمام الطلب.</p>
              <button className="btn btn-primary btn-block" onClick={() => { setOpen(false); go('checkout'); }}>متابعة الطلب</button>
              <button className="btn btn-ghost btn-block" onClick={() => setOpen(false)}>متابعة التسوق</button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
