import { useMemo, useState } from 'react';
import ProductCard from '../components/ProductCard';
import { useStore } from '../lib/store';
import { useCart } from '../lib/cart';

type Sort = 'featured' | 'price-asc' | 'price-desc' | 'name';

export default function Shop({ category, offers, q, wishlistOnly }: { category?: string; offers?: boolean; q?: string; wishlistOnly?: boolean }) {
  const { products, categories } = useStore();
  const { wishlist } = useCart();
  const [sort, setSort] = useState<Sort>('featured');
  const [inStock, setInStock] = useState(false);
  const cat = categories.find((c) => c.id === category);

  const list = useMemo(() => {
    let l = products.slice();
    if (wishlistOnly) l = l.filter((p) => wishlist.includes(p.id));
    if (category) l = l.filter((p) => p.categoryId === category);
    if (offers) l = l.filter((p) => p.compareAt && p.compareAt > p.price);
    if (q) {
      const s = q.toLowerCase();
      l = l.filter((p) => [p.name, p.short, p.description, p.notes.top, p.notes.heart, p.notes.base].join(' ').toLowerCase().includes(s));
    }
    if (inStock) l = l.filter((p) => p.stock > 0);
    if (sort === 'price-asc') l.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') l.sort((a, b) => b.price - a.price);
    if (sort === 'name') l.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    if (sort === 'featured') l.sort((a, b) => Number(b.featured) - Number(a.featured));
    return l;
  }, [products, category, offers, q, inStock, sort, wishlistOnly, wishlist]);

  const title = wishlistOnly ? 'المفضلة' : q ? `نتائج البحث عن «${q}»` : offers ? 'العروض' : cat ? cat.name : 'جميع المنتجات';
  const sub = wishlistOnly ? 'المنتجات التي حفظتها على هذا الجهاز.' : offers ? 'منتجات مختارة بأسعار مخفّضة (أسعار تجريبية).' : cat ? cat.tagline : 'تشكيلة شمعات الكاملة.';

  return (
    <section className="section container page" aria-labelledby="shop-title">
      <nav className="crumbs" aria-label="مسار التنقل"><a href="#home">الرئيسية</a><span>/</span><span aria-current="page">{title}</span></nav>
      <div className="sec-head start">
        <h1 id="shop-title">{title}</h1>
        <p>{sub}</p>
      </div>
      {!wishlistOnly && (
        <div className="chips" role="list">
          <a role="listitem" href="#shop" className={`chip ${!category && !offers ? 'is-on' : ''}`}>الكل</a>
          {categories.map((c) => <a role="listitem" key={c.id} href={`#category-${c.id}`} className={`chip ${category === c.id ? 'is-on' : ''}`}>{c.name}</a>)}
          <a role="listitem" href="#offers" className={`chip ${offers ? 'is-on' : ''}`}>العروض</a>
        </div>
      )}
      <div className="toolbar">
        <span className="muted">{list.length} منتج</span>
        <label className="check"><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} /> المتوفر فقط</label>
        <label className="select">
          <span className="sr-only">ترتيب حسب</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="featured">الأكثر تميّزًا</option>
            <option value="price-asc">السعر: من الأقل</option>
            <option value="price-desc">السعر: من الأعلى</option>
            <option value="name">الاسم</option>
          </select>
        </label>
      </div>
      {list.length ? (
        <div className="grid-products">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      ) : (
        <div className="empty boxed">
          <p>{wishlistOnly ? 'لم تضيفي أي منتج إلى المفضلة بعد.' : 'لا توجد منتجات مطابقة.'}</p>
          <a className="btn btn-primary" href="#shop">تصفّحي جميع المنتجات</a>
        </div>
      )}
    </section>
  );
}
