import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useStore } from './store';
import type { Product } from '../types';

export interface CartLine { productId: string; qty: number }
export interface CartRow { product: Product; qty: number; lineTotal: number }

const KEY = 'nour.cart';
const WKEY = 'nour.wishlist';

function load<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}
function save(key: string, v: unknown) { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* ignore */ } }

interface CartCtx {
  rows: CartRow[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (id: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  wishlist: string[];
  toggleWish: (id: string) => void;
  toast: string | null;
}
const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { products } = useStore();
  const [lines, setLines] = useState<CartLine[]>(() => load(KEY, []));
  const [wishlist, setWish] = useState<string[]>(() => load(WKEY, []));
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => save(KEY, lines), [lines]);
  useEffect(() => save(WKEY, wishlist), [wishlist]);

  // Keep the cart in sync across browser tabs.
  useEffect(() => {
    const on = (e: StorageEvent) => {
      if (e.key === KEY) setLines(load(KEY, []));
      if (e.key === WKEY) setWish(load(WKEY, []));
    };
    addEventListener('storage', on);
    return () => removeEventListener('storage', on);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const rows = useMemo<CartRow[]>(() => lines.flatMap((l) => {
    const product = products.find((p) => p.id === l.productId);
    if (!product) return [];
    const qty = Math.min(l.qty, Math.max(product.stock, 0));
    return qty > 0 ? [{ product, qty, lineTotal: +(product.price * qty).toFixed(3) }] : [];
  }), [lines, products]);

  const add = useCallback((id: string, qty = 1) => {
    const p = products.find((x) => x.id === id);
    if (!p || p.stock <= 0) return;
    setLines((ls) => {
      const ex = ls.find((l) => l.productId === id);
      const next = Math.min((ex?.qty ?? 0) + qty, p.stock);
      return ex ? ls.map((l) => (l.productId === id ? { ...l, qty: next } : l)) : [...ls, { productId: id, qty: next }];
    });
    setToast(`أُضيفت «${p.name}» إلى السلة`);
  }, [products]);

  const setQty = useCallback((id: string, qty: number) => {
    const p = products.find((x) => x.id === id);
    setLines((ls) => (qty <= 0 ? ls.filter((l) => l.productId !== id)
      : ls.map((l) => (l.productId === id ? { ...l, qty: Math.min(qty, p?.stock ?? qty) } : l))));
  }, [products]);

  const remove = useCallback((id: string) => setLines((ls) => ls.filter((l) => l.productId !== id)), []);
  const clear = useCallback(() => setLines([]), []);
  const toggleWish = useCallback((id: string) => setWish((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])), []);

  const count = rows.reduce((s, r) => s + r.qty, 0);
  const subtotal = +rows.reduce((s, r) => s + r.lineTotal, 0).toFixed(3);

  return (
    <Ctx.Provider value={{ rows, count, subtotal, open, setOpen, add, setQty, remove, clear, wishlist, toggleWish, toast }}>
      {children}
    </Ctx.Provider>
  );
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCart outside provider');
  return c;
}
