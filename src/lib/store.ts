import { products as seedProducts } from '@/data/products';

export type Role = 'admin' | 'cliente';

export type Permissions = {
  canOrder: boolean;
  seeOffers: boolean;
  seePrices: boolean;
  seeRatings: boolean;
  seeHistory: boolean;
  categories: string[]; // ids permitidos; vazio = todas
};

export const defaultPermissions: Permissions = {
  canOrder: true,
  seeOffers: true,
  seePrices: true,
  seeRatings: true,
  seeHistory: true,
  categories: [],
};

export type UserAccount = {
  id: string;
  role: Role;
  name: string;
  docType: 'CPF' | 'CNPJ';
  doc: string;
  email: string;
  phone: string;
  password: string;
  birthDate: string;
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
  storeName?: string;
  inviteCodeUsed?: string;
  fingerprint: boolean;
  faceId: boolean;
  permissions: Permissions;
  createdAt: string;
};

export type Product = {
  id: number;
  name: string;
  detail: string;
  price: number;
  cost: number;
  oldPrice?: number;
  image: string;
  category: string;
  rating: number;
  reviews: number;
  unit: string;
  barcode: string;
  stock: number;
  minStock: number;
  expiry: string;
  active: boolean;
};

export type SaleItem = { productId: number; name: string; price: number; qty: number };
export type PaymentMethod = 'dinheiro' | 'cartao' | 'pix';

export type Sale = {
  id: string;
  date: string; // ISO
  channel: 'balcao' | 'delivery';
  userId?: string;
  userName?: string;
  items: SaleItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  payment: PaymentMethod;
  cashReceived?: number;
  change?: number;
  status: 'aguardando' | 'confirmado' | 'pronto' | 'retirado' | 'concluida';
  proofImage?: string;
  readyAt?: string;
};

export type CashMovement = {
  id: string;
  date: string;
  type: 'sangria' | 'suprimento';
  amount: number;
  reason: string;
};

export type CashDay = {
  date: string; // YYYY-MM-DD
  open: boolean;
  openingBalance: number;
  movements: CashMovement[];
  closed: boolean;
  countedCash?: number;
  closedAt?: string;
};

export type InviteCode = {
  code: string;
  createdBy: string;
  createdAt: string;
  usedBy?: string;
  usedAt?: string;
};

export type Settings = {
  storeName: string;
  freeDeliveryFrom: number;
  deliveryFee: number;
  hideAdminLogin: boolean;
  openUntil: string;
  pixKey: string;
  pixName: string;
  cardPaymentLink: string;
  pickupNote: string;
  pickupMinutes: number;
  appLink: string;
};

export const brl = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
export const todayKey = () => new Date().toISOString().slice(0, 10);
export const genCode = () => {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let c = '';
  for (let i = 0; i < 6; i++) c += chars[Math.floor(Math.random() * chars.length)];
  return c;
};
export const genBarcode = () => '789' + String(Math.floor(1000000000 + Math.random() * 8999999999));
export const onlyDigits = (s: string) => s.replace(/\D/g, '');

export function seedProductsFull(): Product[] {
  return seedProducts.map((p, i) => ({
    ...p,
    cost: Math.round(p.price * 0.65 * 100) / 100,
    barcode: '7891000' + String(1000 + p.id),
    stock: [24, 30, 18, 40, 12, 50, 15, 35, 8, 10, 6, 20][i] ?? 20,
    minStock: 5,
    expiry: '',
    active: true,
  }));
}

export const defaultSettings: Settings = {
  storeName: 'ConveniênciaApp',
  freeDeliveryFrom: 35,
  deliveryFee: 4.99,
  hideAdminLogin: false,
  openUntil: '22h',
  pixKey: '',
  pixName: '',
  cardPaymentLink: '',
  pickupNote: 'Retire em até 30 minutos',
  pickupMinutes: 30,
  appLink: '',
};

// ---- localStorage helpers (fase Bolt: tudo salvo no navegador) ----
export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // armazenamento cheio (fotos grandes) — ignora silenciosamente
  }
}
