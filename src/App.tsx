import { useEffect, useState } from 'react';
import AuthScreen from '@/components/AuthScreen';
import AdminApp from '@/components/AdminApp';
import CustomerApp from '@/components/CustomerApp';
import {
  type UserAccount, type Product, type Sale, type InviteCode, type CashDay,
  type Settings, load, save, seedProductsFull, defaultSettings, todayKey,
} from '@/lib/store';

function App() {
  const [users, setUsers] = useState<UserAccount[]>(() => load('conv_users', [] as UserAccount[]));
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = load('conv_products', null as Product[] | null);
    return saved && saved.length ? saved : seedProductsFull();
  });
  const [sales, setSales] = useState<Sale[]>(() => load('conv_sales', [] as Sale[]));
  const [codes, setCodes] = useState<InviteCode[]>(() => load('conv_codes', [] as InviteCode[]));
  const [settings, setSettings] = useState<Settings>(() => ({ ...defaultSettings, ...load('conv_settings', defaultSettings) }));
  const [cash, setCash] = useState<CashDay>(() => {
    const c = load('conv_cash', { date: todayKey(), open: false, openingBalance: 0, movements: [], closed: false } as CashDay);
    return c.date === todayKey() ? c : { date: todayKey(), open: false, openingBalance: 0, movements: [], closed: false };
  });
  const [session, setSession] = useState<UserAccount | null>(() => load('conv_session', null as UserAccount | null));

  useEffect(() => save('conv_users', users), [users]);
  useEffect(() => save('conv_products', products), [products]);
  useEffect(() => save('conv_sales', sales), [sales]);
  useEffect(() => save('conv_codes', codes), [codes]);
  useEffect(() => save('conv_settings', settings), [settings]);
  useEffect(() => save('conv_cash', cash), [cash]);
  useEffect(() => save('conv_session', session), [session]);

  const handleRegister = (u: UserAccount, codeUsed?: string) => {
    setUsers((prev) => [...prev, u]);
    if (codeUsed) setCodes((prev) => prev.map((c) => (c.code === codeUsed ? { ...c, usedBy: u.id, usedAt: new Date().toISOString() } : c)));
    if (u.role === 'admin' && u.storeName) setSettings((s) => ({ ...s, storeName: u.storeName! }));
  };

  const handleSale = (sale: Sale, newProducts: Product[]) => {
    setSales((prev) => [...prev, sale]);
    setProducts(newProducts);
  };
  const handleSaleUpdate = (sale: Sale) => setSales((prev) => prev.map((s) => (s.id === sale.id ? sale : s)));

  const logout = () => setSession(null);

  if (!session) {
    return (
      <AuthScreen
        users={users}
        codes={codes}
        settings={settings}
        onLogin={setSession}
        onRegister={handleRegister}
        onGenerateCode={(c) => setCodes((prev) => [...prev, c])}
      />
    );
  }

  if (session.role === 'admin') {
    return (
      <AdminApp
        user={session}
        products={products}
        sales={sales}
        users={users}
        codes={codes}
        cash={cash}
        settings={settings}
        onProductsChange={setProducts}
        onSale={handleSale}
        onUsersChange={setUsers}
        onCodesChange={setCodes}
        onCashChange={setCash}
        onSettingsChange={setSettings}
        onSaleUpdate={handleSaleUpdate}
        onLogout={logout}
      />
    );
  }

  return (
    <CustomerApp
      user={session}
      products={products}
      sales={sales}
      settings={settings}
      onOrder={handleSale}
      onSaleUpdate={handleSaleUpdate}
      onLogout={logout}
    />
  );
}

export default App;
