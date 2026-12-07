import { useEffect, useState, type FormEvent } from 'react';
import { backend, DEMO_CREDENTIALS } from '../lib/backend';
import { useStore } from '../lib/store';
import { fmt } from '../lib/router';
import { GOVERNORATES } from '../data/seed';
import { Icon } from '../components/Icons';
import { ProductMedia } from '../components/ProductCard';
import type { Category, Order, OrderStatus, Product, StoreSettings } from '../types';

const STATUS: Record<OrderStatus, string> = {
  new: 'جديد', confirmed: 'مؤكَّد', preparing: 'قيد التجهيز', shipped: 'خرج للتوصيل', delivered: 'تم التسليم', cancelled: 'ملغي',
};

function DemoBanner() {
  return backend.mode === 'demo' ? (
    <div className="demo-banner" role="note">
      <Icon name="info" size={18} />
      <div>
        <strong>وضع تجريبي — غير آمن للإنتاج.</strong> البيانات محفوظة في هذا المتصفح فقط، والتحقق من كلمة المرور يتم داخل المتصفح.
        للتشغيل الفعلي يجب ربط Firebase Authentication و Firestore و Storage مع قواعد الأمان المرفقة (firestore.rules / storage.rules).
      </div>
    </div>
  ) : null;
}

export default function Admin() {
  const [authed, setAuthed] = useState(backend.isAdmin());
  return (
    <section className="section container page admin">
      <DemoBanner />
      {authed ? <Dashboard onOut={() => setAuthed(false)} /> : <Login onIn={() => setAuthed(true)} />}
    </section>
  );
}

function Login({ onIn }: { onIn: () => void }) {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setErr('');
    const r = await backend.signIn(email, pw);
    setBusy(false);
    if (r.ok) onIn(); else setErr(r.error ?? 'تعذر تسجيل الدخول');
  };
  return (
    <form className="card login" onSubmit={submit}>
      <h1>دخول المسؤول</h1>
      <div className="field"><label htmlFor="ad-email">البريد الإلكتروني</label><input id="ad-email" type="email" dir="ltr" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
      <div className="field"><label htmlFor="ad-pw">كلمة المرور</label><input id="ad-pw" type="password" dir="ltr" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} required /></div>
      {err && <p className="form-fail" role="alert">{err}</p>}
      <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'جارٍ التحقق…' : 'دخول'}</button>
      {backend.mode === 'demo' && (
        <p className="muted small">بيانات الوضع التجريبي: <span dir="ltr">{DEMO_CREDENTIALS.email}</span> / <span dir="ltr">{DEMO_CREDENTIALS.password}</span></p>
      )}
    </form>
  );
}

type Tab = 'orders' | 'products' | 'categories' | 'settings';

function Dashboard({ onOut }: { onOut: () => void }) {
  const [tab, setTab] = useState<Tab>('orders');
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => { if (msg) { const t = setTimeout(() => setMsg(null), 3200); return () => clearTimeout(t); } }, [msg]);
  const report = (r: { ok: boolean; persisted: boolean; error?: string }, okText: string) =>
    setMsg(!r.ok ? `⚠ ${r.error ?? 'فشلت العملية'}` : r.persisted ? okText : `⚠ ${r.error ?? 'تم التعديل لكن تعذر الحفظ الدائم'}`);

  return (
    <div className="dash">
      <div className="dash-hd">
        <h1>لوحة الإدارة</h1>
        <button className="btn btn-ghost btn-sm" onClick={async () => { await backend.signOut(); onOut(); }}><Icon name="logout" size={16} /> خروج</button>
      </div>
      <div className="tabs" role="tablist">
        {([['orders', 'الطلبات', 'box'], ['products', 'المنتجات', 'tag'], ['categories', 'التصنيفات', 'layout'], ['settings', 'الإعدادات والواجهة', 'settings']] as const).map(([k, l, i]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={`tab ${tab === k ? 'is-on' : ''}`} onClick={() => setTab(k)}><Icon name={i} size={16} /> {l}</button>
        ))}
      </div>
      {msg && <p className="admin-msg" role="status">{msg}</p>}
      {tab === 'orders' && <Orders report={report} />}
      {tab === 'products' && <Products report={report} />}
      {tab === 'categories' && <Categories report={report} />}
      {tab === 'settings' && <Settings report={report} />}
    </div>
  );
}

type Report = (r: { ok: boolean; persisted: boolean; error?: string }, okText: string) => void;

