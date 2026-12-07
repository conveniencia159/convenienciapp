import { supabase } from './supabase';
import type { UserAccount, Product, Sale, InviteCode, CashDay, Settings } from './store';

// Mapeamento camelCase (app) <-> snake_case (Supabase)
const userToRow = (u: UserAccount) => ({
  id: u.id, role: u.role, name: u.name, doc_type: u.docType, doc: u.doc,
  email: u.email, phone: u.phone, password: u.password, birth_date: u.birthDate,
  cep: u.cep, street: u.street, number: u.number, complement: u.complement,
  neighborhood: u.neighborhood, city: u.city, state: u.state,
  store_name: u.storeName ?? null, invite_code_used: u.inviteCodeUsed ?? null,
  fingerprint: u.fingerprint, face_id: u.faceId, permissions: u.permissions,
  created_at: u.createdAt,
});
const rowToUser = (r: Record<string, unknown>): UserAccount => ({
  id: String(r.id), role: r.role as UserAccount['role'], name: String(r.name),
  docType: (r.doc_type as 'CPF' | 'CNPJ') || 'CPF', doc: String(r.doc || ''),
  email: String(r.email || ''), phone: String(r.phone || ''), password: String(r.password || ''),
  birthDate: String(r.birth_date || ''), cep: String(r.cep || ''), street: String(r.street || ''),
  number: String(r.number || ''), complement: String(r.complement || ''),
  neighborhood: String(r.neighborhood || ''), city: String(r.city || ''), state: String(r.state || ''),
  storeName: (r.store_name as string) || undefined,
  inviteCodeUsed: (r.invite_code_used as string) || undefined,
  fingerprint: Boolean(r.fingerprint), faceId: Boolean(r.face_id),
  permissions: r.permissions as UserAccount['permissions'],
  createdAt: String(r.created_at || new Date().toISOString()),
});

const productToRow = (p: Product) => ({
  id: p.id, name: p.name, detail: p.detail, price: p.price, cost: p.cost,
  old_price: p.oldPrice ?? null, image: p.image, category: p.category,
  rating: p.rating, reviews: p.reviews, unit: p.unit, barcode: p.barcode,
  stock: p.stock, min_stock: p.minStock, expiry: p.expiry, active: p.active,
});
const rowToProduct = (r: Record<string, unknown>): Product => ({
  id: Number(r.id), name: String(r.name), detail: String(r.detail || ''),
  price: Number(r.price || 0), cost: Number(r.cost || 0),
  oldPrice: r.old_price != null ? Number(r.old_price) : undefined,
  image: String(r.image || ''), category: String(r.category || 'bebidas'),
  rating: Number(r.rating || 4.5), reviews: Number(r.reviews || 0),
  unit: String(r.unit || 'un'), barcode: String(r.barcode || ''),
  stock: Number(r.stock || 0), minStock: Number(r.min_stock || 5),
  expiry: String(r.expiry || ''), active: r.active !== false,
});

const saleToRow = (s: Sale) => ({
  id: s.id, date: s.date, channel: s.channel, user_id: s.userId ?? null,
  user_name: s.userName ?? null, items: s.items, subtotal: s.subtotal,
  delivery_fee: s.deliveryFee, total: s.total, payment: s.payment,
  cash_received: s.cashReceived ?? null, change: s.change ?? null,
  status: s.status, proof_image: s.proofImage ?? null, ready_at: s.readyAt ?? null,
});
const rowToSale = (r: Record<string, unknown>): Sale => ({
  id: String(r.id), date: String(r.date), channel: r.channel as Sale['channel'],
  userId: (r.user_id as string) || undefined, userName: (r.user_name as string) || undefined,
  items: (r.items as Sale['items']) || [], subtotal: Number(r.subtotal || 0),
  deliveryFee: Number(r.delivery_fee || 0), total: Number(r.total || 0),
  payment: r.payment as Sale['payment'], cashReceived: r.cash_received != null ? Number(r.cash_received) : undefined,
  change: r.change != null ? Number(r.change) : undefined,
  status: (r.status as Sale['status']) || 'aguardando',
  proofImage: (r.proof_image as string) || undefined,
  readyAt: (r.ready_at as string) || undefined,
});

