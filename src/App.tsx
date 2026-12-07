import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { loadFromSupabase, saveToSupabase, fetchSales } from '@/lib/supabaseStore';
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
  const [cloudOk, setCloudOk] = useState(false);
  const remoteLoaded = useRef(false);
  const lastLocalWrite = useRef(0);

  // Carrega do Supabase (nuvem) e sincroniza; se falhar, continua no local
  useEffect(() => {
    let alive = true;
    loadFromSupabase()
      .then((remote) => {
        if (!alive) return;
        if (remote.users.length) setUsers(remote.users);
        if (remote.products.length) setProducts(remote.products);
        if (remote.sales.length) setSales(remote.sales);
        if (remote.codes.length) setCodes(remote.codes);
        if (remote.settings) setSettings(remote.settings);
        if (remote.cash && remote.cash.date === todayKey()) setCash(remote.cash);
        remoteLoaded.current = true;
        setCloudOk(true);
        // Se a nuvem estava vazia, envia os dados locais (produtos iniciais)
        if (!remote.products.length) saveToSupabase({ users: remote.users, products: seedProductsFull(), sales: remote.sales, codes: remote.codes, settings: remote.settings ?? defaultSettings, cash: remote.cash ?? { date: todayKey(), open: false, openingBalance: 0, movements: [], closed: false } }).catch(() => {});
      })
      .catch(() => { remoteLoaded.current = true; });
    // Reserva: verifica vendas novas a cada 10 segundos, caso o tempo real falhe
    const poll = setInterval(() => {
      if (Date.now() - lastLocalWrite.current < 5000) return;
      fetchSales()
        .then((remote) => setSales((prev) => (JSON.stringify(prev) === JSON.stringify(remote) ? prev : remote)))
        .catch(() => {});
    }, 10000);
    // Tempo real: pedido feito no celular aparece no notebook
    const channel = supabase
      .channel('conv_sales_rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conv_sales' }, () => {
        fetchSales().then(setSales).catch(() => {});
      })
      .subscribe();
    return () => { alive = false; clearInterval(poll); supabase.removeChannel(channel); };
  }, []);

  // Salva cada mudança na nuvem (com atraso) e mantém cópia local
  useEffect(() => {
    if (!remoteLoaded.current) return;
    const timer = setTimeout(() => {
      lastLocalWrite.current = Date.now();
      saveToSupabase({ users, products, sales, codes, settings, cash })
        .then(() => setCloudOk(true))
        .catch(() => setCloudOk(false));
    }, 1000);
    return () => clearTimeout(timer);
  }, [users, products, sales, codes, settings, cash]);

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
  const handleSaleUpdate = (sale: Sale) => {
    lastLocalWrite.current = Date.now();
    setSales((prev) => {
      const next = prev.map((s) => (s.id === sale.id ? sale : s));
      // Salva na hora no Supabase, sem esperar o atraso — é o dono marcando pronto/retirado
      saveToSupabase({ users, products, sales: next, codes, settings, cash }).catch(() => {});
      return next;
    });
  };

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
        cloudOk={cloudOk}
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
