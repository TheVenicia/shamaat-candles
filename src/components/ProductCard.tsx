import { useState } from 'react';
import type { Product } from '../types';
import CandleArt from './CandleArt';
import Photo from './Photo';
import { Icon } from './Icons';
import { useCart } from '../lib/cart';
import { fmt } from '../lib/router';

export function ProductMedia({ p, eager = false }: { p: Product; eager?: boolean }) {
  return p.images?.[0]
    ? <img src={p.images[0]} alt={p.name} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} />
    : p.photo ? <Photo k={p.photo} alt={p.name} eager={eager} />
    : <CandleArt art={p.art} title={p.name} />;
}

export function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) return <span className="stock is-out">نفدت الكمية</span>;
  if (stock <= 6) return <span className="stock is-low">متبقٍ {stock} فقط</span>;
  return <span className="stock is-in">متوفر</span>;
}

export default function ProductCard({ p }: { p: Product }) {
  const { add, wishlist, toggleWish } = useCart();
  const [added, setAdded] = useState(false);
  const wished = wishlist.includes(p.id);
  const sale = p.compareAt && p.compareAt > p.price;

  const onAdd = () => {
    add(p.id);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="pcard" data-testid="product-card">
      <a href={`#product-${p.id}`} className="pcard-media" aria-label={p.name}>
        <ProductMedia p={p} />
        {sale && <span className="sale">خصم {Math.round((1 - p.price / p.compareAt!) * 100)}%</span>}
      </a>
      <button className={`wish ${wished ? 'is-on' : ''}`} aria-pressed={wished} aria-label={wished ? `إزالة ${p.name} من المفضلة` : `إضافة ${p.name} إلى المفضلة`} onClick={() => toggleWish(p.id)}>
        <Icon name="heart" size={18} />
      </button>
      <div className="pcard-body">
        <h3><a href={`#product-${p.id}`}>{p.name}</a></h3>
        <p className="pcard-desc">{p.short}</p>
        <div className="pcard-meta">
          <span className="price">{fmt(p.price)}{sale && <s>{fmt(p.compareAt!)}</s>}</span>
          <StockBadge stock={p.stock} />
        </div>
        <button className={`btn btn-primary btn-sm btn-block ${added ? 'is-added' : ''}`} disabled={p.stock <= 0} onClick={onAdd} data-testid="add-to-cart">
          {added ? <><Icon name="check" size={16} /> أُضيفت</> : p.stock <= 0 ? 'غير متوفر حاليًا' : <><Icon name="bag" size={16} /> أضيفي إلى السلة</>}
        </button>
      </div>
    </article>
  );
}
