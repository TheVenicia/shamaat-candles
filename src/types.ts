export type ArtShape = 'jar' | 'tumbler' | 'pillar' | 'bubble' | 'ribbed' | 'marble' | 'gift' | 'snuffer' | 'tin';

export interface ProductArt {
  shape: ArtShape;
  wax: string;      // wax colour
  accent: string;   // label / decoration colour
  deco?: 'lavender' | 'rose' | 'vanilla' | 'wood' | 'leaf' | 'none';
}

export interface Category {
  id: string;
  name: string;
  tagline: string;
  art: ProductArt;
  photo?: string;
}

export interface Product {
  id: string;
  name: string;
  short: string;          // fragrance one-liner for cards
  description: string;
  notes: { top: string; heart: string; base: string };
  wax: string;
  size: string;
  burnHours: number;
  price: number;          // JOD
  compareAt?: number;     // original price when on sale
  stock: number;
  categoryId: string;
  featured: boolean;
  art: ProductArt;
  photo?: string;         // built-in day/night photo pair key (public/images/<key>-day|night.webp)
  images?: string[];      // uploaded photos (data URLs in demo mode, Storage URLs with Firebase)
}

export type OrderStatus = 'new' | 'confirmed' | 'preparing' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem { productId: string; name: string; unitPrice: number; qty: number }

export interface Order {
  id: string;
  createdAt: string;
  customer: { name: string; phone: string; governorate: string; city: string; address: string; notes?: string };
  items: OrderItem[];
  subtotal: number;
  delivery: number;
  total: number;
  status: OrderStatus;
}

export interface StoreSettings {
  storeName: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCta: string;
  announcement: string;
  deliveryFees: Record<string, number>; // per governorate, JOD
  freeDeliveryOver: number;             // 0 = disabled
  whatsapp: string;
}