const codeToRow = (c: InviteCode) => ({
  code: c.code, created_by: c.createdBy, created_at: c.createdAt,
  used_by: c.usedBy ?? null, used_at: c.usedAt ?? null,
});
const rowToCode = (r: Record<string, unknown>): InviteCode => ({
  code: String(r.code), createdBy: String(r.created_by || 'admin'),
  createdAt: String(r.created_at || new Date().toISOString()),
  usedBy: (r.used_by as string) || undefined, usedAt: (r.used_at as string) || undefined,
});

const settingsToRow = (s: Settings) => ({
  id: 1, store_name: s.storeName, free_delivery_from: s.freeDeliveryFrom,
  delivery_fee: s.deliveryFee, hide_admin_login: s.hideAdminLogin,
  open_until: s.openUntil, pix_key: s.pixKey, pix_name: s.pixName,
  card_payment_link: s.cardPaymentLink, pickup_note: s.pickupNote,
  pickup_minutes: s.pickupMinutes, app_link: s.appLink,
});
const rowToSettings = (r: Record<string, unknown>): Settings => ({
  storeName: String(r.store_name || 'ConveniênciaApp'),
  freeDeliveryFrom: Number(r.free_delivery_from ?? 35),
  deliveryFee: Number(r.delivery_fee ?? 4.99),
  hideAdminLogin: Boolean(r.hide_admin_login),
  openUntil: String(r.open_until || '22h'),
  pixKey: String(r.pix_key || ''), pixName: String(r.pix_name || ''),
  cardPaymentLink: String(r.card_payment_link || ''),
  pickupNote: String(r.pickup_note || 'Retire em até 30 minutos'),
  pickupMinutes: Number(r.pickup_minutes ?? 30),
  appLink: String(r.app_link || ''),
});

const cashToRow = (c: CashDay) => ({
  date: c.date, open: c.open, opening_balance: c.openingBalance,
  movements: c.movements, closed: c.closed,
  counted_cash: c.countedCash ?? null, closed_at: c.closedAt ?? null,
});
const rowToCash = (r: Record<string, unknown>): CashDay => ({
  date: String(r.date), open: Boolean(r.open),
  openingBalance: Number(r.opening_balance || 0),
  movements: (r.movements as CashDay['movements']) || [],
  closed: Boolean(r.closed),
  countedCash: r.counted_cash != null ? Number(r.counted_cash) : undefined,
  closedAt: (r.closed_at as string) || undefined,
});

export async function fetchSales(): Promise<Sale[]> {
  const { data, error } = await supabase.from('conv_sales').select('*').order('date');
  if (error) throw error;
  return (data ?? []).map(rowToSale);
}

export async function loadFromSupabase() {
  const [users, products, sales, codes, settings, cash] = await Promise.all([
    supabase.from('conv_users').select('*'),
    supabase.from('conv_products').select('*').order('id'),
    supabase.from('conv_sales').select('*').order('date'),
    supabase.from('conv_codes').select('*'),
    supabase.from('conv_settings').select('*').eq('id', 1).maybeSingle(),
    supabase.from('conv_cash').select('*').order('date', { ascending: false }).limit(1).maybeSingle(),
  ]);
  const err = users.error || products.error || sales.error || codes.error || settings.error || cash.error;
  if (err) throw err;
  return {
    users: (users.data ?? []).map(rowToUser),
    products: (products.data ?? []).map(rowToProduct),
    sales: (sales.data ?? []).map(rowToSale),
    codes: (codes.data ?? []).map(rowToCode),
    settings: settings.data ? rowToSettings(settings.data as Record<string, unknown>) : null,
    cash: cash.data ? rowToCash(cash.data as Record<string, unknown>) : null,
  };
}

export async function saveToSupabase(data: {
  users: UserAccount[]; products: Product[]; sales: Sale[];
  codes: InviteCode[]; settings: Settings; cash: CashDay;
}) {
  const results: { error?: { message: string } | null }[] = [];
  if (data.users.length) results.push(await supabase.from('conv_users').upsert(data.users.map(userToRow)));
  if (data.products.length) results.push(await supabase.from('conv_products').upsert(data.products.map(productToRow)));
  if (data.sales.length) results.push(await supabase.from('conv_sales').upsert(data.sales.map(saleToRow)));
  if (data.codes.length) results.push(await supabase.from('conv_codes').upsert(data.codes.map(codeToRow)));
  results.push(await supabase.from('conv_settings').upsert(settingsToRow(data.settings)));
  results.push(await supabase.from('conv_cash').upsert(cashToRow(data.cash)));
  const err = results.find((r) => r?.error)?.error;
  if (err) throw new Error(err.message);
}
