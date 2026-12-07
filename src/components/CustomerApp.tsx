import { useMemo, useState } from 'react';
import {
  Search, ShoppingCart, Star, Plus, Minus, X, MapPin, Clock, Zap,
  ChevronRight, ShoppingBag, LogOut, History, Copy, Check, Banknote, CreditCard, QrCode,
} from 'lucide-react';
import { categories } from '@/data/products';
import {
  type UserAccount, type Product, type Sale, type Settings, type PaymentMethod,
  brl, uid,
} from '@/lib/store';

type Props = {
  user: UserAccount;
  products: Product[];
  sales: Sale[];
  settings: Settings;
  onOrder: (s: Sale, newProducts: Product[]) => void;
  onSaleUpdate: (s: Sale) => void;
  onLogout: () => void;
};

type CartItem = { product: Product; qty: number };

export default function CustomerApp({ user, products, sales, settings, onOrder, onSaleUpdate, onLogout }: Props) {
  const perm = user.permissions;
  const [category, setCategory] = useState('todos');
  const [query, setQuery] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderDone, setOrderDone] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [payment, setPayment] = useState<PaymentMethod>('pix');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [copied, setCopied] = useState(false);
  const [lastSale, setLastSale] = useState<Sale | null>(null);
  const [proofSent, setProofSent] = useState(false);
  const [repeatNote, setRepeatNote] = useState('');

  const visibleCats = categories.filter((c) => perm.categories.length === 0 || c.id === 'todos' || perm.categories.includes(c.id));
  const activeProducts = products.filter((p) => p.active && p.stock > 0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activeProducts.filter(
      (p) =>
        (category === 'todos' || p.category === category) &&
        (perm.categories.length === 0 || perm.categories.includes(p.category)) &&
        (!q || p.name.toLowerCase().includes(q) || p.detail.toLowerCase().includes(q)),
    );
  }, [category, query, activeProducts, perm.categories]);

  const cartCount = cart.reduce((a, i) => a + i.qty, 0);
  const subtotal = cart.reduce((a, i) => a + i.qty * i.product.price, 0);
  const deliveryFee = 0; // só retirada no local, sem taxa de entrega
  const total = subtotal;
  const missingForFree = 0;
  const mySales = sales.filter((s) => s.userId === user.id).slice().reverse();

  const addToCart = (product: Product) => {
    if (!perm.canOrder) return;
    setCart((prev) => {
      const ex = prev.find((i) => i.product.id === product.id);
      if (ex) return prev.map((i) => (i.product.id === product.id ? { ...i, qty: Math.min(i.qty + 1, product.stock) } : i));
      return [...prev, { product, qty: 1 }];
    });
  };
  const removeFromCart = (id: number) => setCart((prev) => prev.map((i) => (i.product.id === id ? { ...i, qty: i.qty - 1 } : i)).filter((i) => i.qty > 0));
  const buyAgain = (sale: Sale) => {
    if (!perm.canOrder) return;
    const missing: string[] = [];
    const items: CartItem[] = [];
    sale.items.forEach((it) => {
      const product = products.find((pr) => pr.id === it.productId);
      if (!product || !product.active || product.stock <= 0) { missing.push(it.name); return; }
      items.push({ product, qty: Math.min(it.qty, product.stock) });
    });
    setCart(items);
    setRepeatNote(missing.length ? `Não foi possível repetir: ${missing.join(', ')} (sem estoque no momento).` : '');
    setHistoryOpen(false);
    setCartOpen(true);
  };

  const confirmOrder = () => {
    const sale: Sale = {
      id: uid(), date: new Date().toISOString(), channel: 'delivery', userId: user.id, userName: user.name,
      items: cart.map((i) => ({ productId: i.product.id, name: i.product.name, price: i.product.price, qty: i.qty })),
      subtotal, deliveryFee, total, payment,
      status: payment === 'dinheiro' ? 'confirmado' : 'aguardando',
      readyAt: new Date(Date.now() + settings.pickupMinutes * 60000).toISOString(),
    };
    const newProducts = products.map((p) => {
      const item = cart.find((i) => i.product.id === p.id);
      return item ? { ...p, stock: Math.max(0, p.stock - item.qty) } : p;
    });
    onOrder(sale, newProducts);
    setLastSale(sale);
    setProofSent(false);
    setOrderDone(true);
    setCart([]);
    setTimeout(() => { setCheckoutOpen(false); setOrderDone(false); setCartOpen(false); }, 3000);
  };

  const featured = activeProducts.filter((p) => p.oldPrice).slice(0, 4);
  const pixCode = lastSale ? `00020126580014BR.GOV.BCB.PIX0136${lastSale.id}52040000530398654${lastSale.total.toFixed(2)}5802BR5913CONVENIENCIA6008SAOPAULO62070503***6304` : '';

  return (
    <div className="min-h-screen bg-neutral-100 font-sans text-neutral-900">
      <header className="sticky top-0 z-30 bg-blue-700 text-white shadow-lg">
        <div className="mx-auto max-w-6xl px-4 py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500 shadow-inner"><ShoppingBag className="h-5 w-5" /></div>
              <div>
                <h1 className="text-lg font-bold leading-tight">{settings.storeName}</h1>
                <p className="flex items-center gap-1 text-xs text-blue-100"><MapPin className="h-3 w-3" /> Olá, {user.name.split(' ')[0]} · Retirar no local</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {perm.seeHistory && (
                <button onClick={() => setHistoryOpen(true)} className="flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2.5 text-xs font-bold backdrop-blur hover:bg-white/25"><History className="h-4 w-4" /><span className="hidden sm:inline">Pedidos</span></button>
              )}
              <span className="hidden rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-bold text-blue-100 md:inline">By Fabiano Aquino</span>
              <button onClick={onLogout} className="flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2.5 text-xs font-bold backdrop-blur hover:bg-white/25"><LogOut className="h-4 w-4" /><span className="hidden sm:inline">Sair</span></button>
              <button onClick={() => setCartOpen(true)} className="relative flex items-center gap-2 rounded-full bg-white/15 px-4 py-2.5 text-sm font-semibold backdrop-blur hover:bg-white/25 active:scale-95">
                <ShoppingCart className="h-5 w-5" /><span className="hidden sm:inline">Carrinho</span>
                {cartCount > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-xs font-bold text-neutral-900">{cartCount}</span>}
              </button>
            </div>
          </div>
          <div className="relative mt-4">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar produtos..." className="w-full rounded-full border-0 bg-white py-3 pl-11 pr-4 text-sm text-neutral-900 placeholder:text-neutral-400 shadow focus:outline-none focus:ring-2 focus:ring-amber-400" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-5">
        {!perm.canOrder && (
          <div className="mb-4 rounded-2xl bg-amber-50 p-4 text-sm font-semibold text-amber-800 ring-1 ring-amber-200">A retirada está desativada para a sua conta pelo Administrador. Você pode ver os produtos, mas não consegue finalizar pedidos.</div>
        )}
        <section className="relative overflow-hidden rounded-2xl shadow-md">
          <img src="https://images.pexels.com/photos/34357798/pexels-photo-34357798.jpeg?auto=compress&cs=tinysrgb&h=650&w=940" alt="Prateleiras de conveniência" className="h-44 w-full object-cover sm:h-56" />
          <div className="absolute inset-0 bg-gradient-to-r from-blue-900/85 via-blue-900/55 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center gap-1.5 p-6 text-white sm:p-8">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-neutral-900"><Zap className="h-3.5 w-3.5" /> Retirar no local</span>
            <h2 className="max-w-xs text-2xl font-bold leading-tight sm:text-3xl">Tudo o que você precisa, sem sair de casa</h2>
            <p className="flex items-center gap-1.5 text-sm text-blue-50"><Clock className="h-4 w-4" /> Aberto agora · até {settings.openUntil} · {`Retirar em até ${settings.pickupMinutes} minutos`}</p>
          </div>
        </section>

        <section className="mt-6">
          <div className="flex gap-2 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {visibleCats.map((cat) => (
              <button key={cat.id} onClick={() => setCategory(cat.id)} className={`flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition active:scale-95 ${category === cat.id ? 'border-blue-700 bg-blue-700 text-white shadow' : 'border-neutral-200 bg-white text-neutral-700 hover:border-blue-300'}`}>
                <span>{cat.icon}</span> {cat.name}
              </button>
            ))}
          </div>
        </section>

        {perm.seeOffers && category === 'todos' && !query && (
          <section className="mt-4">
            <h2 className="mb-3 text-base font-bold sm:text-lg">Ofertas do dia</h2>
            <div className="flex gap-3 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {featured.map((product) => (
                <div key={product.id} className="w-56 shrink-0 rounded-xl border border-amber-200 bg-amber-50 p-3">
                  <div className="flex items-center gap-3">
                    <img src={product.image} alt={product.name} className="h-14 w-14 rounded-lg object-cover" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{product.name}</p>
                      <p className="text-sm">{perm.seePrices ? <><span className="font-bold text-blue-700">{brl(product.price)}</span> <span className="text-xs text-neutral-400 line-through">{product.oldPrice ? brl(product.oldPrice) : ''}</span></> : <span className="text-xs text-neutral-500">Preço oculto</span>}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mt-6">
          <h2 className="mb-3 text-base font-bold sm:text-lg">{query ? `Resultados para "${query}"` : 'Produtos'}</h2>
          {filtered.length === 0 ? (
            <p className="rounded-xl bg-white p-8 text-center text-sm text-neutral-500 shadow-sm">Nenhum produto encontrado. Tente outra busca.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {filtered.map((product) => (
                <article key={product.id} className="group flex flex-col overflow-hidden rounded-xl bg-white shadow-sm transition hover:shadow-md">
                  <div className="relative">
                    <img src={product.image} alt={product.name} loading="lazy" className="h-28 w-full object-cover transition duration-300 group-hover:scale-105 sm:h-36" />
                    {product.oldPrice && perm.seePrices && <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">-{Math.round((1 - product.price / product.oldPrice) * 100)}%</span>}
                  </div>
                  <div className="flex flex-1 flex-col gap-1 p-3">
                    <h3 className="text-sm font-semibold leading-snug">{product.name}</h3>
                    <p className="text-xs text-neutral-500">{product.detail}</p>
                    {perm.seeRatings && (
                      <div className="mt-0.5 flex items-center gap-1 text-xs text-neutral-600"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{product.rating.toFixed(1)}<span className="text-neutral-400">({product.reviews})</span></div>
                    )}
                    <div className="mt-auto flex items-end justify-between pt-2">
                      <div>
                        {product.oldPrice && perm.seePrices && <p className="text-[11px] text-neutral-400 line-through">{brl(product.oldPrice)}</p>}
                        {perm.seePrices ? <p className="text-sm font-bold text-blue-700">{brl(product.price)}<span className="text-[11px] font-normal text-neutral-500">/{product.unit}</span></p> : <p className="text-xs font-semibold text-neutral-500">Preço oculto</p>}
                      </div>
                      <button onClick={() => addToCart(product)} disabled={!perm.canOrder} aria-label={`Adicionar ${product.name} ao carrinho`} className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-700 text-white shadow transition hover:bg-blue-800 active:scale-90 disabled:opacity-40"><Plus className="h-4 w-4" /></button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {cartOpen && (
        <div className="fixed inset-0 z-40">
          <div className="absolute inset-0 bg-neutral-900/50 backdrop-blur-sm" onClick={() => setCartOpen(false)} />
          <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
              <h2 className="text-lg font-bold">Seu carrinho</h2>
              <button onClick={() => setCartOpen(false)} className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100" aria-label="Fechar carrinho"><X className="h-5 w-5" /></button>
            </div>
            {cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 text-neutral-400"><ShoppingCart className="h-12 w-12" /><p className="text-sm">Seu carrinho está vazio</p></div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4">
                  <div className="mb-4 rounded-lg bg-blue-50 p-3 text-xs text-blue-800"><strong>Retirar no local</strong> · {`Retirar em até ${settings.pickupMinutes} minutos`} · Sem taxa de entrega.</div>
                  <ul className="flex flex-col gap-3">
                    {cart.map(({ product, qty }) => (
                      <li key={product.id} className="flex items-center gap-3 rounded-xl border border-neutral-100 p-3">
                        <img src={product.image} alt={product.name} className="h-14 w-14 rounded-lg object-cover" />
                        <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{product.name}</p><p className="text-sm font-bold text-blue-700">{perm.seePrices ? brl(product.price * qty) : ''}</p></div>
                        <div className="flex items-center gap-1 rounded-full bg-neutral-100 p-1">
                          <button onClick={() => removeFromCart(product.id)} className="flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-sm"><Minus className="h-3.5 w-3.5" /></button>
                          <span className="w-6 text-center text-sm font-bold">{qty}</span>
                          <button onClick={() => addToCart(product)} className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-700 text-white shadow-sm"><Plus className="h-3.5 w-3.5" /></button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 rounded-xl bg-neutral-50 p-3 text-xs leading-relaxed text-neutral-600">Retirar em: {settings.storeName} · {`Retirar em até ${settings.pickupMinutes} minutos`}</p>
                </div>
                <div className="border-t border-neutral-100 px-5 py-4">
                  <div className="mb-1 flex justify-between text-sm text-neutral-600"><span>Subtotal</span><span>{brl(subtotal)}</span></div>
                  <div className="mb-3 flex justify-between text-sm text-neutral-600"><span>Retirada no local</span><span className="font-bold text-blue-700">Grátis</span></div>
                  <div className="mb-4 flex justify-between text-base font-bold"><span>Total</span><span>{brl(total)}</span></div>
                  <button onClick={() => setCheckoutOpen(true)} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 py-3.5 text-sm font-bold text-white shadow hover:bg-blue-800 active:scale-[0.98]">Finalizar pedido <ChevronRight className="h-4 w-4" /></button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-neutral-900/50 backdrop-blur-sm" />
          <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl">
            {orderDone ? (
              <>
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100"><Check className="h-8 w-8 text-blue-700" /></div>
                <h2 className="text-lg font-bold">Pedido confirmado!</h2>
                <p className="mt-1 text-sm text-neutral-500">Retirar no local · {`Retirar em até ${settings.pickupMinutes} minutos`}</p>
                {lastSale?.readyAt && <p className="mt-1 text-base font-black text-blue-700">Pronto para retirar às {new Date(lastSale.readyAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>}
                {lastSale?.payment === 'dinheiro' && (
                  <p className="mt-3 rounded-2xl bg-blue-50 p-3 text-sm font-semibold text-blue-800">Pague em dinheiro na hora de retirar. É só chegar e buscar seu pedido.</p>
                )}
                {lastSale?.payment === 'pix' && (
                  <div className="mt-3 rounded-2xl bg-neutral-50 p-3 text-left">
                    <p className="text-xs font-bold">Pague com Pix</p>
                    {settings.pixKey ? (
                      <>
                        <p className="mt-1 text-sm">Chave Pix: <b className="break-all">{settings.pixKey}</b>{settings.pixName ? ` · ${settings.pixName}` : ''}</p>
                        <button onClick={() => { navigator.clipboard?.writeText(settings.pixKey); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="mt-2 flex items-center gap-1 rounded-lg bg-neutral-900 px-3 py-2 text-xs font-bold text-white"><Copy className="h-3.5 w-3.5" /> {copied ? 'Chave copiada!' : 'Copiar chave Pix'}</button>
                      </>
                    ) : <p className="mt-1 text-xs text-neutral-500">O dono ainda não cadastrou a chave Pix. Aguarde o contato da loja.</p>}
                    <p className="mt-3 text-xs font-bold">Pix copia e cola</p>
                    <p className="mt-1 break-all font-mono text-[10px] text-neutral-500">{pixCode}</p>
                    <button onClick={() => { navigator.clipboard?.writeText(pixCode); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="mt-2 flex items-center gap-1 rounded-lg bg-neutral-900 px-3 py-2 text-xs font-bold text-white"><Copy className="h-3.5 w-3.5" /> Copiar código Pix</button>
                  </div>
                )}
                {lastSale?.payment === 'cartao' && (
                  <div className="mt-3 rounded-2xl bg-neutral-50 p-3 text-left">
                    <p className="text-xs font-bold">Pague com cartão</p>
                    {settings.cardPaymentLink ? (
                      <a href={settings.cardPaymentLink} target="_blank" rel="noreferrer" className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white">Abrir link de pagamento</a>
                    ) : <p className="mt-1 text-xs text-neutral-500">O dono ainda não cadastrou o link de pagamento. Pague com cartão na retirada ou aguarde o contato da loja.</p>}
                    <p className="mt-2 text-xs text-neutral-500">Depois de pagar, envie o comprovante abaixo.</p>
                  </div>
                )}
                {lastSale && lastSale.payment !== 'dinheiro' && (
                  <div className="mt-3 rounded-2xl border border-dashed border-neutral-300 p-3 text-left">
                    <p className="text-xs font-bold">Enviar comprovante de pagamento</p>
                    {proofSent || lastSale.proofImage ? (
                      <p className="mt-1 text-xs font-semibold text-emerald-700">Comprovante enviado! Aguardando a confirmação do dono da loja.</p>
                    ) : (
                      <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-3 text-xs font-bold text-white">Anexar foto do comprovante<input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (!f || !lastSale) return; const r = new FileReader(); r.onload = () => { const updated = { ...lastSale, proofImage: String(r.result) }; setLastSale(updated); onSaleUpdate(updated); setProofSent(true); }; r.readAsDataURL(f); }} /></label>
                    )}
                    {lastSale.proofImage && <img src={lastSale.proofImage} alt="Comprovante enviado" className="mt-2 max-h-40 w-full rounded-xl object-contain" />}
                  </div>
                )}
              </>
            ) : (
              <>
                <h2 className="text-lg font-bold">Revisar pedido</h2>
                {repeatNote && <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">{repeatNote}</p>}
                <p className="mt-1 text-sm text-neutral-500">{brl(total)} · retirar no local · {`Retirar em até ${settings.pickupMinutes} minutos`}</p>
                <p className="mt-1 text-sm font-bold text-blue-700">Pronto para retirar às {new Date(Date.now() + settings.pickupMinutes * 60000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>
                <p className="mt-1 text-xs text-neutral-500">Retirar em: {settings.storeName}</p>
                <p className="mt-4 text-left text-xs font-bold uppercase tracking-wide text-neutral-500">Pagamento</p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(['dinheiro', 'cartao', 'pix'] as PaymentMethod[]).map((m) => (
                    <button key={m} onClick={() => setPayment(m)} className={`flex flex-col items-center gap-1 rounded-xl border py-3 text-xs font-bold ${payment === m ? 'border-blue-700 bg-blue-50 text-blue-700' : 'border-neutral-200 text-neutral-600'}`}>
                      {m === 'dinheiro' ? <Banknote className="h-5 w-5" /> : m === 'cartao' ? <CreditCard className="h-5 w-5" /> : <QrCode className="h-5 w-5" />}{m === 'dinheiro' ? 'Dinheiro' : m === 'cartao' ? 'Cartão' : 'Pix'}
                    </button>
                  ))}
                </div>
                <div className="mt-5 flex gap-3">
                  <button onClick={() => setCheckoutOpen(false)} className="flex-1 rounded-xl border border-neutral-200 py-3 text-sm font-semibold text-neutral-700 hover:bg-neutral-50">Voltar</button>
                  <button onClick={confirmOrder} className="flex-1 rounded-xl bg-blue-700 py-3 text-sm font-bold text-white shadow hover:bg-blue-800">Confirmar</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {historyOpen && perm.seeHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-neutral-900/50 backdrop-blur-sm" onClick={() => setHistoryOpen(false)} />
          <div className="relative max-h-[80vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between"><h3 className="text-lg font-bold">Meus pedidos</h3><button onClick={() => setHistoryOpen(false)} className="rounded-full p-2 hover:bg-neutral-100"><X className="h-5 w-5" /></button></div>
            {mySales.length === 0 && <p className="mt-4 text-sm text-neutral-500">Você ainda não fez pedidos.</p>}
            <div className="mt-3 space-y-2">{mySales.map((s) => {
              const label = s.status === 'aguardando' ? 'Aguardando confirmação' : s.status === 'confirmado' ? 'Pagamento confirmado' : s.status === 'pronto' ? 'Pronto para retirada' : s.status === 'retirado' ? 'Retirado' : 'Concluída';
              return (
                <div key={s.id} className="rounded-2xl border border-neutral-100 p-3">
                  <div className="flex justify-between gap-2 text-sm"><b>{new Date(s.date).toLocaleString('pt-BR')}</b><b className="shrink-0 text-blue-700">{brl(s.total)}</b></div>
                  <p className="mt-1 text-xs text-neutral-500">{s.items.map((i) => `${i.qty}x ${i.name}`).join(' · ')}</p>
                  {s.status === 'pronto' && (
                    <p className="mt-2 rounded-2xl bg-emerald-600 px-4 py-3 text-center text-base font-black text-white">Pode retirar! Seu pedido está pronto.</p>
                  )}
                  {s.status === 'retirado' && (
                    <p className="mt-2 rounded-2xl bg-neutral-100 px-4 py-3 text-center text-sm font-bold text-neutral-600">Pedido retirado. Obrigado!</p>
                  )}
                  <p className="mt-1"><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${s.status === 'aguardando' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>{label}</span></p>
                  {s.readyAt && <p className="mt-1 text-xs font-semibold text-blue-700">Pronto para retirar às {new Date(s.readyAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>}
                  {s.proofImage && <img src={s.proofImage} alt="Comprovante" className="mt-2 max-h-32 rounded-xl object-contain" />}
                  {perm.canOrder && (
                    <button onClick={() => buyAgain(s)} className="mt-2 w-full rounded-xl bg-blue-700 py-2.5 text-xs font-bold text-white hover:bg-blue-800">Comprar novamente</button>
                  )}
                  {s.status === 'aguardando' && s.payment !== 'dinheiro' && !s.proofImage && (
                    <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-2.5 text-xs font-bold text-white">Enviar comprovante<input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => onSaleUpdate({ ...s, proofImage: String(r.result) }); r.readAsDataURL(f); }} /></label>
                  )}
                </div>
              );
            })}</div>
          </div>
        </div>
      )}

      {cartCount > 0 && !cartOpen && (
        <button onClick={() => setCartOpen(true)} className="fixed bottom-5 left-1/2 z-30 flex w-[calc(100%-2.5rem)] max-w-md -translate-x-1/2 items-center justify-between rounded-full bg-blue-700 px-5 py-3.5 text-white shadow-xl sm:hidden">
          <span className="flex items-center gap-2 text-sm font-bold"><ShoppingCart className="h-5 w-5" />{cartCount} {cartCount === 1 ? 'item' : 'itens'}</span>
          <span className="text-sm font-bold">{brl(total)}</span>
        </button>
      )}
    </div>
  );
}
