import { useEffect, useState } from 'react';
import { useStore } from '../lib/store';
import { useCart } from '../lib/cart';
import { fmt } from '../lib/router';
import CandleArt from '../components/CandleArt';
import Photo from '../components/Photo';
import ProductCard, { StockBadge } from '../components/ProductCard';
import { QtyStepper } from '../components/CartDrawer';
import { Icon } from '../components/Icons';

export default function ProductPage({ id }: { id: string }) {
  const { products, categories, loading, settings } = useStore();
  const { add, wishlist, toggleWish, setOpen } = useCart();
  const p = products.find((x) => x.id === id);
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);

  useEffect(() => { setQty(1); setImg(0); }, [id]);

  // Page meta + Product structured data (only emitted for a real product record).
  useEffect(() => {
    if (!p) return;
    const prevTitle = document.title;
    document.title = `${p.name} | ${settings.storeName}`;
    const s = document.createElement('script');
    s.type = 'application/ld+json'; s.id = 'ld-product';
    s.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.description,
      brand: { '@type': 'Brand', name: settings.storeName },
      offers: { '@type': 'Offer', priceCurrency: 'JOD', price: p.price, availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' },
    });
    document.head.appendChild(s);
    return () => { document.title = prevTitle; s.remove(); };
  }, [p, settings.storeName]);

  if (!p) {
    return (
      <section className="section container page">
        <div className="empty boxed">
          <p>{loading ? 'جارٍ التحميل…' : 'المنتج غير موجود.'}</p>
          <a className="btn btn-primary" href="#shop">العودة إلى المتجر</a>
        </div>
      </section>
    );
  }

  const cat = categories.find((c) => c.id === p.categoryId);
  const related = products.filter((x) => x.id !== p.id && x.categoryId === p.categoryId).concat(products.filter((x) => x.id !== p.id && x.categoryId !== p.categoryId)).slice(0, 4);
  const views = p.images?.length ? p.images : null;
  const hasThumbs = views ? views.length > 1 : !p.photo;
  const wished = wishlist.includes(p.id);
  const sale = p.compareAt && p.compareAt > p.price;

  return (
    <>
      <section className="section container page">
        <nav className="crumbs" aria-label="مسار التنقل">
          <a href="#home">الرئيسية</a><span>/</span>
          {cat && <><a href={`#category-${cat.id}`}>{cat.name}</a><span>/</span></>}
          <span aria-current="page">{p.name}</span>
        </nav>
        <div className="pdp">
          <div className="gallery">
            <div className="gallery-main" data-testid="pdp-image">
              {views ? <img src={views[img]} alt={`${p.name} — صورة ${img + 1}`} draggable={false} /> : p.photo ? <Photo k={p.photo} alt={p.name} eager /> : (
                <div className={`gallery-art view-${img}`}><CandleArt art={p.art} title={p.name} /></div>
              )}
              {sale && <span className="sale">تخفيض</span>}
            </div>
            {hasThumbs && <div className="thumbs" role="tablist" aria-label="صور المنتج">
              {(views ?? [0, 1, 2]).map((v, i) => (
                <button key={i} role="tab" aria-selected={img === i} aria-label={`عرض الصورة ${i + 1}`} className={`thumb ${img === i ? 'is-on' : ''}`} onClick={() => setImg(i)}>
                  {views ? <img src={v as string} alt="" loading="lazy" /> : <div className={`gallery-art view-${i}`}><CandleArt art={p.art} title="" /></div>}
                </button>
              ))}
            </div>}
          </div>
          <div className="pdp-info">
            {cat && <a className="eyebrow" href={`#category-${cat.id}`}>{cat.name}</a>}
            <h1>{p.name}</h1>
            <p className="pdp-short">{p.short}</p>
            <div className="pdp-price">
              <span className="price lg">{fmt(p.price)}{sale && <s>{fmt(p.compareAt!)}</s>}</span>
              <StockBadge stock={p.stock} />
            </div>
            <p className="pdp-desc">{p.description}</p>

            <dl className="notes">
              <div><dt>النفحات العليا</dt><dd>{p.notes.top}</dd></div>
              <div><dt>قلب العطر</dt><dd>{p.notes.heart}</dd></div>
              <div><dt>القاعدة</dt><dd>{p.notes.base}</dd></div>
            </dl>
            <dl className="specs">
              <div><dt>نوع الشمع</dt><dd>{p.wax}</dd></div>
              <div><dt>الوزن / الحجم</dt><dd>{p.size}</dd></div>
              {p.burnHours > 0 && <div><dt>مدة الاحتراق التقريبية</dt><dd>حتى {p.burnHours} ساعة</dd></div>}
              <div><dt>التوفر</dt><dd>{p.stock > 0 ? `${p.stock} قطعة في المخزون` : 'غير متوفر حاليًا'}</dd></div>
            </dl>

            <div className="buy">
              <QtyStepper value={qty} max={Math.max(1, p.stock)} label={p.name} onChange={setQty} />
              <button className="btn btn-primary btn-lg grow" disabled={p.stock <= 0} onClick={() => { add(p.id, qty); setOpen(true); }} data-testid="pdp-add">
                <Icon name="bag" size={18} /> {p.stock > 0 ? 'أضيفي إلى السلة' : 'غير متوفر'}
              </button>
              <button className={`icon-btn wish-lg ${wished ? 'is-on' : ''}`} aria-pressed={wished} aria-label="إضافة إلى المفضلة" onClick={() => toggleWish(p.id)}><Icon name="heart" /></button>
            </div>
            <ul className="pdp-perks">
              <li><Icon name="truck" size={18} /> توصيل إلى جميع محافظات الأردن</li>
              <li><Icon name="shield" size={18} /> الدفع نقدًا عند الاستلام</li>
              <li><Icon name="gift" size={18} /> تغليف هدية عند الطلب في الملاحظات</li>
            </ul>
          </div>
        </div>
      </section>
      <section className="section container" aria-labelledby="rel-title">
        <div className="sec-head"><h2 id="rel-title">قد يعجبك أيضًا</h2></div>
        <div className="grid-products">{related.map((x) => <ProductCard key={x.id} p={x} />)}</div>
      </section>
    </>
  );
}
