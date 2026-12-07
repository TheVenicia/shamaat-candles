import { useEffect, useState } from 'react';

/**
 * Tiny hash router. Routes are plain `#name` fragments (e.g. #shop, #product-vanilla,
 * #category-scented) so they work on static hosting and inside sandboxed previews.
 * Swap for react-router with real paths when deploying to a server for better SEO.
 */
export type Route =
  | { name: 'home' } | { name: 'shop'; category?: string; offers?: boolean; q?: string }
  | { name: 'product'; id: string } | { name: 'checkout' } | { name: 'about' }
  | { name: 'contact' } | { name: 'wishlist' } | { name: 'admin' } | { name: 'account' };

let searchQuery = '';
export function setSearchQuery(q: string) { searchQuery = q; }

export function parse(hash: string): Route {
  const h = decodeURIComponent(hash.replace(/^#/, ''));
  if (!h || h === 'home') return { name: 'home' };
  if (h === 'shop') return { name: 'shop' };
  if (h === 'search') return { name: 'shop', q: searchQuery };
  if (h === 'offers') return { name: 'shop', offers: true };
  if (h === 'gifts') return { name: 'shop', category: 'gifts' };
  if (h.startsWith('category-')) return { name: 'shop', category: h.slice(9) };
  if (h.startsWith('product-')) return { name: 'product', id: h.slice(8) };
  if (['checkout', 'about', 'contact', 'wishlist', 'admin', 'account'].includes(h)) return { name: h } as Route;
  if (h === 'categories') return { name: 'home' };
  return { name: 'home' };
}

export function go(hash: string) {
  if (location.hash === '#' + hash) { window.dispatchEvent(new HashChangeEvent('hashchange')); return; }
  location.hash = hash;
}

export function useRoute(): [Route, string] {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const on = () => setHash(location.hash + '|' + Date.now());
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  const clean = hash.split('|')[0];
  return [parse(clean), hash];
}

export const fmt = (n: number) => `${n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 3 })} د.أ`;
