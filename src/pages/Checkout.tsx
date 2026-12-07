import { useState, type FormEvent, type ReactElement } from 'react';
import { useCart } from '../lib/cart';
import { useStore } from '../lib/store';
import { backend } from '../lib/backend';
import { fmt } from '../lib/router';
import { GOVERNORATES } from '../data/seed';
import { Icon } from '../components/Icons';
import { ProductMedia } from '../components/ProductCard';
import type { Order } from '../types';

const PHONE_RE = /^(?:\+?962|00962|0)?7[789]\d{7}$/;
export function normalizePhone(v: string) {
  const d = v.replace(/[\s-()]/g, '').replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)));
  if (!PHONE_RE.test(d)) return null;
  return '07' + d.slice(-8);
}

interface Form { name: string; phone: string; governorate: string; city: string; address: string; notes: string }
const empty: Form = { name: '', phone: '', governorate: '', city: '', address: '', notes: '' };

export default function Checkout() {
  const { rows, subtotal, clear } = useCart();
  const { settings, refresh } = useStore();
  const [f, setF] = useState<Form>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState<string | null>(null);
  const [done, setDone] = useState<Order | null>(null);

  const fee = f.governorate ? (settings.freeDeliveryOver > 0 && subtotal >= settings.freeDeliveryOver ? 0 : settings.deliveryFees[f.governorate] ?? 0) : null;
  const total = +(subtotal + (fee ?? 0)).toFixed(3);
  const set = (k: keyof Form) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }));

  const validate = () => {
    const e: typeof errors = {};
    if (f.name.trim().length < 3) e.name = 'يرجى إدخال الاسم الكامل';
    if (!normalizePhone(f.phone)) e.phone = 'رقم جوال أردني غير صحيح (مثال: 0791234567)';
    if (!f.governorate) e.governorate = 'اختاري المحافظة';
    if (f.city.trim().length < 2) e.city = 'أدخل المدينة أو المنطقة';
    if (f.address.trim().length < 6) e.address = 'أدخل عنوانًا تفصيليًا (الشارع، رقم البناية، معلم قريب)';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    setFail(null);
    if (!validate()) {
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    setBusy(true);
    const res = await backend.createOrder({
      customer: { name: f.name.trim(), phone: normalizePhone(f.phone)!, governorate: f.governorate, city: f.city.trim(), address: f.address.trim(), notes: f.notes.trim() || undefined },
      items: rows.map((r) => ({ productId: r.product.id, name: r.product.name, unitPrice: r.product.price, qty: r.qty })),
      subtotal, delivery: fee ?? 0, total,
    });
    setBusy(false);
    if (res.ok && res.persisted && res.value) {
      setDone(res.value); clear(); await refresh(); scrollTo({ top: 0 });
    } else {
      setFail(res.error ?? 'تعذر إرسال الطلب، لم يتم حفظ أي طلب. حاول مرة أخرى.');
    }
  };

  if (done) {
    return (
      <section className="section container page narrow" aria-live="polite">
        <div className="confirm" data-testid="order-confirmation">
          <span className="confirm-ic"><Icon name="check" size={30} /></span>
          <h1>تم استلام طلبك</h1>
          <p>رقم الطلب: <strong dir="ltr">{done.id}</strong></p>
          {backend.mode === 'demo' && (
            <p className="demo-note"><Icon name="info" size={16} /> وضع تجريبي: حُفظ هذا الطلب في متصفحك فقط ولن يصل إلى المتجر. اربط Firebase لاستقبال الطلبات فعليًا.</p>
          )}
          <table className="sum-table">
            <tbody>
              {done.items.map((i) => <tr key={i.productId}><td>{i.name} × {i.qty}</td><td>{fmt(+(i.unitPrice * i.qty).toFixed(3))}</td></tr>)}
              <tr><td>التوصيل ({done.customer.governorate})</td><td>{done.delivery ? fmt(done.delivery) : 'مجاني'}</td></tr>
              <tr className="tot"><td>الإجمالي (الدفع عند الاستلام)</td><td>{fmt(done.total)}</td></tr>
            </tbody>
          </table>
          <a href="#shop" className="btn btn-primary">متابعة التسوق</a>
        </div>
      </section>
    );
  }

  if (!rows.length) {
    return (
      <section className="section container page narrow">
        <div className="empty boxed">
          <p>سلّتكِ فارغة، لا يوجد ما يمكن طلبه بعد.</p>
          <a className="btn btn-primary" href="#shop">تصفّحي المنتجات</a>
        </div>
      </section>
    );
  }

  const field = (k: keyof Form, label: string, input: ReactElement) => (
    <div className={`field ${errors[k] ? 'has-err' : ''}`}>
      <label htmlFor={`co-${k}`}>{label}</label>
      {input}
      {errors[k] && <small className="err" id={`co-${k}-err`}>{errors[k]}</small>}
    </div>
  );
  const a11y = (k: keyof Form) => ({ id: `co-${k}`, 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `co-${k}-err` : undefined });

  return (
    <section className="section container page">
      <nav className="crumbs" aria-label="مسار التنقل"><a href="#home">الرئيسية</a><span>/</span><span aria-current="page">إتمام الطلب</span></nav>
      <h1 className="page-title">إتمام الطلب</h1>
      {backend.mode === 'demo' && <p className="demo-note"><Icon name="info" size={16} /> المتجر يعمل حاليًا في وضع تجريبي — الطلبات تُحفظ في هذا المتصفح فقط.</p>}
      <div className="checkout">
        <form className="co-form card" onSubmit={submit} noValidate>
          <h2>بيانات التوصيل</h2>
          {field('name', 'الاسم الكامل', <input {...a11y('name')} autoComplete="name" value={f.name} onChange={set('name')} />)}
          {field('phone', 'رقم الجوال', <input {...a11y('phone')} type="tel" inputMode="tel" dir="ltr" placeholder="07XXXXXXXX" autoComplete="tel" value={f.phone} onChange={set('phone')} />)}
          <div className="two">
            {field('governorate', 'المحافظة', (
              <select {...a11y('governorate')} value={f.governorate} onChange={set('governorate')}>
                <option value="">اختاري المحافظة</option>
                {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            ))}
            {field('city', 'المدينة / المنطقة', <input {...a11y('city')} autoComplete="address-level2" value={f.city} onChange={set('city')} />)}
          </div>
          {field('address', 'العنوان التفصيلي', <textarea {...a11y('address')} rows={3} autoComplete="street-address" value={f.address} onChange={set('address')} />)}
          <div className="field">
            <label htmlFor="co-notes">ملاحظات الطلب <span className="muted">(اختياري)</span></label>
            <textarea id="co-notes" rows={2} value={f.notes} onChange={set('notes')} placeholder="مثال: تغليف هدية، وقت التوصيل المفضل…" />
          </div>
          <div className="pay-method"><Icon name="shield" size={18} /> طريقة الدفع: <strong>نقدًا عند الاستلام</strong></div>
          {fail && <p className="form-fail" role="alert">{fail}</p>}
          <button className="btn btn-primary btn-lg btn-block" disabled={busy} data-testid="place-order">{busy ? 'جارٍ إرسال الطلب…' : `تأكيد الطلب — ${fmt(total)}`}</button>
        </form>

        <aside className="co-summary card" aria-label="ملخص الطلب">
          <h2>ملخص الطلب</h2>
          <ul className="co-lines">
            {rows.map((r) => (
              <li key={r.product.id}>
                <div className="co-thumb"><ProductMedia p={r.product} /><span>{r.qty}</span></div>
                <div className="co-name"><strong>{r.product.name}</strong><small className="muted">{fmt(r.product.price)} × {r.qty}</small></div>
                <span>{fmt(r.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="sum-row"><span>المجموع الفرعي</span><span>{fmt(subtotal)}</span></div>
          <div className="sum-row"><span>التوصيل</span><span>{fee === null ? 'اختاري المحافظة' : fee === 0 ? 'مجاني' : fmt(fee)}</span></div>
          <div className="sum-row tot"><span>الإجمالي</span><strong data-testid="checkout-total">{fmt(total)}</strong></div>
        </aside>
      </div>
    </section>
  );
}