function Orders({ report }: { report: Report }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const load = async () => setOrders(await backend.listOrders());
  useEffect(() => { void load(); }, []);
  if (!orders.length) return <div className="empty boxed"><p>لا توجد طلبات بعد.</p></div>;
  return (
    <div className="table-wrap">
      <table className="tbl">
        <thead><tr><th>الطلب</th><th>العميل</th><th>العنوان</th><th>المنتجات</th><th>الإجمالي</th><th>الحالة</th></tr></thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td><strong dir="ltr">{o.id}</strong><br /><small className="muted">{new Date(o.createdAt).toLocaleString('ar-JO')}</small></td>
              <td>{o.customer.name}<br /><small dir="ltr">{o.customer.phone}</small></td>
              <td>{o.customer.governorate} — {o.customer.city}<br /><small className="muted">{o.customer.address}</small>{o.customer.notes && <><br /><small>📝 {o.customer.notes}</small></>}</td>
              <td>{o.items.map((i) => <div key={i.productId}>{i.name} × {i.qty}</div>)}</td>
              <td>{fmt(o.total)}</td>
              <td>
                <select aria-label={`حالة الطلب ${o.id}`} value={o.status} onChange={async (e) => { report(await backend.updateOrderStatus(o.id, e.target.value as OrderStatus), 'تم تحديث الحالة'); void load(); }}>
                  {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const blank = (cat: string): Product => ({
  id: '', name: '', short: '', description: '', notes: { top: '', heart: '', base: '' }, wax: 'شمع الصويا الطبيعي', size: '', burnHours: 40,
  price: 0, stock: 0, categoryId: cat, featured: false, art: { shape: 'jar', wax: '#F3E6CF', accent: '#B9925D', deco: 'none' }, images: [],
});

function Products({ report }: { report: Report }) {
  const { products, categories, refresh } = useStore();
  const [edit, setEdit] = useState<Product | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  return (
    <>
      <div className="row-gap"><button className="btn btn-primary btn-sm" onClick={() => setEdit(blank(categories[0]?.id ?? ''))}><Icon name="plus" size={16} /> منتج جديد</button></div>
      <div className="table-wrap">
        <table className="tbl">
          <thead><tr><th></th><th>المنتج</th><th>التصنيف</th><th>السعر</th><th>المخزون</th><th>مميز</th><th></th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td className="tbl-thumb"><ProductMedia p={p} /></td>
                <td><strong>{p.name}</strong><br /><small className="muted">{p.short}</small></td>
                <td>{categories.find((c) => c.id === p.categoryId)?.name ?? '—'}</td>
                <td>{fmt(p.price)}{p.compareAt ? <><br /><s className="muted">{fmt(p.compareAt)}</s></> : null}</td>
                <td>{p.stock}</td>
                <td>{p.featured ? '✓' : ''}</td>
                <td className="nowrap">
                  <button className="icon-btn" aria-label={`تعديل ${p.name}`} onClick={() => setEdit(structuredClone(p))}><Icon name="edit" size={18} /></button>
                  {pending === p.id ? (
                    <button className="btn btn-sm btn-danger" onClick={async () => { setPending(null); report(await backend.deleteProduct(p.id), 'تم حذف المنتج'); void refresh(); }}>تأكيد الحذف</button>
                  ) : (
                    <button className="icon-btn" aria-label={`حذف ${p.name}`} onClick={() => setPending(p.id)}><Icon name="trash" size={18} /></button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {edit && <ProductEditor p={edit} categories={categories} onClose={() => setEdit(null)} onSaved={async (r) => { report(r, 'تم حفظ المنتج'); if (r.ok) { setEdit(null); await refresh(); } }} />}
    </>
  );
}

function slug(s: string) {
  return s.trim().toLowerCase().replace(/[^\w؀-ۿ]+/g, '-').replace(/^-|-$/g, '') || 'p' + Date.now().toString(36);
}

function ProductEditor({ p, categories, onClose, onSaved }: { p: Product; categories: Category[]; onClose: () => void; onSaved: (r: { ok: boolean; persisted: boolean; error?: string }) => void }) {
  const [f, setF] = useState<Product>(p);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');
  const up = <K extends keyof Product>(k: K, v: Product[K]) => setF((x) => ({ ...x, [k]: v }));
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr('اسم المنتج مطلوب');
    if (!(f.price > 0)) return setErr('السعر يجب أن يكون أكبر من صفر');
    const out = { ...f, id: f.id || slug(f.name), compareAt: f.compareAt && f.compareAt > f.price ? f.compareAt : undefined };
    onSaved(await backend.saveProduct(out));
  };
  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    const urls: string[] = [];
    for (const file of Array.from(files).slice(0, 4)) {
      const r = await backend.uploadImage(file);
      if (r.ok && r.value) urls.push(r.value); else setErr(r.error ?? 'تعذر رفع الصورة');
    }
    setF((x) => ({ ...x, images: [...(x.images ?? []), ...urls] }));
    setUploading(false);
  };
  return (
    <div className="modal-scrim" onClick={onClose}>
      <form className="modal card" onClick={(e) => e.stopPropagation()} onSubmit={save} role="dialog" aria-modal="true" aria-label="تحرير المنتج">
        <div className="drawer-hd"><h2>{p.id ? 'تعديل المنتج' : 'منتج جديد'}</h2><button type="button" className="icon-btn" aria-label="إغلاق" onClick={onClose}><Icon name="x" /></button></div>
        <div className="modal-body">
          <div className="two">
            <div className="field"><label>اسم المنتج</label><input value={f.name} onChange={(e) => up('name', e.target.value)} /></div>
            <div className="field"><label>التصنيف</label><select value={f.categoryId} onChange={(e) => up('categoryId', e.target.value)}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          </div>
          <div className="field"><label>وصف مختصر (الرائحة)</label><input value={f.short} onChange={(e) => up('short', e.target.value)} /></div>
          <div className="field"><label>الوصف التفصيلي</label><textarea rows={3} value={f.description} onChange={(e) => up('description', e.target.value)} /></div>
          <div className="three">
            <div className="field"><label>النفحات العليا</label><input value={f.notes.top} onChange={(e) => up('notes', { ...f.notes, top: e.target.value })} /></div>
            <div className="field"><label>قلب العطر</label><input value={f.notes.heart} onChange={(e) => up('notes', { ...f.notes, heart: e.target.value })} /></div>
            <div className="field"><label>القاعدة</label><input value={f.notes.base} onChange={(e) => up('notes', { ...f.notes, base: e.target.value })} /></div>
          </div>
          <div className="three">
            <div className="field"><label>نوع الشمع</label><input value={f.wax} onChange={(e) => up('wax', e.target.value)} /></div>
            <div className="field"><label>الوزن / الحجم</label><input value={f.size} onChange={(e) => up('size', e.target.value)} /></div>
            <div className="field"><label>مدة الاحتراق (ساعة)</label><input type="number" min={0} value={f.burnHours} onChange={(e) => up('burnHours', +e.target.value)} /></div>
          </div>
          <div className="three">
            <div className="field"><label>السعر (د.أ)</label><input type="number" min={0} step="0.05" value={f.price} onChange={(e) => up('price', +e.target.value)} /></div>
            <div className="field"><label>السعر قبل الخصم (اختياري)</label><input type="number" min={0} step="0.05" value={f.compareAt ?? ''} onChange={(e) => up('compareAt', e.target.value ? +e.target.value : undefined)} /></div>
            <div className="field"><label>المخزون</label><input type="number" min={0} value={f.stock} onChange={(e) => up('stock', Math.max(0, Math.floor(+e.target.value)))} /></div>
          </div>
          <label className="check"><input type="checkbox" checked={f.featured} onChange={(e) => up('featured', e.target.checked)} /> عرض ضمن المنتجات المميزة</label>
          <div className="field">
            <label>صور المنتج</label>
            <div className="uploads">
              {(f.images ?? []).map((src, i) => (
                <div key={i} className="upl"><img src={src} alt="" /><button type="button" aria-label="حذف الصورة" onClick={() => up('images', f.images!.filter((_, j) => j !== i))}><Icon name="x" size={14} /></button></div>
              ))}
              <label className="upl add"><Icon name="image" /><span>{uploading ? 'جارٍ الرفع…' : 'رفع صور'}</span><input type="file" accept="image/*" multiple hidden onChange={(e) => onFiles(e.target.files)} /></label>
            </div>
            <small className="muted">بدون صور مرفوعة تُستخدم صورة المنتج الافتراضية. في الوضع التجريبي تُصغَّر الصور وتُحفظ في المتصفح.</small>
          </div>
          {err && <p className="form-fail" role="alert">{err}</p>}
        </div>
        <div className="modal-ft"><button type="button" className="btn btn-ghost" onClick={onClose}>إلغاء</button><button className="btn btn-primary">حفظ</button></div>
      </form>
    </div>
  );
}

function Categories({ report }: { report: Report }) {
  const { categories, products, refresh } = useStore();
  const [name, setName] = useState('');
  const [tag, setTag] = useState('');
  return (
    <>
      <form className="card inline-form" onSubmit={async (e) => {
        e.preventDefault(); if (!name.trim()) return;
        report(await backend.saveCategory({ id: slug(name), name: name.trim(), tagline: tag.trim(), art: { shape: 'jar', wax: '#EFE3D3', accent: '#B9925D' } }), 'تمت إضافة التصنيف');
        setName(''); setTag(''); void refresh();
      }}>
        <input placeholder="اسم التصنيف" aria-label="اسم التصنيف" value={name} onChange={(e) => setName(e.target.value)} />
        <input placeholder="وصف قصير" aria-label="وصف قصير" value={tag} onChange={(e) => setTag(e.target.value)} />
        <button className="btn btn-primary btn-sm"><Icon name="plus" size={16} /> إضافة</button>
      </form>
      <div className="table-wrap">
        <table className="tbl">
          <thead><tr><th>التصنيف</th><th>الوصف</th><th>عدد المنتجات</th><th></th></tr></thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td><input aria-label="اسم التصنيف" defaultValue={c.name} onBlur={async (e) => { if (e.target.value !== c.name) { report(await backend.saveCategory({ ...c, name: e.target.value }), 'تم الحفظ'); void refresh(); } }} /></td>
                <td><input aria-label="وصف التصنيف" defaultValue={c.tagline} onBlur={async (e) => { if (e.target.value !== c.tagline) { report(await backend.saveCategory({ ...c, tagline: e.target.value }), 'تم الحفظ'); void refresh(); } }} /></td>
                <td>{products.filter((p) => p.categoryId === c.id).length}</td>
                <td><button className="icon-btn" aria-label={`حذف ${c.name}`} onClick={async () => { report(await backend.deleteCategory(c.id), 'تم حذف التصنيف'); void refresh(); }}><Icon name="trash" size={18} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Settings({ report }: { report: Report }) {
  const { settings, refresh } = useStore();
  const [s, setS] = useState<StoreSettings>(settings);
  const up = <K extends keyof StoreSettings>(k: K, v: StoreSettings[K]) => setS((x) => ({ ...x, [k]: v }));
  return (
    <form className="card settings" onSubmit={async (e) => { e.preventDefault(); report(await backend.saveSettings(s), 'تم حفظ الإعدادات'); void refresh(); }}>
      <h2>الواجهة الرئيسية (البانر)</h2>
      <div className="field"><label>العنوان الرئيسي</label><input value={s.heroTitle} onChange={(e) => up('heroTitle', e.target.value)} /></div>
      <div className="field"><label>النص الفرعي</label><textarea rows={2} value={s.heroSubtitle} onChange={(e) => up('heroSubtitle', e.target.value)} /></div>
      <div className="two">
        <div className="field"><label>نص الزر</label><input value={s.heroCta} onChange={(e) => up('heroCta', e.target.value)} /></div>
        <div className="field"><label>شريط الإعلان العلوي</label><input value={s.announcement} onChange={(e) => up('announcement', e.target.value)} /></div>
      </div>
      <h2>المتجر</h2>
      <div className="two">
        <div className="field"><label>اسم المتجر</label><input value={s.storeName} onChange={(e) => up('storeName', e.target.value)} /></div>
        <div className="field"><label>رقم واتساب للتواصل</label><input dir="ltr" value={s.whatsapp} onChange={(e) => up('whatsapp', e.target.value)} placeholder="07XXXXXXXX" /></div>
      </div>
      <h2>رسوم التوصيل (د.أ)</h2>
      <div className="fees">
        {GOVERNORATES.map((g) => (
          <label key={g} className="fee"><span>{g}</span><input type="number" min={0} step="0.5" value={s.deliveryFees[g] ?? 0} onChange={(e) => up('deliveryFees', { ...s.deliveryFees, [g]: +e.target.value })} /></label>
        ))}
      </div>
      <div className="field narrow-field"><label>توصيل مجاني للطلبات فوق (0 = معطّل)</label><input type="number" min={0} value={s.freeDeliveryOver} onChange={(e) => up('freeDeliveryOver', +e.target.value)} /></div>
      <div className="row-gap">
        <button className="btn btn-primary">حفظ الإعدادات</button>
        {backend.mode === 'demo' && <button type="button" className="btn btn-ghost" onClick={() => { backend.resetDemo(); void refresh(); location.reload(); }}>إعادة ضبط البيانات التجريبية</button>}
      </div>
    </form>
  );
}
