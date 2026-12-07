/**
 * Backend integration layer.
 *
 * The storefront and admin talk ONLY to the `Backend` interface below.
 * - `DemoBackend` (active now): stores everything in this browser's localStorage.
 *   It is a DEMONSTRATION MODE — data never leaves the visitor's device and the
 *   admin password check runs in the browser, so it is NOT secure.
 * - To go live, implement `Backend` with Firebase (Auth + Firestore + Storage),
 *   see README.md and firestore.rules / storage.rules, and swap `backend` below.
 */
import type { Category, Order, OrderStatus, Product, StoreSettings } from '../types';
import { seedCategories, seedProducts, seedSettings } from '../data/seed';

export interface Catalog { products: Product[]; categories: Category[]; settings: StoreSettings }
export interface SaveResult<T = void> { ok: boolean; persisted: boolean; value?: T; error?: string }

export interface Backend {
  readonly mode: 'demo' | 'firebase';
  loadCatalog(): Promise<Catalog>;
  saveProduct(p: Product): Promise<SaveResult>;
  deleteProduct(id: string): Promise<SaveResult>;
  saveCategory(c: Category): Promise<SaveResult>;
  deleteCategory(id: string): Promise<SaveResult>;
  saveSettings(s: StoreSettings): Promise<SaveResult>;
  uploadImage(file: File): Promise<SaveResult<string>>;
  createOrder(o: Omit<Order, 'id' | 'createdAt' | 'status'>): Promise<SaveResult<Order>>;
  listOrders(): Promise<Order[]>;
  updateOrderStatus(id: string, status: OrderStatus): Promise<SaveResult>;
  signIn(email: string, password: string): Promise<SaveResult>;
  signOut(): Promise<void>;
  isAdmin(): boolean;
  resetDemo(): void;
}

const KEY = 'nour.demo.v1';
interface DemoDB { products: Product[]; categories: Category[]; settings: StoreSettings; orders: Order[] }

