import { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutDashboard, ScanBarcode, Package, Receipt, Wallet, Users, Settings as SettingsIcon,
  LogOut, Plus, Minus, X, Search, Camera, Trash2, Pencil, Copy, Check, AlertTriangle, Bell,
  Banknote, CreditCard, QrCode, TrendingUp, ShoppingBag, Eye, EyeOff, Save, RotateCcw,
} from 'lucide-react';
import {
  type UserAccount, type Product, type Sale, type InviteCode, type CashDay,
  type Settings, type PaymentMethod, brl, uid, genCode, genBarcode, todayKey,
} from '@/lib/store';
import { categories } from '@/data/products';
import { InviteCodeButton, maskDoc, maskPhone, maskCep } from './AuthScreen';

type Props = {
  user: UserAccount;
  products: Product[];
  sales: Sale[];
  users: UserAccount[];
  codes: InviteCode[];
  cash: CashDay;
  settings: Settings;
  onProductsChange: (p: Product[]) => void;
  onSale: (s: Sale, newProducts: Product[]) => void;
  onUsersChange: (u: UserAccount[]) => void;
  onCodesChange: (c: InviteCode[]) => void;
  onCashChange: (c: CashDay) => void;
  onSettingsChange: (s: Settings) => void;
  onSaleUpdate: (s: Sale) => void;
  cloudOk?: boolean;
  onLogout: () => void;
};

type Tab = 'dashboard' | 'pdv' | 'produtos' | 'vendas' | 'caixa' | 'usuarios' | 'ajustes' | 'qrcode';

const payLabel: Record<PaymentMethod, string> = { dinheiro: 'Dinheiro', cartao: 'Cartão', pix: 'Pix' };