function safeGet(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function safeSet(key: string, value: string): boolean {
  try { localStorage.setItem(key, value); return localStorage.getItem(key) === value; } catch { return false; }
}

const DEMO_EMAIL = 'admin@demo.local';
const DEMO_PASSWORD = 'demo1234';

class DemoBackend implements Backend {
  readonly mode = 'demo' as const;
  private db: DemoDB;
  private admin = false;

  constructor() {
    this.db = this.read();
    try { this.admin = sessionStorage.getItem('nour.demo.admin') === '1'; } catch { /* ignore */ }
  }

  private fresh(): DemoDB {
    return structuredClone({ products: seedProducts, categories: seedCategories, settings: seedSettings, orders: [] });
  }
  private read(): DemoDB {
    const raw = safeGet(KEY);
    if (!raw) return this.fresh();
    try {
      const parsed = JSON.parse(raw) as DemoDB;
      if (!Array.isArray(parsed.products)) return this.fresh();
      const db = { ...this.fresh(), ...parsed, settings: { ...seedSettings, ...parsed.settings } };
      // migrate the old brand name saved by earlier demo sessions
      if (db.settings.storeName === 'شموع النور') db.settings.storeName = seedSettings.storeName;
      if (db.settings.heroCta === 'تسوق الآن') db.settings.heroCta = seedSettings.heroCta;
      db.products = db.products.map((p) => (p.id === 'gift-trio' ? { ...p, name: p.name.replace('ليالي النور', 'ليالي شمعات') } : p));
      return db;
    } catch { return this.fresh(); }
  }
  private write(): boolean { return safeSet(KEY, JSON.stringify(this.db)); }
  private guard(): SaveResult | null {
    return this.admin ? null : { ok: false, persisted: false, error: 'يجب تسجيل الدخول كمسؤول' };
  }

  async loadCatalog(): Promise<Catalog> {
    return structuredClone({ products: this.db.products, categories: this.db.categories, settings: this.db.settings });
  }
  async saveProduct(p: Product) {
    const g = this.guard(); if (g) return g;
    const i = this.db.products.findIndex((x) => x.id === p.id);
    if (i >= 0) this.db.products[i] = p; else this.db.products.unshift(p);
    const persisted = this.write();
    return { ok: true, persisted, error: persisted ? undefined : 'تعذر الحفظ في هذا المتصفح (ربما بسبب حجم الصور)' };
  }
  async deleteProduct(id: string) {
    const g = this.guard(); if (g) return g;
    this.db.products = this.db.products.filter((x) => x.id !== id);
    return { ok: true, persisted: this.write() };
  }
  async saveCategory(c: Category) {
    const g = this.guard(); if (g) return g;
    const i = this.db.categories.findIndex((x) => x.id === c.id);
    if (i >= 0) this.db.categories[i] = c; else this.db.categories.push(c);
    return { ok: true, persisted: this.write() };
  }
  async deleteCategory(id: string) {
    const g = this.guard(); if (g) return g;
    if (this.db.products.some((p) => p.categoryId === id)) {
      return { ok: false, persisted: false, error: 'لا يمكن حذف تصنيف يحتوي على منتجات' };
    }
    this.db.categories = this.db.categories.filter((x) => x.id !== id);
    return { ok: true, persisted: this.write() };
  }
  async saveSettings(s: StoreSettings) {
    const g = this.guard(); if (g) return g;
    this.db.settings = s;
    return { ok: true, persisted: this.write() };
  }
  async uploadImage(file: File): Promise<SaveResult<string>> {
    const g = this.guard(); if (g) return g;
    if (!file.type.startsWith('image/')) return { ok: false, persisted: false, error: 'الملف ليس صورة' };
    // Demo: downscale to keep localStorage small. Firebase: upload to Storage and return the URL.
    const url = await downscale(file, 900);
    return { ok: true, persisted: false, value: url };
  }
  async createOrder(o: Omit<Order, 'id' | 'createdAt' | 'status'>): Promise<SaveResult<Order>> {
    // Re-validate prices and stock against the catalogue — never trust client totals.
    for (const it of o.items) {
      const p = this.db.products.find((x) => x.id === it.productId);
      if (!p) return { ok: false, persisted: false, error: `المنتج «${it.name}» لم يعد متوفرًا` };
      if (p.stock < it.qty) return { ok: false, persisted: false, error: `الكمية المطلوبة من «${p.name}» غير متوفرة` };
      if (p.price !== it.unitPrice) return { ok: false, persisted: false, error: `تغيّر سعر «${p.name}»، يرجى مراجعة السلة` };
    }
    const order: Order = {
      ...o,
      id: 'N' + Date.now().toString(36).toUpperCase().slice(-6),
      createdAt: new Date().toISOString(),
      status: 'new',
    };
    const snapshot = structuredClone(this.db);
    this.db.orders.unshift(order);
    for (const it of o.items) {
      const p = this.db.products.find((x) => x.id === it.productId)!;
      p.stock -= it.qty;
    }
    const persisted = this.write();
    if (!persisted) {
      this.db = snapshot;
      return { ok: false, persisted: false, error: 'تعذر حفظ الطلب. لم يتم تسجيل أي طلب.' };
    }
    return { ok: true, persisted: true, value: order };
  }
  async listOrders() { return this.admin ? structuredClone(this.db.orders) : []; }
  async updateOrderStatus(id: string, status: OrderStatus) {
    const g = this.guard(); if (g) return g;
    const o = this.db.orders.find((x) => x.id === id);
    if (!o) return { ok: false, persisted: false, error: 'الطلب غير موجود' };
    o.status = status;
    return { ok: true, persisted: this.write() };
  }
  async signIn(email: string, password: string) {
    await new Promise((r) => setTimeout(r, 350));
    if (email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD) {
      this.admin = true;
      try { sessionStorage.setItem('nour.demo.admin', '1'); } catch { /* ignore */ }
      return { ok: true, persisted: false };
    }
    return { ok: false, persisted: false, error: 'بيانات الدخول غير صحيحة' };
  }
  async signOut() {
    this.admin = false;
    try { sessionStorage.removeItem('nour.demo.admin'); } catch { /* ignore */ }
  }
  isAdmin() { return this.admin; }
  resetDemo() { this.db = this.fresh(); this.write(); }
}

function downscale(file: File, max: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/webp', 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image')); };
    img.src = url;
  });
}

export const DEMO_CREDENTIALS = { email: DEMO_EMAIL, password: DEMO_PASSWORD };
export const backend: Backend = new DemoBackend();