export default function AdminApp(props: Props) {
  const { user, products, sales, users, codes, cash, settings } = props;
  const [tab, setTab] = useState<Tab>('dashboard');
  const [bellOpen, setBellOpen] = useState(false);
  const [toastKey, setToastKey] = useState('');
  // Pedido novo para o dono preparar: retirada ainda não marcada como pronta/retirada
  // (dinheiro chega como 'confirmado' e Pix/cartão como 'aguardando' — os dois avisam)
  const pending = sales.filter((s) => s.channel !== 'balcao' && (s.status === 'aguardando' || s.status === 'confirmado'));
  const pendingKey = pending.map((s) => s.id).join(',');
  const showToast = pending.length > 0 && toastKey !== pendingKey;
  const latestPending = pending[pending.length - 1];

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Visão geral', icon: <LayoutDashboard className="h-5 w-5" /> },
    { id: 'pdv', label: 'PDV Balcão', icon: <ScanBarcode className="h-5 w-5" /> },
    { id: 'produtos', label: 'Produtos', icon: <Package className="h-5 w-5" /> },
    { id: 'vendas', label: 'Vendas', icon: <Receipt className="h-5 w-5" /> },
    { id: 'caixa', label: 'Caixa', icon: <Wallet className="h-5 w-5" /> },
    { id: 'usuarios', label: 'Usuários', icon: <Users className="h-5 w-5" /> },
    { id: 'ajustes', label: 'Ajustes', icon: <SettingsIcon className="h-5 w-5" /> },
    { id: 'qrcode', label: 'QR Code do app', icon: <QrCode className="h-5 w-5" /> },
  ];

  if (tab === 'pdv') {
    return (
      <div className="flex h-screen flex-col overflow-hidden bg-neutral-100 text-neutral-900">
        <header className="flex items-center justify-between gap-3 bg-[#0a1e5b] px-4 py-3 text-white shadow-lg sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500"><ShoppingBag className="h-5 w-5" /></div>
            <div>
              <p className="text-base font-black leading-tight">{settings.storeName} · PDV Balcão</p>
              <p className="text-xs text-neutral-400">Tela cheia para computador / notebook — {user.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setTab('vendas')} aria-label="Pedidos aguardando" className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
              <Bell className="h-5 w-5" />
              {pending.length > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-black">{pending.length}</span>}
            </button>
            <span className="hidden text-[11px] font-semibold text-blue-200 lg:inline">{props.cloudOk ? 'Nuvem conectada' : 'Só neste aparelho'}</span>
            <button onClick={() => setTab('dashboard')} className="rounded-full bg-white/10 px-4 py-2.5 text-xs font-bold hover:bg-white/20">← Voltar ao painel</button>
            <span className="hidden shrink-0 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold text-blue-100 sm:inline">By Fabiano Aquino</span>
            <button onClick={props.onLogout} className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-xs font-bold hover:bg-white/20"><LogOut className="h-4 w-4" /> Sair</button>
          </div>
        </header>
        <main className="min-h-0 flex-1 p-4 sm:p-6">
          <Pdv {...props} large />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-100 text-neutral-900">
      <header className="sticky top-0 z-30 bg-[#0a1e5b] text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500"><ShoppingBag className="h-5 w-5" /></div>
            <div>
              <p className="text-sm font-black leading-tight">{settings.storeName} <span className="ml-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-neutral-900">ADMIN</span></p>
              <p className="text-xs text-neutral-400">{user.name} · {user.docType} {user.doc}</p>
            </div>
          </div>
          <span className="hidden shrink-0 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold text-blue-100 sm:inline">By Fabiano Aquino</span>
          <div className="relative">
            <button onClick={() => setBellOpen((v) => !v)} aria-label="Pedidos aguardando confirmação" className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
              <Bell className="h-5 w-5" />
              {pending.length > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-black">{pending.length}</span>}
            </button>
            {bellOpen && (
              <div className="absolute right-0 top-12 z-50 w-80 rounded-2xl bg-white p-4 text-neutral-900 shadow-2xl">
                <p className="font-black">Pedidos aguardando ({pending.length})</p>
                {pending.length === 0 ? <p className="mt-2 text-sm text-neutral-500">Nenhum pedido aguardando confirmação.</p> : pending.slice().reverse().map((s) => (
                  <button key={s.id} onClick={() => { setBellOpen(false); setTab('vendas'); }} className="mt-2 w-full rounded-xl border border-neutral-100 p-3 text-left hover:bg-blue-50">
                    <b className="block text-sm">{s.userName || 'Cliente'} · {brl(s.total)}</b>
                    <span className="text-xs text-neutral-500">{s.items.map((i) => `${i.qty}x ${i.name}`).join(' · ')}{s.readyAt ? ` · Pronto às ${new Date(s.readyAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : ''}</span>
                  </button>
                ))}
                <button onClick={() => { setBellOpen(false); setTab('vendas'); }} className="mt-3 w-full rounded-xl bg-blue-700 py-2.5 text-xs font-bold text-white">Ver todos em Vendas</button>
              </div>
            )}
          </div>
          <span className="hidden shrink-0 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold text-blue-100 sm:inline">By Fabiano Aquino</span>
          <button onClick={props.onLogout} className="flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-xs font-bold hover:bg-white/20"><LogOut className="h-4 w-4" /> Sair</button>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition ${tab === t.id ? 'bg-blue-500 text-white shadow' : 'bg-white/10 text-neutral-300 hover:bg-white/20'}`}>
              {t.icon} {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-5 pb-20">
        {tab === 'dashboard' && <Dashboard {...props} go={setTab} />}
        {tab === 'produtos' && <ProductsManager {...props} />}
        {tab === 'vendas' && <SalesList sales={sales} onSaleUpdate={props.onSaleUpdate} />}
        {tab === 'caixa' && <Cashier {...props} />}
        {tab === 'usuarios' && <UsersManager {...props} />}
        {tab === 'ajustes' && <SettingsPanel {...props} />}
        {tab === 'qrcode' && <QrCodePanel {...props} />}
      </main>

      {showToast && latestPending && (
        <div className="fixed bottom-5 right-5 z-50 w-[calc(100%-2.5rem)] max-w-sm rounded-3xl bg-white p-5 text-neutral-900 shadow-2xl ring-2 ring-amber-400">
          <div className="flex items-start justify-between gap-2">
            <p className="flex items-center gap-2 font-black"><Bell className="h-5 w-5 text-amber-500" /> Novo pedido para retirada!</p>
            <button onClick={() => setToastKey(pendingKey)} aria-label="Fechar aviso" className="rounded-full p-1 hover:bg-neutral-100"><X className="h-4 w-4" /></button>
          </div>
          <p className="mt-2 text-sm"><b>{latestPending.userName || 'Cliente'}</b> · {brl(latestPending.total)} · {payLabel[latestPending.payment]}</p>
          <p className="text-xs text-neutral-500">{latestPending.items.map((i) => `${i.qty}x ${i.name}`).join(' · ')}{latestPending.readyAt ? ` · Pronto às ${new Date(latestPending.readyAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : ''}</p>
          <p className="mt-1 text-xs font-semibold text-amber-700">{pending.length} pedido(s) aguardando confirmação{latestPending.proofImage ? ' · comprovante enviado' : ''}.</p>
          <button onClick={() => { setToastKey(pendingKey); setTab('vendas'); }} className="mt-3 w-full rounded-2xl bg-blue-700 py-3 text-sm font-bold text-white">Ver pedido</button>
        </div>
      )}
    </div>
  );
}

/* ---------------- Dashboard ---------------- */
function Dashboard({ products, sales, go }: Props & { go: (t: Tab) => void }) {
  const today = sales.filter((s) => s.date.slice(0, 10) === todayKey());
  const total = today.reduce((a, s) => a + s.total, 0);
  const byPay = (m: PaymentMethod) => today.filter((s) => s.payment === m).reduce((a, s) => a + s.total, 0);
  const low = products.filter((p) => p.active && p.stock <= p.minStock);
  const top = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; total: number }>();
    sales.forEach((s) => s.items.forEach((it) => {
      const e = map.get(it.name) ?? { name: it.name, qty: 0, total: 0 };
      e.qty += it.qty; e.total += it.price * it.qty; map.set(it.name, e);
    }));
    return [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, 5);
  }, [sales]);
  const maxTop = top[0]?.qty || 1;
  const cards = [
    { label: 'Vendas hoje', value: brl(total), sub: `${today.length} venda(s)`, icon: <TrendingUp className="h-5 w-5" /> },
    { label: 'Ticket médio', value: brl(today.length ? total / today.length : 0), sub: 'por venda', icon: <Receipt className="h-5 w-5" /> },
    { label: 'Produtos ativos', value: String(products.filter((p) => p.active).length), sub: `${products.length} cadastrados`, icon: <Package className="h-5 w-5" /> },
    { label: 'Estoque baixo', value: String(low.length), sub: 'precisam repor', icon: <AlertTriangle className="h-5 w-5" /> },
  ];
  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-blue-800 via-blue-700 to-teal-600 p-6 text-white shadow-lg">
        <p className="text-xs font-bold uppercase tracking-widest text-blue-200">Bom dia, administrador</p>
        <h2 className="mt-1 text-2xl font-black">Sua loja hoje, num só olhar</h2>
        <p className="mt-1 text-sm text-blue-100">Venda no balcão, receba pedidos para retirada e feche o caixa sem sair daqui.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={() => go('pdv')} className="rounded-full bg-amber-400 px-4 py-2.5 text-xs font-black text-neutral-900 shadow hover:bg-amber-300">Abrir PDV Balcão</button>
          <button onClick={() => go('produtos')} className="rounded-full bg-white/15 px-4 py-2.5 text-xs font-bold backdrop-blur hover:bg-white/25">Cadastrar produto</button>
          <button onClick={() => go('caixa')} className="rounded-full bg-white/15 px-4 py-2.5 text-xs font-bold backdrop-blur hover:bg-white/25">Fechar o caixa</button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-700">{c.icon}</div>
            <p className="mt-3 text-xs font-semibold text-neutral-500">{c.label}</p>
            <p className="text-xl font-black">{c.value}</p>
            <p className="text-xs text-neutral-400">{c.sub}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <h3 className="font-bold">Vendas de hoje por pagamento</h3>
          {(['dinheiro', 'cartao', 'pix'] as PaymentMethod[]).map((m) => (
            <div key={m} className="mt-3">
              <div className="flex justify-between text-sm"><span className="font-semibold">{payLabel[m]}</span><b>{brl(byPay(m))}</b></div>
              <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-neutral-100"><div className="h-full rounded-full bg-blue-500" style={{ width: `${total ? (byPay(m) / total) * 100 : 0}%` }} /></div>
            </div>
          ))}
          {today.length === 0 && <p className="mt-3 text-sm text-neutral-400">Nenhuma venda hoje ainda.</p>}
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <h3 className="font-bold">Mais vendidos</h3>
          {top.length === 0 && <p className="mt-3 text-sm text-neutral-400">Sem vendas registradas ainda.</p>}
          {top.map((t) => (
            <div key={t.name} className="mt-3">
              <div className="flex justify-between text-sm"><span className="font-semibold">{t.name}</span><b>{t.qty} un · {brl(t.total)}</b></div>
              <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-neutral-100"><div className="h-full rounded-full bg-amber-400" style={{ width: `${(t.qty / maxTop) * 100}%` }} /></div>
            </div>
          ))}
        </div>
      </div>
      {low.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <h3 className="flex items-center gap-2 font-bold text-amber-900"><AlertTriangle className="h-5 w-5" /> Estoque baixo — repor</h3>
          <div className="mt-2 flex flex-wrap gap-2">{low.map((p) => <span key={p.id} className="rounded-full bg-white px-3 py-1.5 text-xs font-bold shadow-sm">{p.name} · {p.stock} un</span>)}</div>
        </div>
      )}
    </div>
  );
}

/* ---------------- PDV Balcão ---------------- */
function Pdv({ products, onSale, large }: Props & { large?: boolean }) {
  const [code, setCode] = useState('');
  const [query, setQuery] = useState('');
  const [cart, setCart] = useState<{ product: Product; qty: number }[]>([]);
  const [payment, setPayment] = useState<PaymentMethod>('dinheiro');
  const [cashReceived, setCashReceived] = useState('');
  const [done, setDone] = useState<Sale | null>(null);
  const [msg, setMsg] = useState('');
  const [highlight, setHighlight] = useState(-1);
  const [lastId, setLastId] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const focusBarcode = () => setTimeout(() => inputRef.current?.focus(), 50);

  const subtotal = cart.reduce((a, i) => a + i.product.price * i.qty, 0);
  const cartCountLabel = (c: { qty: number }[]) => c.reduce((a, i) => a + i.qty, 0);
  const change = payment === 'dinheiro' && cashReceived ? Math.max(0, Number(cashReceived) - subtotal) : 0;

  const addByCode = (raw: string) => {
    const v = raw.trim();
    if (!v) return;
    const p = products.find((x) => x.barcode === v || String(x.id) === v || x.name.toLowerCase().includes(v.toLowerCase()));
    if (!p) return setMsg(`Produto não encontrado para "${v}".`);
    if (p.stock <= 0) return setMsg(`${p.name} está sem estoque.`);
    setMsg('');
    setCart((prev) => {
      const ex = prev.find((i) => i.product.id === p.id);
      if (ex) return prev.map((i) => (i.product.id === p.id ? { ...i, qty: Math.min(i.qty + 1, p.stock) } : i));
      return [...prev, { product: p, qty: 1 }];
    });
    setCode(''); setHighlight(-1); setLastId(p.id); focusBarcode();
  };

  const finish = () => {
    if (cart.length === 0) return setMsg('Adicione ao menos um produto.');
    if (payment === 'dinheiro' && cashReceived && Number(cashReceived) < subtotal) return setMsg('Valor recebido menor que o total.');
    const sale: Sale = {
      id: uid(), date: new Date().toISOString(), channel: 'balcao',
      items: cart.map((i) => ({ productId: i.product.id, name: i.product.name, price: i.product.price, qty: i.qty })),
      subtotal, deliveryFee: 0, total: subtotal, payment,
      cashReceived: payment === 'dinheiro' && cashReceived ? Number(cashReceived) : undefined,
      change: payment === 'dinheiro' && cashReceived ? Number(cashReceived) - subtotal : undefined,
      status: 'concluida',
    };
    const newProducts = products.map((p) => {
      const item = cart.find((i) => i.product.id === p.id);
      return item ? { ...p, stock: Math.max(0, p.stock - item.qty) } : p;
    });
    onSale(sale, newProducts);
    setDone(sale); setCart([]); setCashReceived(''); setMsg(''); setLastId(null);
  };

  const filtered = products.filter((p) => p.active && (!query || p.name.toLowerCase().includes(query.toLowerCase()))).slice(0, large ? 30 : 8);
  const suggestions = useMemo(() => {
    const v = code.trim().toLowerCase();
    if (v.length < 2) return [] as Product[];
    if (products.some((x) => x.barcode === code.trim())) return [] as Product[];
    return products.filter((x) => x.active && (x.name.toLowerCase().includes(v) || x.barcode.includes(v))).slice(0, 6);
  }, [code, products]);
  useEffect(() => {
    if (!large) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typingCash = target.tagName === 'INPUT' && target.getAttribute('type') === 'number';
      if (e.key === 'F2') { e.preventDefault(); finishRef.current(); }
      if (e.key === 'Escape' && !typingCash) { setCart([]); setPayment('dinheiro'); setCashReceived(''); setCode(''); setMsg('Venda resetada. Pronta para um novo teste.'); focusBarcode(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [large]);
  const finishRef = useRef(finish);
  finishRef.current = finish;

  const pixCode = done ? `00020126580014BR.GOV.BCB.PIX0136${done.id}52040000530398654${done.total.toFixed(2)}5802BR5913${'CONVENIENCIA'}6008SAOPAULO62070503***6304` : '';


  if (large) {
    // Igual à foto aprovada: produto atual em destaque à esquerda,
    // lista de venda em tabela à direita, total embaixo. Sem rolagem da página.
    const lastItem = lastId !== null ? cart.find((i) => i.product.id === lastId) : undefined;
    const lastProduct = lastItem?.product ?? (lastId !== null ? products.find((x) => x.id === lastId) : undefined);
    const totalQty = cart.reduce((a, i) => a + i.qty, 0);
    return (
      <div className="flex h-full flex-col gap-3 rounded-3xl bg-[#0a1e5b] p-4 text-white shadow-lg sm:p-5">
        <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[380px_1fr]">
          {/* Esquerda: produto escaneado em destaque + código de barras */}
          <div className="flex min-h-0 flex-col gap-3">
            <div className="flex flex-1 flex-col rounded-2xl bg-[#16307e] p-5">
              <p className="text-center text-xs font-bold uppercase tracking-widest text-blue-200">Produto escaneado</p>
              {lastProduct && lastItem ? (
                <>
                  <img src={lastProduct.image} alt={lastProduct.name} className="mx-auto mt-4 h-36 w-36 rounded-2xl object-cover shadow-lg" />
                  <h2 className="mt-4 text-center text-2xl font-black leading-tight">{lastProduct.name}</h2>
                  <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl bg-[#0a1e5b] px-2 py-3"><p className="text-[10px] font-bold uppercase tracking-wide text-blue-200">Qtde</p><p className="mt-1 text-2xl font-black">{lastItem.qty}</p></div>
                    <div className="rounded-xl bg-[#0a1e5b] px-2 py-3"><p className="text-[10px] font-bold uppercase tracking-wide text-blue-200">Preço unitário</p><p className="mt-1 text-xl font-black">{brl(lastProduct.price)}</p></div>
                    <div className="rounded-xl bg-[#0a1e5b] px-2 py-3"><p className="text-[10px] font-bold uppercase tracking-wide text-blue-200">Total do item</p><p className="mt-1 text-xl font-black text-sky-300">{brl(lastProduct.price * lastItem.qty)}</p></div>
                  </div>
                </>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center gap-2 py-10 text-center text-blue-200">
                  <ScanBarcode className="h-14 w-14 opacity-60" />
                  <p className="text-lg font-bold text-white">Nenhum produto ainda</p>
                  <p className="max-w-[240px] text-sm">Bipe o código de barras e o produto aparece aqui em destaque.</p>
                </div>
              )}
            </div>
            <div className="relative shrink-0 rounded-2xl bg-[#16307e] p-4">
              <label className="text-sm font-bold">Código de barras</label>
              <div className="mt-2 flex gap-2">
                <input
                  ref={inputRef} autoFocus value={code}
                  onChange={(e) => { setCode(e.target.value); setHighlight(-1); }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown') { e.preventDefault(); setHighlight((h) => Math.min(suggestions.length - 1, h + 1)); }
                    else if (e.key === 'ArrowUp') { e.preventDefault(); setHighlight((h) => Math.max(0, h - 1)); }
                    else if (e.key === 'Enter') { if (highlight >= 0 && suggestions[highlight]) addByCode(String(suggestions[highlight].barcode)); else addByCode(code); }
                  }}
                  placeholder="Digite ou escaneie o código de barras..."
                  className="min-w-0 flex-1 rounded-xl border-0 bg-white/10 px-4 py-3.5 text-sm text-white outline-none placeholder:text-blue-200/70 focus:ring-2 focus:ring-sky-400"
                />
                <button onClick={() => (highlight >= 0 && suggestions[highlight] ? addByCode(String(suggestions[highlight].barcode)) : addByCode(code))} className="flex shrink-0 items-center gap-1.5 rounded-xl bg-sky-500 px-4 text-sm font-bold text-white hover:bg-sky-400"><Search className="h-4 w-4" /> Pesquisar</button>
              </div>
              {suggestions.length > 0 && (
                <ul className="absolute left-4 right-4 top-full z-40 mt-1 overflow-hidden rounded-2xl border border-neutral-200 bg-white text-neutral-900 shadow-2xl">
                  {suggestions.map((s, i) => (
                    <li key={s.id}>
                      <button onClick={() => addByCode(String(s.barcode))} onMouseEnter={() => setHighlight(i)} className={`flex w-full items-center gap-3 px-4 py-3 text-left ${highlight === i ? 'bg-blue-50' : ''}`}>
                        <img src={s.image} alt={s.name} className="h-10 w-10 rounded-lg object-cover" />
                        <span className="min-w-0 flex-1"><b className="block truncate text-sm">{s.name}</b><span className="text-xs text-neutral-500">{brl(s.price)} · estoque {s.stock} · {s.barcode}</span></span>
                        <Plus className="h-4 w-4 shrink-0 text-blue-700" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {msg && <p className="mt-2 rounded-xl bg-amber-400/20 px-3 py-2 text-sm font-semibold text-amber-200">{msg}</p>}
              <p className="mt-2 text-[11px] text-blue-200/80">Enter adiciona · ↓ ↑ escolhe na lista · F2 finaliza · Esc reseta</p>
            </div>
          </div>

          {/* Direita: lista de venda em tabela */}
          <div className="flex min-h-0 flex-col rounded-2xl bg-[#0d2470]/60">
            <h3 className="px-5 pt-5 text-xl font-black tracking-wide">LISTA DE VENDA</h3>
            <div className="mt-4 grid grid-cols-[1fr_110px_90px_100px_40px] gap-2 px-5 text-xs font-bold uppercase tracking-wide text-blue-200">
              <span>Produto</span><span className="text-center">Qtde</span><span className="text-right">V. Unit</span><span className="text-right">V. Total</span><span />
            </div>
            {cart.length === 0 ? (
              <p className="flex-1 px-5 py-10 text-center text-blue-200/80">A lista de venda está vazia. Bipe o primeiro produto.</p>
            ) : (
              <ul className="mt-2 min-h-0 flex-1 space-y-2 overflow-y-auto px-3 pb-3">
                {cart.map((i) => (
                  <li key={i.product.id} className="grid grid-cols-[1fr_110px_90px_100px_40px] items-center gap-2 rounded-xl bg-white/10 px-3 py-3">
                    <span className="flex min-w-0 items-center gap-3">
                      <img src={i.product.image} alt={i.product.name} className="h-11 w-11 shrink-0 rounded-lg object-cover" />
                      <b className="truncate text-sm">{i.product.name}</b>
                    </span>
                    <span className="flex items-center justify-center gap-1">
                      <button onClick={() => setCart((c) => c.map((x) => (x.product.id === i.product.id ? { ...x, qty: x.qty - 1 } : x)).filter((x) => x.qty > 0))} className="flex h-8 w-8 items-center justify-center rounded-full bg-black/30 hover:bg-black/50"><Minus className="h-4 w-4" /></button>
                      <b className="w-7 text-center">{i.qty}</b>
                      <button onClick={() => setCart((c) => c.map((x) => (x.product.id === i.product.id ? { ...x, qty: Math.min(x.qty + 1, x.product.stock) } : x)))} className="flex h-8 w-8 items-center justify-center rounded-full bg-black/30 hover:bg-black/50"><Plus className="h-4 w-4" /></button>
                    </span>
                    <span className="text-right text-sm font-semibold">{brl(i.product.price)}</span>
                    <b className="text-right text-sm">{brl(i.product.price * i.qty)}</b>
                    <button onClick={() => { setCart((c) => c.filter((x) => x.product.id !== i.product.id)); if (lastId === i.product.id) setLastId(null); }} aria-label={`Remover ${i.product.name}`} className="flex h-8 w-8 items-center justify-center rounded-full text-blue-200 hover:bg-white/10 hover:text-white"><Trash2 className="h-4 w-4" /></button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Embaixo: total + pagamento + finalizar */}
        <div className="shrink-0 rounded-2xl bg-[#071238] p-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-3xl font-black leading-none">ITENS {totalQty}</p></div>
            <div className="text-right"><p className="text-xs font-bold uppercase tracking-widest text-blue-200">Valor total venda</p><p className="text-4xl font-black text-sky-400 sm:text-5xl">{brl(subtotal)}</p></div>
          </div>
          {payment === 'dinheiro' && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <label className="text-sm font-semibold text-blue-200">Valor recebido:</label>
              <input type="number" min={0} step="0.01" value={cashReceived} onChange={(e) => setCashReceived(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.currentTarget.blur(); focusBarcode(); } }} placeholder="Ex: 50,00" className="w-44 rounded-xl border-0 bg-white/10 px-4 py-2.5 text-white outline-none placeholder:text-blue-200/60" />
              {cashReceived && <b className="text-lg text-amber-400">Troco: {brl(change)}</b>}
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => { setPayment('dinheiro'); focusBarcode(); }} className={`flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-4 text-base font-black ${payment === 'dinheiro' ? 'bg-blue-500 text-white' : 'bg-blue-500/20 text-blue-200'}`}><Banknote className="h-5 w-5" /> Dinheiro</button>
            <button onClick={() => { setPayment('cartao'); focusBarcode(); }} className={`flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-4 text-base font-black ${payment === 'cartao' ? 'bg-blue-600 text-white' : 'bg-blue-600/25 text-blue-200'}`}><CreditCard className="h-5 w-5" /> Cartão</button>
            <button onClick={() => { setPayment('pix'); focusBarcode(); }} className={`flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-4 text-base font-black ${payment === 'pix' ? 'bg-cyan-500 text-white' : 'bg-cyan-500/20 text-cyan-200'}`}><QrCode className="h-5 w-5" /> Pix</button>
            <button onClick={finish} disabled={cart.length === 0} className="flex flex-[2] items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-4 text-base font-black text-white shadow hover:bg-blue-500 disabled:opacity-40"><Check className="h-5 w-5" /> Finalizar Venda</button>
            <button onClick={() => { setCart([]); setPayment('dinheiro'); setCashReceived(''); setCode(''); setQuery(''); setDone(null); setLastId(null); setMsg('Venda resetada. Pronta para um novo teste.'); focusBarcode(); }} className="flex items-center justify-center gap-2 rounded-2xl border border-red-400/40 px-5 py-4 text-base font-bold text-red-300 hover:bg-red-500/10"><RotateCcw className="h-5 w-5" /> Resetar</button>
          </div>
        </div>

        {done && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/70 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center text-neutral-900 shadow-2xl">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-100"><Check className="h-7 w-7 text-blue-700" /></div>
              <h3 className="mt-3 text-lg font-black">Venda concluída!</h3>
              <p className="text-sm text-neutral-500">{brl(done.total)} · {payLabel[done.payment]} · Balcão</p>
              {done.change !== undefined && done.change > 0 && <p className="mt-1 text-sm font-bold text-amber-600">Troco: {brl(done.change)}</p>}
              {done.payment === 'pix' && (
                <div className="mt-3 rounded-2xl bg-neutral-50 p-3 text-left">
                  <p className="text-xs font-bold">Pix copia e cola</p>
                  <p className="mt-1 break-all font-mono text-[10px] text-neutral-500">{pixCode}</p>
                  <button onClick={() => navigator.clipboard?.writeText(pixCode)} className="mt-2 flex items-center gap-1 rounded-lg bg-neutral-900 px-3 py-2 text-xs font-bold text-white"><Copy className="h-3.5 w-3.5" /> Copiar código Pix</button>
                </div>
              )}
              <button onClick={() => { setDone(null); focusBarcode(); }} className="mt-4 w-full rounded-2xl bg-blue-700 py-3 text-sm font-bold text-white">Nova venda</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`grid gap-4 ${large ? "lg:grid-cols-[1fr_460px]" : "lg:grid-cols-[1fr_380px]"}`}>
      <div className="rounded-3xl bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-black"><ScanBarcode className="h-6 w-6 text-blue-700" /> Venda no balcão</h2>
        <p className="mt-1 text-sm text-neutral-500">Passe o leitor de código de barras ou digite o código / nome e aperte Enter. Não precisa selecionar cliente.</p>
        <div className="mt-4 flex gap-2">
          <input ref={inputRef} autoFocus value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addByCode(code)} placeholder="Bipe o código de barras aqui..." className={`flex-1 rounded-2xl border-2 border-blue-600 bg-blue-50/50 px-4 font-mono outline-none ${large ? "py-4 text-lg" : "py-3.5 text-sm"}`} />
          <button onClick={() => addByCode(code)} className="rounded-2xl bg-blue-700 px-5 text-sm font-bold text-white">Adicionar</button>
        </div>
        {msg && <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800">{msg}</p>}
        <div className="relative mt-3">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar produto pelo nome..." className="w-full rounded-2xl border border-neutral-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-600" />
        </div>
        <div className={`mt-3 grid gap-2 sm:grid-cols-2 ${large ? "xl:grid-cols-3" : ""}`}>
          {filtered.map((p) => (
            <button key={p.id} onClick={() => addByCode(String(p.barcode))} disabled={p.stock <= 0} className="flex items-center gap-3 rounded-2xl border border-neutral-100 p-3 text-left transition hover:border-blue-300 hover:bg-blue-50/40 disabled:opacity-50">
              <img src={p.image} alt={p.name} className="h-12 w-12 rounded-xl object-cover" />
              <span className="min-w-0 flex-1"><b className="block truncate text-sm">{p.name}</b><span className="text-xs text-neutral-500">{brl(p.price)} · estoque {p.stock}</span></span>
              <Plus className="h-4 w-4 shrink-0 text-blue-700" />
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-3xl bg-[#0a1e5b] p-5 text-white shadow-lg">
        <h3 className="font-bold">Resumo da venda</h3>
        {cart.length === 0 ? <p className="mt-4 text-sm text-neutral-400">Nenhum item ainda. Bipe um produto para começar.</p> : (
          <ul className="mt-3 space-y-2">
            {cart.map((i) => (
              <li key={i.product.id} className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2">
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">{i.product.name}</span>
                <span className="flex items-center gap-1">
                  <button onClick={() => setCart((c) => c.map((x) => (x.product.id === i.product.id ? { ...x, qty: x.qty - 1 } : x)).filter((x) => x.qty > 0))} className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15"><Minus className="h-3.5 w-3.5" /></button>
                  <b className="w-6 text-center text-sm">{i.qty}</b>
                  <button onClick={() => setCart((c) => c.map((x) => (x.product.id === i.product.id ? { ...x, qty: Math.min(x.qty + 1, x.product.stock) } : x)))} className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-500"><Plus className="h-3.5 w-3.5" /></button>
                </span>
                <b className="w-20 text-right text-sm">{brl(i.product.price * i.qty)}</b>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4 flex justify-between border-t border-white/10 pt-3 text-lg font-black"><span>Total</span><span>{brl(subtotal)}</span></div>
        <p className="mt-4 text-xs font-bold uppercase tracking-wide text-neutral-400">Pagamento</p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {(['dinheiro', 'cartao', 'pix'] as PaymentMethod[]).map((m) => (
            <button key={m} onClick={() => setPayment(m)} className={`flex flex-col items-center gap-1 rounded-2xl py-3 text-xs font-bold ${payment === m ? 'bg-blue-500 text-white' : 'bg-white/10 text-neutral-300'}`}>
              {m === 'dinheiro' ? <Banknote className="h-5 w-5" /> : m === 'cartao' ? <CreditCard className="h-5 w-5" /> : <QrCode className="h-5 w-5" />}{payLabel[m]}
            </button>
          ))}
        </div>
        {payment === 'dinheiro' && (
          <div className="mt-3">
            <label className="text-xs font-semibold text-neutral-400">Valor recebido (para o troco)</label>
            <input type="number" min={0} step="0.01" value={cashReceived} onChange={(e) => setCashReceived(e.target.value)} placeholder="Ex: 50,00" className="mt-1 w-full rounded-xl border-0 bg-white/10 px-3.5 py-3 text-sm text-white outline-none placeholder:text-neutral-500" />
            {cashReceived && <p className="mt-1 text-sm font-bold text-amber-400">Troco: {brl(change)}</p>}
          </div>
        )}
        {payment === 'pix' && subtotal > 0 && <p className="mt-3 rounded-xl bg-white/10 px-3 py-2 text-xs leading-relaxed text-neutral-300">O cliente paga o Pix e você confirma o recebimento antes de finalizar. O código copia e cola aparece na confirmação.</p>}
        <button onClick={finish} disabled={cart.length === 0} className="mt-4 w-full rounded-2xl bg-amber-400 py-4 text-sm font-black text-neutral-900 shadow disabled:opacity-40">Finalizar venda · {brl(subtotal)}</button>
        <button onClick={() => { setCart([]); setPayment('dinheiro'); setCashReceived(''); setCode(''); setQuery(''); setDone(null); setMsg('Venda resetada. Pronta para um novo teste.'); inputRef.current?.focus(); }} className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/20 py-3 text-sm font-bold text-neutral-300 hover:bg-white/10"><RotateCcw className="h-4 w-4" /> Resetar venda (teste)</button>
        <p className="mt-2 text-center text-[11px] text-neutral-500">Ao finalizar, o estoque baixa automaticamente. O botão Resetar só limpa a venda atual, não apaga vendas já feitas.</p>
      </div>

      {done && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-100"><Check className="h-7 w-7 text-blue-700" /></div>
            <h3 className="mt-3 text-lg font-black">Venda concluída!</h3>
            <p className="text-sm text-neutral-500">{brl(done.total)} · {payLabel[done.payment]} · Balcão</p>
            {done.change !== undefined && done.change > 0 && <p className="mt-1 text-sm font-bold text-amber-600">Troco: {brl(done.change)}</p>}
            {done.payment === 'pix' && (
              <div className="mt-3 rounded-2xl bg-neutral-50 p-3 text-left">
                <p className="text-xs font-bold">Pix copia e cola</p>
                <p className="mt-1 break-all font-mono text-[10px] text-neutral-500">{pixCode}</p>
                <button onClick={() => navigator.clipboard?.writeText(pixCode)} className="mt-2 flex items-center gap-1 rounded-lg bg-neutral-900 px-3 py-2 text-xs font-bold text-white"><Copy className="h-3.5 w-3.5" /> Copiar código Pix</button>
              </div>
            )}
            <button onClick={() => setDone(null)} className="mt-4 w-full rounded-2xl bg-blue-700 py-3 text-sm font-bold text-white">Nova venda</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Produtos ---------------- */
function ProductsManager({ products, onProductsChange }: Props) {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('todos');
  const [editing, setEditing] = useState<Product | null>(null);
  const [isNew, setIsNew] = useState(false);

  const filtered = products.filter((p) => (cat === 'todos' || p.category === cat) && (!query || p.name.toLowerCase().includes(query.toLowerCase()) || p.barcode.includes(query)));

  const startNew = () => {
    setEditing({ id: Math.max(0, ...products.map((p) => p.id)) + 1, name: '', detail: '', price: 0, cost: 0, image: 'https://images.pexels.com/photos/34357798/pexels-photo-34357798.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', category: 'bebidas', rating: 4.5, reviews: 0, unit: 'un', barcode: genBarcode(), stock: 0, minStock: 5, expiry: '', active: true });
    setIsNew(true);
  };
  const saveProduct = () => {
    if (!editing || !editing.name.trim() || editing.price <= 0) return;
    onProductsChange(isNew ? [...products, editing] : products.map((p) => (p.id === editing.id ? editing : p)));
    setEditing(null);
  };
  const remove = (id: number) => { if (confirm('Excluir este produto?')) onProductsChange(products.filter((p) => p.id !== id)); };

  const set = (k: keyof Product, v: string | number | boolean | undefined) => setEditing((e) => (e ? { ...e, [k]: v } : e));
  const inputCls = 'w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600';

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-xl font-black">Produtos</h2><p className="text-sm text-neutral-500">Cadastro completo, com foto, código de barras, custo e estoque.</p></div>
        <button onClick={startNew} className="flex items-center gap-2 rounded-2xl bg-blue-700 px-4 py-3 text-sm font-bold text-white shadow hover:bg-blue-800"><Plus className="h-4 w-4" /> Novo produto</button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <div className="relative min-w-[220px] flex-1"><Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nome ou código de barras..." className="w-full rounded-2xl border border-neutral-200 bg-white py-3 pl-10 pr-4 text-sm outline-none" /></div>
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-2xl border border-neutral-200 bg-white px-3 py-3 text-sm outline-none"><option value="todos">Todas as categorias</option>{categories.filter((c) => c.id !== 'todos').map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p) => (
          <article key={p.id} className={`overflow-hidden rounded-3xl bg-white shadow-sm ${!p.active ? 'opacity-60' : ''}`}>
            <img src={p.image} alt={p.name} className="h-36 w-full object-cover" />
            <div className="p-4">
              <div className="flex items-start justify-between gap-2"><h3 className="font-bold leading-snug">{p.name}</h3><b className="shrink-0 text-blue-700">{brl(p.price)}</b></div>
              <p className="mt-0.5 text-xs text-neutral-500">{p.detail}</p>
              <p className="mt-2 text-xs text-neutral-500">Custo {brl(p.cost)} · Lucro {brl(p.price - p.cost)} · Código {p.barcode}</p>
              <p className={`mt-1 text-xs font-bold ${p.stock <= p.minStock ? 'text-red-600' : 'text-neutral-600'}`}>Estoque: {p.stock} un {p.stock <= p.minStock ? '· ESTOQUE BAIXO' : ''}{p.expiry ? ` · Validade ${p.expiry}` : ''}</p>
              <div className="mt-3 flex gap-2">
                <button onClick={() => { setEditing(p); setIsNew(false); }} className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-neutral-200 py-2.5 text-xs font-bold hover:bg-neutral-50"><Pencil className="h-3.5 w-3.5" /> Editar</button>
                <button onClick={() => remove(p.id)} className="flex items-center justify-center gap-1 rounded-xl border border-red-100 px-3 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /> Excluir</button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {filtered.length === 0 && <p className="mt-6 rounded-2xl bg-white p-8 text-center text-sm text-neutral-500 shadow-sm">Nenhum produto encontrado.</p>}

      {editing && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/70 p-4 backdrop-blur-sm">
          <div className="mx-auto my-6 w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between"><h3 className="text-lg font-black">{isNew ? 'Novo produto' : 'Editar produto'}</h3><button onClick={() => setEditing(null)} className="rounded-full p-2 hover:bg-neutral-100"><X className="h-5 w-5" /></button></div>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-600">Foto do produto</label>
                <div className="flex items-center gap-3">
                  <img src={editing.image} alt="" className="h-16 w-16 rounded-2xl object-cover" />
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-neutral-900 px-4 py-2.5 text-xs font-bold text-white"><Camera className="h-4 w-4" /> Enviar foto<input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => set('image', String(r.result)); r.readAsDataURL(f); }} /></label>
                </div>
                <input value={editing.image} onChange={(e) => set('image', e.target.value)} placeholder="Ou cole a URL da imagem" className={`${inputCls} mt-2`} />
              </div>
              <div><label className="mb-1 block text-xs font-bold text-neutral-600">Nome *</label><input value={editing.name} onChange={(e) => set('name', e.target.value)} maxLength={80} className={inputCls} /></div>
              <div><label className="mb-1 block text-xs font-bold text-neutral-600">Descrição</label><input value={editing.detail} onChange={(e) => set('detail', e.target.value)} className={inputCls} /></div>
              <div className="grid grid-cols-2 gap-2">
                <div><label className="mb-1 block text-xs font-bold text-neutral-600">Categoria</label><select value={editing.category} onChange={(e) => set('category', e.target.value)} className={inputCls}>{categories.filter((c) => c.id !== 'todos').map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                <div><label className="mb-1 block text-xs font-bold text-neutral-600">Unidade</label><select value={editing.unit} onChange={(e) => set('unit', e.target.value)} className={inputCls}>{['un', 'pacote', 'kit', 'pote', 'cesta', 'pack', 'L', 'kg'].map((u) => <option key={u} value={u}>{u}</option>)}</select></div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div><label className="mb-1 block text-xs font-bold text-neutral-600">Preço venda *</label><input type="number" min={0} step="0.01" value={editing.price || ''} onChange={(e) => set('price', Number(e.target.value))} className={inputCls} /></div>
                <div><label className="mb-1 block text-xs font-bold text-neutral-600">Custo</label><input type="number" min={0} step="0.01" value={editing.cost || ''} onChange={(e) => set('cost', Number(e.target.value))} className={inputCls} /></div>
                <div><label className="mb-1 block text-xs font-bold text-neutral-600">Preço antigo</label><input type="number" min={0} step="0.01" value={editing.oldPrice || ''} onChange={(e) => set('oldPrice', Number(e.target.value) || undefined)} className={inputCls} /></div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div><label className="mb-1 block text-xs font-bold text-neutral-600">Estoque</label><input type="number" min={0} value={editing.stock} onChange={(e) => set('stock', Number(e.target.value))} className={inputCls} /></div>
                <div><label className="mb-1 block text-xs font-bold text-neutral-600">Estoque mínimo</label><input type="number" min={0} value={editing.minStock} onChange={(e) => set('minStock', Number(e.target.value))} className={inputCls} /></div>
                <div><label className="mb-1 block text-xs font-bold text-neutral-600">Validade</label><input type="date" value={editing.expiry} onChange={(e) => set('expiry', e.target.value)} className={inputCls} /></div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-600">Código de barras (EAN)</label>
                <div className="flex gap-2"><input value={editing.barcode} onChange={(e) => set('barcode', e.target.value)} maxLength={14} className={`${inputCls} font-mono`} /><button onClick={() => set('barcode', genBarcode())} className="shrink-0 rounded-xl border border-neutral-200 px-3 text-xs font-bold">Gerar</button></div>
              </div>
              <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={editing.active} onChange={(e) => set('active', e.target.checked)} className="h-4 w-4 accent-blue-700" /> Produto ativo na loja</label>
              <button onClick={saveProduct} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-700 py-3.5 text-sm font-bold text-white"><Save className="h-4 w-4" /> Salvar produto</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Vendas ---------------- */
const orderStatusLabel: Record<string, string> = {
  aguardando: 'Aguardando confirmação',
  confirmado: 'Pagamento confirmado',
  pronto: 'Pronto para retirada',
  retirado: 'Retirado',
  concluida: 'Concluída (balcão)',
};
function SalesList({ sales, onSaleUpdate }: { sales: Sale[]; onSaleUpdate: (s: Sale) => void }) {
  const [filter, setFilter] = useState<'todas' | 'balcao' | 'delivery'>('todas');
  const list = [...sales].reverse().filter((s) => filter === 'todas' || s.channel === filter);
  const total = list.reduce((a, s) => a + s.total, 0);
  const pending = sales.filter((s) => s.status === 'aguardando').length;
  const nextStatus: Record<string, { to: Sale['status']; label: string } | null> = {
    aguardando: { to: 'confirmado', label: 'Confirmar pagamento' },
    confirmado: { to: 'pronto', label: 'Marcar pronto para retirada' },
    pronto: { to: 'retirado', label: 'Marcar como retirado' },
    retirado: null,
    concluida: null,
  };
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-xl font-black">Vendas e pedidos para retirada</h2><p className="text-sm text-neutral-500">{list.length} venda(s) · Total {brl(total)}{pending > 0 ? ` · ${pending} aguardando confirmação de pagamento` : ''}</p></div>
        <div className="flex gap-1 rounded-2xl bg-white p-1 shadow-sm">{(['todas', 'balcao', 'delivery'] as const).map((f) => <button key={f} onClick={() => setFilter(f)} className={`rounded-xl px-3.5 py-2 text-xs font-bold ${filter === f ? 'bg-neutral-900 text-white' : 'text-neutral-500'}`}>{f === 'todas' ? 'Todas' : f === 'balcao' ? 'Balcão' : 'Retirada'}</button>)}</div>
      </div>
      <div className="mt-4 space-y-2">
        {list.map((s) => {
          const next = nextStatus[s.status];
          return (
            <div key={s.id} className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <b className="text-sm">{s.channel === 'balcao' ? 'Balcão' : 'Retirada no local'} · {new Date(s.date).toLocaleString('pt-BR')}</b>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${s.status === 'aguardando' ? 'bg-amber-100 text-amber-800' : s.status === 'pronto' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'}`}>{orderStatusLabel[s.status]}</span>
              </div>
              <p className="mt-1 text-sm text-neutral-500">{s.items.map((i) => `${i.qty}x ${i.name}`).join(' · ')}{s.userName ? ` · Cliente: ${s.userName}` : ''}</p>
              <p className="mt-1 text-sm font-bold">{payLabel[s.payment]} · {brl(s.total)}</p>
              {s.readyAt && s.channel !== 'balcao' && <p className="mt-0.5 text-xs font-semibold text-blue-700">Pronto para retirar às {new Date(s.readyAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>}
              {s.change !== undefined && s.change > 0 && <p className="text-xs font-semibold text-amber-600">Troco: {brl(s.change)}</p>}
              {s.proofImage && (
                <div className="mt-3">
                  <p className="text-xs font-bold text-neutral-600">Comprovante enviado pelo cliente:</p>
                  <img src={s.proofImage} alt="Comprovante de pagamento" className="mt-1 max-h-48 rounded-xl border border-neutral-200 object-contain" />
                </div>
              )}
              {s.channel === 'delivery' && s.status === 'aguardando' && !s.proofImage && <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">Aguardando o cliente enviar o comprovante de pagamento.</p>}
              {next && (
                <button onClick={() => onSaleUpdate({ ...s, status: next.to })} className="mt-3 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white shadow hover:bg-blue-800">{next.label}</button>
              )}
            </div>
          );
        })}
        {list.length === 0 && <p className="rounded-2xl bg-white p-8 text-center text-sm text-neutral-500 shadow-sm">Nenhuma venda ainda.</p>}
      </div>
    </div>
  );
}

/* ---------------- Caixa ---------------- */
function Cashier({ sales, cash, onCashChange }: Props) {
  const [opening, setOpening] = useState('');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [moveType, setMoveType] = useState<'sangria' | 'suprimento'>('sangria');
  const [counted, setCounted] = useState('');
  const [report, setReport] = useState<null | { expected: number; counted: number; diff: number }>(null);

  const todaySales = sales.filter((s) => s.date.slice(0, 10) === todayKey());
  const byPay = (m: PaymentMethod) => todaySales.filter((s) => s.payment === m).reduce((a, s) => a + s.total, 0);
  const suprimento = cash.movements.filter((m) => m.type === 'suprimento').reduce((a, m) => a + m.amount, 0);
  const sangria = cash.movements.filter((m) => m.type === 'sangria').reduce((a, m) => a + m.amount, 0);
  const expectedCash = cash.openingBalance + byPay('dinheiro') + suprimento - sangria;
  const expectedTotal = cash.openingBalance + todaySales.reduce((a, s) => a + s.total, 0) + suprimento - sangria;

  const openCash = () => { onCashChange({ date: todayKey(), open: true, openingBalance: Number(opening) || 0, movements: [], closed: false }); };
  const addMove = () => {
    if (!amount || Number(amount) <= 0) return;
    onCashChange({ ...cash, movements: [...cash.movements, { id: uid(), date: new Date().toISOString(), type: moveType, amount: Number(amount), reason: reason || (moveType === 'sangria' ? 'Sangria' : 'Suprimento') }] });
    setAmount(''); setReason('');
  };
  const closeCash = () => {
    const countedNum = Number(counted);
    const diff = countedNum - expectedCash;
    setReport({ expected: expectedCash, counted: countedNum, diff });
    onCashChange({ ...cash, closed: true, countedCash: countedNum, closedAt: new Date().toISOString() });
  };

  if (!cash.open) {
    return (
      <div className="mx-auto max-w-md rounded-3xl bg-white p-6 text-center shadow-sm">
        <Wallet className="mx-auto h-10 w-10 text-blue-700" />
        <h2 className="mt-3 text-xl font-black">Abrir o caixa de hoje</h2>
        <p className="mt-1 text-sm text-neutral-500">Informe o valor inicial em dinheiro (troco) para começar o dia.</p>
        <input type="number" min={0} step="0.01" value={opening} onChange={(e) => setOpening(e.target.value)} placeholder="Ex: 100,00" className="mt-4 w-full rounded-2xl border border-neutral-200 px-4 py-3.5 text-center text-lg font-bold outline-none focus:border-blue-600" />
        <button onClick={openCash} className="mt-3 w-full rounded-2xl bg-blue-700 py-3.5 text-sm font-bold text-white">Abrir caixa</button>
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-3xl bg-white p-5 shadow-sm">
        <h2 className="text-lg font-black">Fluxo de caixa — hoje</h2>
        <p className="text-sm text-neutral-500">Data: {new Date().toLocaleDateString('pt-BR')}</p>
        <div className="mt-4 space-y-2 text-sm">
          <Row label="Abertura (dinheiro)" value={brl(cash.openingBalance)} />
          <Row label="Vendas em dinheiro" value={brl(byPay('dinheiro'))} />
          <Row label="Vendas no cartão" value={brl(byPay('cartao'))} />
          <Row label="Vendas no Pix" value={brl(byPay('pix'))} />
          <Row label="Suprimento (+)" value={brl(suprimento)} green />
          <Row label="Sangria (−)" value={brl(-sangria)} red />
          <div className="flex justify-between border-t pt-2 text-base font-black"><span>Esperado em dinheiro</span><span>{brl(expectedCash)}</span></div>
          <div className="flex justify-between text-base font-black"><span>Total esperado (tudo)</span><span>{brl(expectedTotal)}</span></div>
        </div>
        {cash.closed && report && (
          <div className={`mt-4 rounded-2xl p-4 text-sm font-semibold ${report.diff === 0 ? 'bg-blue-50 text-blue-800' : 'bg-amber-50 text-amber-800'}`}>
            Fechamento feito às {cash.closedAt ? new Date(cash.closedAt).toLocaleTimeString('pt-BR') : ''}.<br />
            Contado: {brl(report.counted)} · Esperado: {brl(report.expected)} · Diferença: {brl(report.diff)} {report.diff === 0 ? '(caixa certo!)' : report.diff > 0 ? '(sobra)' : '(falta)'}
          </div>
        )}
        {cash.closed && (
          <button onClick={() => { onCashChange({ date: todayKey(), open: false, openingBalance: 0, movements: [], closed: false }); setReport(null); setCounted(''); }} className="mt-3 w-full rounded-2xl border border-neutral-200 py-3 text-sm font-bold">Iniciar novo dia</button>
        )}
      </div>
      <div className="space-y-4">
        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <h3 className="font-bold">Sangria / Suprimento</h3>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button onClick={() => setMoveType('sangria')} className={`rounded-xl py-2.5 text-sm font-bold ${moveType === 'sangria' ? 'bg-red-600 text-white' : 'bg-neutral-100 text-neutral-600'}`}>Sangria (retirar)</button>
            <button onClick={() => setMoveType('suprimento')} className={`rounded-xl py-2.5 text-sm font-bold ${moveType === 'suprimento' ? 'bg-blue-700 text-white' : 'bg-neutral-100 text-neutral-600'}`}>Suprimento (colocar)</button>
          </div>
          <input type="number" min={0} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Valor R$" className="mt-3 w-full rounded-xl border border-neutral-200 px-3.5 py-3 text-sm outline-none" />
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Motivo (ex: troco, pagamento fornecedor)" className="mt-2 w-full rounded-xl border border-neutral-200 px-3.5 py-3 text-sm outline-none" />
          <button onClick={addMove} className="mt-3 w-full rounded-2xl bg-neutral-900 py-3 text-sm font-bold text-white">Registrar</button>
          <ul className="mt-3 space-y-1 text-sm">{cash.movements.map((m) => <li key={m.id} className="flex justify-between rounded-lg bg-neutral-50 px-3 py-2"><span>{m.type === 'sangria' ? '−' : '+'} {m.reason}</span><b className={m.type === 'sangria' ? 'text-red-600' : 'text-blue-700'}>{brl(m.amount)}</b></li>)}</ul>
        </div>
        {!cash.closed && (
          <div className="rounded-3xl bg-[#0a1e5b] p-5 text-white shadow-lg">
            <h3 className="font-bold">Fechamento diário</h3>
            <p className="mt-1 text-sm text-neutral-400">Conte o dinheiro do caixa e informe o valor para conferir.</p>
            <input type="number" min={0} step="0.01" value={counted} onChange={(e) => setCounted(e.target.value)} placeholder="Dinheiro contado R$" className="mt-3 w-full rounded-xl border-0 bg-white/10 px-3.5 py-3 text-sm text-white outline-none placeholder:text-neutral-500" />
            <button onClick={closeCash} disabled={!counted} className="mt-3 w-full rounded-2xl bg-amber-400 py-3.5 text-sm font-black text-neutral-900 disabled:opacity-40">Fechar o caixa de hoje</button>
          </div>
        )}
      </div>
    </div>
  );
}
function Row({ label, value, green, red }: { label: string; value: string; green?: boolean; red?: boolean }) {
  return <div className="flex justify-between"><span className="text-neutral-600">{label}</span><b className={green ? 'text-blue-700' : red ? 'text-red-600' : ''}>{value}</b></div>;
}

/* ---------------- Usuários + códigos + permissões ---------------- */
function UsersManager({ users, codes, onUsersChange, onCodesChange }: Props) {
  const [permUser, setPermUser] = useState<UserAccount | null>(null);
  const [editUser, setEditUser] = useState<UserAccount | null>(null);
  const [copied, setCopied] = useState('');
  const clients = users.filter((u) => u.role === 'cliente');
  const generate = (c: InviteCode) => onCodesChange([...codes, c]);

  const togglePerm = (key: 'canOrder' | 'seeOffers' | 'seePrices' | 'seeRatings' | 'seeHistory') => {
    if (!permUser) return;
    const updated = { ...permUser, permissions: { ...permUser.permissions, [key]: !permUser.permissions[key] } };
    setPermUser(updated);
    onUsersChange(users.map((u) => (u.id === updated.id ? updated : u)));
  };
  const toggleCat = (catId: string) => {
    if (!permUser) return;
    const cats = permUser.permissions.categories;
    const next = cats.includes(catId) ? cats.filter((c) => c !== catId) : [...cats, catId];
    // lista vazia = todas liberadas; se marcar alguma, passa a ser só as marcadas
    const updated = { ...permUser, permissions: { ...permUser.permissions, categories: next } };
    setPermUser(updated);
    onUsersChange(users.map((u) => (u.id === updated.id ? updated : u)));
  };

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-white p-5 shadow-sm">
        <h2 className="text-lg font-black">Gerar código para cliente</h2>
        <p className="mt-1 text-sm text-neutral-500">Entregue o código ao cliente. Ele usa esse código uma única vez para se cadastrar no app.</p>
        <div className="mt-3"><InviteCodeButton onGenerate={generate} /></div>
        <div className="mt-4 flex flex-wrap gap-2">
          {codes.map((c) => (
            <span key={c.code} className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold ${c.usedBy ? 'bg-neutral-100 text-neutral-400 line-through' : 'bg-blue-100 text-blue-800'}`}>
              {c.code} {c.usedBy ? '· usado' : '· livre'}
              {!c.usedBy && <button onClick={() => { navigator.clipboard?.writeText(c.code); setCopied(c.code); setTimeout(() => setCopied(''), 1200); }}>{copied === c.code ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}</button>}
            </span>
          ))}
          {codes.length === 0 && <p className="text-sm text-neutral-400">Nenhum código gerado ainda.</p>}
        </div>
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-sm">
        <h2 className="text-lg font-black">Usuários cadastrados ({clients.length})</h2>
        <p className="mt-1 text-sm text-neutral-500">Somente o Administrador edita e exclui cadastros — o cliente não tem botão de editar nem de excluir em nenhum cadastro. Escolha também o que cada cliente pode ver e fazer no app dele.</p>
        <div className="mt-4 space-y-2">
          {clients.map((u) => (
            <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-100 p-4">
              <div>
                <b className="text-sm">{u.name}</b>
                <p className="text-xs text-neutral-500">{u.email} · CPF {u.doc} · {u.city}/{u.state}</p>
                <p className="mt-1 text-xs text-neutral-400">
                  {u.fingerprint ? '· Digital ✓' : ''}{u.faceId ? ' · Rosto ✓' : ''}
                  {!u.permissions.canOrder ? ' · Retirada bloqueada' : ''}
                  {!u.permissions.seePrices ? ' · Preços ocultos' : ''}
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditUser(u)} className="flex items-center gap-1 rounded-xl border border-neutral-200 px-3.5 py-2.5 text-xs font-bold hover:bg-neutral-50"><Pencil className="h-3.5 w-3.5" /> Editar</button>
                <button onClick={() => setPermUser(u)} className="flex items-center gap-1 rounded-xl bg-blue-700 px-3.5 py-2.5 text-xs font-bold text-white"><Eye className="h-3.5 w-3.5" /> Permissões</button>
                <button onClick={() => { if (confirm(`Excluir ${u.name}?`)) onUsersChange(users.filter((x) => x.id !== u.id)); }} className="flex items-center gap-1 rounded-xl border border-red-100 px-3.5 py-2.5 text-xs font-bold text-red-600"><Trash2 className="h-3.5 w-3.5" /> Excluir</button>
              </div>
            </div>
          ))}
          {clients.length === 0 && <p className="text-sm text-neutral-400">Nenhum cliente cadastrado ainda. Gere um código acima e entregue a ele.</p>}
        </div>
      </div>

      {permUser && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/70 p-4 backdrop-blur-sm">
          <div className="mx-auto my-6 w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between"><h3 className="text-lg font-black">O que {permUser.name.split(' ')[0]} pode ver</h3><button onClick={() => setPermUser(null)} className="rounded-full p-2 hover:bg-neutral-100"><X className="h-5 w-5" /></button></div>
            <p className="mt-1 text-sm text-neutral-500">Desmarque o que você quer ocultar no app desse cliente.</p>
            <div className="mt-4 space-y-2">
              {([
                ['canOrder', 'Fazer pedidos para retirada', 'Se desligado, ele só vê os produtos, sem finalizar pedido'],
                ['seePrices', 'Ver os preços', 'Se desligado, os preços ficam ocultos'],
                ['seeOffers', 'Ver ofertas do dia', 'Se desligado, some a seção de ofertas'],
                ['seeRatings', 'Ver avaliações', 'Se desligado, some a nota e os comentários'],
                ['seeHistory', 'Ver histórico de pedidos', 'Se desligado, ele não vê os pedidos antigos'],
              ] as const).map(([key, label, desc]) => (
                <label key={key} className="flex items-start gap-3 rounded-2xl border border-neutral-100 p-3">
                  <input type="checkbox" checked={permUser.permissions[key]} onChange={() => togglePerm(key)} className="mt-0.5 h-5 w-5 accent-blue-700" />
                  <span><b className="block text-sm">{label}</b><span className="text-xs text-neutral-500">{desc}</span></span>
                </label>
              ))}
            </div>
            <div className="mt-4">
              <p className="text-sm font-bold">Categorias liberadas</p>
              <p className="text-xs text-neutral-500">Se não marcar nenhuma, todas ficam liberadas.</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {categories.filter((c) => c.id !== 'todos').map((c) => {
                  const on = permUser.permissions.categories.length === 0 || permUser.permissions.categories.includes(c.id);
                  return <button key={c.id} onClick={() => toggleCat(c.id)} className={`rounded-full px-3.5 py-2 text-xs font-bold ${on ? 'bg-blue-700 text-white' : 'bg-neutral-100 text-neutral-500'}`}>{c.icon} {c.name}</button>;
                })}
              </div>
              {permUser.permissions.categories.length > 0 && <button onClick={() => { const u = { ...permUser, permissions: { ...permUser.permissions, categories: [] } }; setPermUser(u); onUsersChange(users.map((x) => (x.id === u.id ? u : x))); }} className="mt-2 text-xs font-bold text-blue-700 underline">Liberar todas as categorias</button>}
            </div>
            <button onClick={() => setPermUser(null)} className="mt-5 w-full rounded-2xl bg-neutral-900 py-3.5 text-sm font-bold text-white">Pronto</button>
          </div>
        </div>
      )}

      {editUser && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/70 p-4 backdrop-blur-sm">
          <div className="mx-auto my-6 w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between"><h3 className="text-lg font-black">Editar cadastro — {editUser.role === 'admin' ? 'Administrador' : 'Cliente'}</h3><button onClick={() => setEditUser(null)} className="rounded-full p-2 hover:bg-neutral-100"><X className="h-5 w-5" /></button></div>
            <p className="mt-1 text-xs text-neutral-500">Somente o Administrador pode editar este cadastro.</p>
            <div className="mt-4 space-y-3">
              <div><label className="mb-1 block text-xs font-bold text-neutral-600">Nome completo</label><input value={editUser.name} maxLength={80} onChange={(e) => setEditUser({ ...editUser, name: e.target.value })} className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none" /></div>
              <div><label className="mb-1 block text-xs font-bold text-neutral-600">{editUser.docType}</label><input value={editUser.doc} inputMode="numeric" maxLength={editUser.docType === 'CPF' ? 14 : 18} onChange={(e) => setEditUser({ ...editUser, doc: maskDoc(e.target.value, editUser.docType) })} className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none" /></div>
              <div className="grid grid-cols-2 gap-2">
                <div><label className="mb-1 block text-xs font-bold text-neutral-600">Telefone</label><input value={editUser.phone} inputMode="numeric" maxLength={15} onChange={(e) => setEditUser({ ...editUser, phone: maskPhone(e.target.value) })} className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none" /></div>
                <div><label className="mb-1 block text-xs font-bold text-neutral-600">CEP</label><input value={editUser.cep} inputMode="numeric" maxLength={9} onChange={(e) => setEditUser({ ...editUser, cep: maskCep(e.target.value) })} className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none" /></div>
              </div>
              <div><label className="mb-1 block text-xs font-bold text-neutral-600">Rua / Avenida</label><input value={editUser.street} maxLength={80} onChange={(e) => setEditUser({ ...editUser, street: e.target.value })} className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none" /></div>
              <div className="grid grid-cols-3 gap-2">
                <div><label className="mb-1 block text-xs font-bold text-neutral-600">Número</label><input value={editUser.number} maxLength={6} onChange={(e) => setEditUser({ ...editUser, number: e.target.value })} className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none" /></div>
                <div><label className="mb-1 block text-xs font-bold text-neutral-600">Complemento</label><input value={editUser.complement} maxLength={30} onChange={(e) => setEditUser({ ...editUser, complement: e.target.value })} className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none" /></div>
                <div><label className="mb-1 block text-xs font-bold text-neutral-600">Bairro</label><input value={editUser.neighborhood} maxLength={40} onChange={(e) => setEditUser({ ...editUser, neighborhood: e.target.value })} className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none" /></div>
              </div>
              <div className="grid grid-cols-[1fr_80px] gap-2">
                <div><label className="mb-1 block text-xs font-bold text-neutral-600">Cidade</label><input value={editUser.city} maxLength={40} onChange={(e) => setEditUser({ ...editUser, city: e.target.value })} className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none" /></div>
                <div><label className="mb-1 block text-xs font-bold text-neutral-600">UF</label><input value={editUser.state} maxLength={2} onChange={(e) => setEditUser({ ...editUser, state: e.target.value.toUpperCase().replace(/[^A-Z]/g, '') })} className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none" /></div>
              </div>
              <button onClick={() => { onUsersChange(users.map((x) => (x.id === editUser.id ? editUser : x))); setEditUser(null); }} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-700 py-3.5 text-sm font-bold text-white"><Save className="h-4 w-4" /> Salvar alterações</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- QR Code do app ---------------- */
function QrCodePanel({ settings, onSettingsChange }: Props) {
  const [link, setLink] = useState(settings.appLink);
  const [generated, setGenerated] = useState(settings.appLink);
  const qrUrl = generated ? `https://api.qrserver.com/v1/create-qr-code/?size=500x500&margin=10&data=${encodeURIComponent(generated)}` : '';
  const generate = () => {
    const url = link.trim();
    if (!url.startsWith('http')) return;
    setGenerated(url);
    onSettingsChange({ ...settings, appLink: url });
  };
  const printQr = () => {
    const w = window.open('', '_blank', 'width=600,height=700');
    if (!w) return;
    w.document.write(`<html><head><title>QR Code - ${settings.storeName}</title></head><body style="font-family:sans-serif;text-align:center;padding:40px"><h1>${settings.storeName}</h1><p>Baixe o app ou acesse pelo celular</p><img src="${qrUrl}" style="width:420px;height:420px" /><p style="font-size:18px">Android: aponte a câmera e baixe o APK<br/>iPhone: aponte a câmera, abra o link e toque em Compartilhar &gt; Adicionar à Tela de Início</p><p>${generated}</p></body></html>`);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 500);
  };
  return (
    <div className="mx-auto max-w-lg rounded-3xl bg-white p-6 text-center shadow-sm">
      <QrCode className="mx-auto h-10 w-10 text-blue-700" />
      <h2 className="mt-3 text-xl font-black">QR Code do app</h2>
      <p className="mt-1 text-sm text-neutral-500">O cliente aponta a câmera do celular, baixa o app (Android) ou adiciona o ícone na tela inicial (iPhone). Depois é só imprimir e pregar na parede do balcão.</p>
      <div className="mt-4 text-left">
        <label className="mb-1 block text-xs font-bold text-neutral-600">Link do app</label>
        <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="Cole aqui o link do app (Bolt, Cloudflare...)" className="w-full rounded-xl border border-neutral-200 px-3.5 py-3 text-sm outline-none focus:border-blue-600" />
        <p className="mt-1 text-[11px] text-neutral-500">Por enquanto, cole o link do preview do Bolt. Quando o app estiver no Cloudflare, troque pelo link de lá. Tudo grátis, sem conta.</p>
      </div>
      <button onClick={generate} disabled={!link.trim().startsWith('http')} className="mt-4 w-full rounded-2xl bg-blue-700 py-3.5 text-sm font-bold text-white shadow hover:bg-blue-800 disabled:opacity-40">Gerar QR Code</button>
      {generated && qrUrl && (
        <>
          <img src={qrUrl} alt="QR Code do app" className="mx-auto mt-5 h-64 w-64 rounded-2xl border border-neutral-200" />
          <p className="mt-2 break-all text-xs text-neutral-500">{generated}</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <a href={qrUrl} download="qrcode-app.png" className="flex items-center justify-center gap-2 rounded-2xl border border-neutral-200 py-3 text-sm font-bold hover:bg-neutral-50">Baixar imagem</a>
            <button onClick={printQr} className="flex items-center justify-center gap-2 rounded-2xl bg-neutral-900 py-3 text-sm font-bold text-white">Imprimir</button>
          </div>
          <div className="mt-4 rounded-2xl bg-blue-50 p-4 text-left text-xs leading-relaxed text-blue-900">
            <b>Como o cliente usa:</b><br />• <b>Android:</b> aponta a câmera para o QR Code, abre o link e baixa o APK.<br />• <b>iPhone:</b> aponta a câmera, abre o link no Safari e toca em Compartilhar &gt; Adicionar à Tela de Início.
          </div>
        </>
      )}
    </div>
  );
}

/* ---------------- Ajustes ---------------- */
function SettingsPanel({ settings, onSettingsChange }: Props) {
  const [s, setS] = useState(settings);
  return (
    <div className="mx-auto max-w-lg rounded-3xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-black">Ajustes da loja</h2>
      <div className="mt-4 space-y-3">
        <div><label className="mb-1 block text-xs font-bold text-neutral-600">Nome da loja</label><input value={s.storeName} onChange={(e) => setS({ ...s, storeName: e.target.value })} className="w-full rounded-xl border border-neutral-200 px-3.5 py-3 text-sm outline-none" /></div>
        <div className="grid grid-cols-2 gap-2">
          <div><label className="mb-1 block text-xs font-bold text-neutral-600">Frete grátis a partir de (R$)</label><input type="number" value={s.freeDeliveryFrom} onChange={(e) => setS({ ...s, freeDeliveryFrom: Number(e.target.value) })} className="w-full rounded-xl border border-neutral-200 px-3.5 py-3 text-sm outline-none" /></div>
          <div><label className="mb-1 block text-xs font-bold text-neutral-600">Taxa de entrega (R$)</label><input type="number" step="0.01" value={s.deliveryFee} onChange={(e) => setS({ ...s, deliveryFee: Number(e.target.value) })} className="w-full rounded-xl border border-neutral-200 px-3.5 py-3 text-sm outline-none" /></div>
        </div>
        <div><label className="mb-1 block text-xs font-bold text-neutral-600">Aberto até</label><input value={s.openUntil} onChange={(e) => setS({ ...s, openUntil: e.target.value })} className="w-full rounded-xl border border-neutral-200 px-3.5 py-3 text-sm outline-none" placeholder="22h" /></div>
        <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
          <p className="text-sm font-black text-blue-900">Recebimento — Pix e cartão</p>
          <p className="mt-0.5 text-xs leading-relaxed text-blue-800/80">O cliente vê esses dados quando escolhe Pix ou Cartão no pedido para retirada.</p>
          <div className="mt-3 space-y-3">
            <div><label className="mb-1 block text-xs font-bold text-neutral-600">Chave Pix do dono</label><input value={s.pixKey} onChange={(e) => setS({ ...s, pixKey: e.target.value })} className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm outline-none" placeholder="CPF, CNPJ, e-mail, telefone ou chave aleatória" /></div>
            <div><label className="mb-1 block text-xs font-bold text-neutral-600">Nome de quem recebe o Pix</label><input value={s.pixName} onChange={(e) => setS({ ...s, pixName: e.target.value })} className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm outline-none" placeholder="Ex: Fabiano Aquino" /></div>
            <div><label className="mb-1 block text-xs font-bold text-neutral-600">Link de pagamento com cartão</label><input value={s.cardPaymentLink} onChange={(e) => setS({ ...s, cardPaymentLink: e.target.value })} className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm outline-none" placeholder="Cole o link do Mercado Pago, PagSeguro ou outro" /><p className="mt-1 text-[11px] text-neutral-500">O cliente abre esse link, paga com cartão e o dinheiro cai na sua conta do intermediador. Nunca cadastre número de cartão aqui.</p></div>
            <div><label className="mb-1 block text-xs font-bold text-neutral-600">Aviso de retirada</label><input value={s.pickupNote} onChange={(e) => setS({ ...s, pickupNote: e.target.value })} className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm outline-none" placeholder="Retire em até 30 minutos" /></div>
            <div><label className="mb-1 block text-xs font-bold text-neutral-600">Tempo padrão de retirada (minutos)</label><input type="number" min={5} step={5} value={s.pickupMinutes} onChange={(e) => setS({ ...s, pickupMinutes: Math.max(5, Number(e.target.value) || 30) })} className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm outline-none" /><p className="mt-1 text-[11px] text-neutral-500">Esse tempo vale para todas as compras. O cliente vê “Pronto para retirar às HH:MM”.</p></div>
          </div>
        </div>
        <label className="flex items-start gap-3 rounded-2xl border border-neutral-100 p-4">
          <input type="checkbox" checked={s.hideAdminLogin} onChange={(e) => setS({ ...s, hideAdminLogin: e.target.checked })} className="mt-0.5 h-5 w-5 accent-blue-700" />
          <span><b className="block text-sm">Ocultar entrada de Administrador na tela inicial</b><span className="text-xs text-neutral-500">Quando ligado, o cliente só vê “Entrar” e “Cadastrar” como cliente. O acesso do lojista fica num link discreto no rodapé.</span></span>
        </label>
        <button onClick={() => onSettingsChange(s)} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-700 py-3.5 text-sm font-bold text-white"><Save className="h-4 w-4" /> Salvar ajustes</button>
      </div>
      <p className="mt-4 flex items-start gap-2 rounded-2xl bg-neutral-50 p-3 text-xs leading-relaxed text-neutral-500"><EyeOff className="mt-0.5 h-4 w-4 shrink-0" /> Fase Bolt: os dados ficam salvos neste navegador. Na próxima fase, tudo vai para o Supabase, GitHub e Cloudflare.</p>
    </div>
  );
}
