import { useState } from 'react';
import {
  ShoppingBag, LogIn, UserPlus, ShieldCheck, Store, User as UserIcon,
  Fingerprint, ScanFace, Copy, Check, ChevronLeft, Zap, Clock, MapPin, Eye, EyeOff,
} from 'lucide-react';
import {
  type UserAccount, type Role, type InviteCode, type Settings,
  defaultPermissions, uid, genCode, onlyDigits,
} from '@/lib/store';

type Props = {
  users: UserAccount[];
  codes: InviteCode[];
  settings: Settings;
  onLogin: (u: UserAccount) => void;
  onRegister: (u: UserAccount, codeUsed?: string) => void;
  onGenerateCode: (code: InviteCode) => void;
};

const emptyForm = {
  name: '', docType: 'CPF' as 'CPF' | 'CNPJ', doc: '', email: '', phone: '',
  password: '', confirm: '', birthDate: '', cep: '', street: '', number: '',
  complement: '', neighborhood: '', city: '', state: '', storeName: '', inviteCode: '',
};

// Máscaras e limites de caracteres dos cadastros
export function maskDoc(value: string, type: 'CPF' | 'CNPJ') {
  const d = onlyDigits(value).slice(0, type === 'CPF' ? 11 : 14);
  if (type === 'CPF') return d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  return d.replace(/(\d{2})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1/$2').replace(/(\d{4})(\d{1,2})$/, '$1-$2');
}
export function maskPhone(value: string) {
  const d = onlyDigits(value).slice(0, 11);
  if (d.length <= 10) return d.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d{1,4})$/, '$1-$2');
  return d.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d{1,4})$/, '$1-$2');
}
export function maskCep(value: string) {
  const d = onlyDigits(value).slice(0, 8);
  return d.replace(/(\d{5})(\d{1,3})$/, '$1-$2');
}

export default function AuthScreen({ users, codes, settings, onLogin, onRegister }: Props) {
  const [screen, setScreen] = useState<'welcome' | 'login' | 'role' | 'register'>('welcome');
  const [loginRole, setLoginRole] = useState<Role>('cliente');
  const [regRole, setRegRole] = useState<Role>('cliente');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [fingerprint, setFingerprint] = useState(false);
  const [faceId, setFaceId] = useState(false);
  const [scanning, setScanning] = useState<null | 'digital' | 'rosto' | 'login-digital' | 'login-rosto'>(null);
  const [scanMsg, setScanMsg] = useState('');
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  const set = (k: string, v: string) => {
    let val = v;
    if (k === 'doc') val = maskDoc(v, form.docType);
    if (k === 'phone') val = maskPhone(v);
    if (k === 'cep') val = maskCep(v);
    if (k === 'state') val = v.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2);
    if (k === 'inviteCode') val = v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    if (k === 'number') val = v.slice(0, 6);
    setForm((f) => ({ ...f, [k]: val }));
  };

  const findLoginUser = () => {
    const id = onlyDigits(identifier);
    return users.find(
      (u) =>
        u.role === loginRole &&
        (u.email.toLowerCase() === identifier.trim().toLowerCase() ||
          onlyDigits(u.doc) === id ||
          onlyDigits(u.email) === id),
    );
  };

  const doLogin = () => {
    setError('');
    const u = findLoginUser();
    if (!u) return setError('Conta não encontrada. Confira o e-mail ou CPF/CNPJ.');
    if (u.password !== password) return setError('Senha incorreta.');
    onLogin(u);
  };

  const biometricLogin = (kind: 'digital' | 'rosto') => {
    setError('');
    const u = findLoginUser();
    if (!u) return setError('Digite primeiro seu e-mail ou CPF/CNPJ para identificar a conta.');
    if (kind === 'digital' && !u.fingerprint) return setError('Essa conta não tem digital cadastrada. Entre com a senha e ative a biometria no cadastro.');
    if (kind === 'rosto' && !u.faceId) return setError('Essa conta não tem reconhecimento facial cadastrado.');
    setScanning(kind === 'digital' ? 'login-digital' : 'login-rosto');
    setScanMsg(kind === 'digital' ? 'Encoste o dedo no sensor...' : 'Olhe para a câmera...');
    setTimeout(() => {
      setScanning(null);
      onLogin(u);
    }, 1800);
  };

  const enrollBio = (kind: 'digital' | 'rosto') => {
    setScanning(kind);
    setScanMsg(kind === 'digital' ? 'Encoste o dedo no sensor do aparelho...' : 'Centralize o rosto na câmera...');
    setTimeout(() => {
      setScanning(null);
      if (kind === 'digital') setFingerprint(true);
      else setFaceId(true);
    }, 1600);
  };

  const doRegister = () => {
    setError('');
    if (!form.name.trim()) return setError('Informe o nome completo.');
    const docDigits = onlyDigits(form.doc).length;
    if ((form.docType === 'CPF' && docDigits !== 11) || (form.docType === 'CNPJ' && docDigits !== 14))
      return setError(form.docType === 'CPF' ? 'CPF incompleto: são 11 números.' : 'CNPJ incompleto: são 14 números.');
    if (form.phone && ![10, 11].includes(onlyDigits(form.phone).length)) return setError('Telefone incompleto: use DDD + número (10 ou 11 números).');
    if (form.cep && onlyDigits(form.cep).length !== 8) return setError('CEP incompleto: são 8 números.');
    if (!form.email.includes('@')) return setError('Informe um e-mail válido.');
    if (form.password.length < 4) return setError('A senha precisa ter ao menos 4 caracteres.');
    if (form.password !== form.confirm) return setError('As senhas não conferem.');
    if (users.some((u) => u.email.toLowerCase() === form.email.trim().toLowerCase()))
      return setError('Esse e-mail já está cadastrado.');
    if (users.some((u) => onlyDigits(u.doc) === onlyDigits(form.doc)))
      return setError('Esse CPF/CNPJ já está cadastrado.');
    if (regRole === 'admin' && users.some((u) => u.role === 'admin'))
      return setError('Já existe um Administrador cadastrado. Só pode ter 1.');
    let codeUsed: string | undefined;
    if (regRole === 'cliente') {
      const code = form.inviteCode.trim().toUpperCase();
      if (!code) return setError('Informe o código gerado pelo Administrador.');
      const found = codes.find((c) => c.code === code && !c.usedBy);
      if (!found) return setError('Código inválido ou já usado. Peça um novo código ao Administrador.');
      codeUsed = code;
    }
    const user: UserAccount = {
      id: uid(),
      role: regRole,
      name: form.name.trim(),
      docType: form.docType,
      doc: form.doc.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      password: form.password,
      birthDate: form.birthDate,
      cep: form.cep.trim(),
      street: form.street.trim(),
      number: form.number.trim(),
      complement: form.complement.trim(),
      neighborhood: form.neighborhood.trim(),
      city: form.city.trim(),
      state: form.state.trim().toUpperCase(),
      storeName: regRole === 'admin' ? form.storeName.trim() || settings.storeName : undefined,
      inviteCodeUsed: codeUsed,
      fingerprint,
      faceId,
      permissions: defaultPermissions,
      createdAt: new Date().toISOString(),
    };
    onRegister(user, codeUsed);
    setOk('Cadastro feito com sucesso! Agora entre com seus dados.');
    setForm(emptyForm); setFingerprint(false); setFaceId(false);
    setScreen('login'); setLoginRole(regRole);
  };

  const inputCls = 'w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100';
  const labelCls = 'mb-1 block text-xs font-semibold text-neutral-600';

  return (
    <div className="min-h-screen bg-[#0a1e5b] text-white">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <img src="https://images.pexels.com/photos/34357798/pexels-photo-34357798.jpeg?auto=compress&cs=tinysrgb&h=650&w=940" alt="Conveniência" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-blue-950/70 via-neutral-950/80 to-neutral-950" />
        <div className="relative mx-auto max-w-6xl px-5 pb-10 pt-10">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500 shadow-lg shadow-blue-500/40"><ShoppingBag className="h-6 w-6" /></div>
            <div>
              <h1 className="text-2xl font-black leading-none">{settings.storeName}</h1>
              <p className="mt-1 flex items-center gap-1 text-xs text-blue-200"><MapPin className="h-3 w-3" /> Entrega em até 12 min <span className="text-neutral-400">·</span> <Clock className="h-3 w-3" /> Aberto até {settings.openUntil}</p>
            </div>
            </div>
            <span className="shrink-0 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold text-blue-100 backdrop-blur">By Fabiano Aquino</span>
          </div>
          <h2 className="mt-10 max-w-lg text-4xl font-black leading-tight sm:text-5xl">
            Tudo o que você precisa, <span className="text-amber-400">sem sair de casa.</span>
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-neutral-300">
            Peça pelo delivery ou venha no balcão. Bebidas geladas, salgadinhos, doces e muito mais — com entrega expressa.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold backdrop-blur"><Zap className="h-3.5 w-3.5 text-amber-400" /> Entrega expressa</span>
            <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold backdrop-blur">Frete grátis acima de R$ 35</span>
            <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold backdrop-blur">Pix, cartão e dinheiro</span>
          </div>
        </div>
      </div>

      <div className="relative mx-auto -mt-2 max-w-md px-5 pb-16">
        {error && <p className="mb-3 rounded-xl bg-red-500/15 px-4 py-3 text-sm text-red-300 ring-1 ring-red-500/30">{error}</p>}
        {ok && <p className="mb-3 rounded-xl bg-blue-500/15 px-4 py-3 text-sm text-blue-300 ring-1 ring-blue-500/30">{ok}</p>}

        {screen === 'welcome' && (
          <div className="rounded-3xl bg-white p-5 text-neutral-900 shadow-2xl">
            <h3 className="text-lg font-bold">Bem-vindo!</h3>
            <p className="mt-1 text-sm text-neutral-500">Entre com sua conta ou crie uma para pedir pelo delivery.</p>
            <button onClick={() => setScreen('login')} className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-700 py-4 text-sm font-bold text-white shadow-lg shadow-blue-700/30 transition hover:bg-blue-800 active:scale-[0.98]">
              <LogIn className="h-5 w-5" /> Entrar
            </button>
            <button onClick={() => setScreen('role')} className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-blue-700 py-4 text-sm font-bold text-blue-700 transition hover:bg-blue-50 active:scale-[0.98]">
              <UserPlus className="h-5 w-5" /> Cadastrar
            </button>
            <p className="mt-4 text-center text-xs text-neutral-400">Primeiro acesso? O Administrador (dono da loja) se cadastra primeiro e gera o código para os clientes.</p>
            {!settings.hideAdminLogin && (
              <button onClick={() => { setScreen('login'); setLoginRole('admin'); }} className="mt-2 w-full text-center text-xs font-semibold text-neutral-500 underline">Sou o Administrador da loja</button>
            )}
            {settings.hideAdminLogin && (
              <button onClick={() => { setScreen('login'); setLoginRole('admin'); }} className="mt-2 w-full text-center text-[11px] text-neutral-400">Área do lojista</button>
            )}
          </div>
        )}

        {screen === 'login' && (
          <div className="rounded-3xl bg-white p-5 text-neutral-900 shadow-2xl">
            <button onClick={() => setScreen('welcome')} className="flex items-center gap-1 text-xs font-semibold text-neutral-500"><ChevronLeft className="h-4 w-4" /> Voltar</button>
            <h3 className="mt-3 text-lg font-bold">Entrar</h3>
            {!settings.hideAdminLogin && (
              <div className="mt-3 grid grid-cols-2 gap-2 rounded-2xl bg-neutral-100 p-1">
                {(['cliente', 'admin'] as Role[]).map((r) => (
                  <button key={r} onClick={() => setLoginRole(r)} className={`rounded-xl py-2.5 text-sm font-bold ${loginRole === r ? 'bg-white text-blue-700 shadow' : 'text-neutral-500'}`}>
                    {r === 'cliente' ? 'Cliente' : 'Administrador'}
                  </button>
                ))}
              </div>
            )}
            {settings.hideAdminLogin && loginRole === 'admin' && <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">Acesso do lojista</p>}
            <div className="mt-4 space-y-3">
              <div><label className={labelCls}>E-mail ou CPF/CNPJ</label><input value={identifier} onChange={(e) => setIdentifier(e.target.value)} className={inputCls} placeholder="seu@email.com ou 000.000.000-00" /></div>
              <div>
                <label className={labelCls}>Senha</label>
                <div className="relative">
                  <input type={showPass ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && doLogin()} className={inputCls} placeholder="Sua senha" />
                  <button onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400">{showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                </div>
              </div>
              <button onClick={doLogin} className="w-full rounded-2xl bg-blue-700 py-3.5 text-sm font-bold text-white shadow hover:bg-blue-800 active:scale-[0.98]">Entrar</button>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => biometricLogin('digital')} className="flex items-center justify-center gap-2 rounded-2xl border border-neutral-200 py-3 text-xs font-bold text-neutral-700 hover:bg-neutral-50"><Fingerprint className="h-5 w-5 text-blue-700" /> Digital</button>
                <button onClick={() => biometricLogin('rosto')} className="flex items-center justify-center gap-2 rounded-2xl border border-neutral-200 py-3 text-xs font-bold text-neutral-700 hover:bg-neutral-50"><ScanFace className="h-5 w-5 text-blue-700" /> Rosto / Face ID</button>
              </div>
              <p className="text-center text-[11px] leading-relaxed text-neutral-400">A biometria usa o sensor do seu aparelho. Cadastre a digital e o rosto no seu cadastro para entrar sem digitar a senha.</p>
            </div>
          </div>
        )}

        {screen === 'role' && (
          <div className="rounded-3xl bg-white p-5 text-neutral-900 shadow-2xl">
            <button onClick={() => setScreen('welcome')} className="flex items-center gap-1 text-xs font-semibold text-neutral-500"><ChevronLeft className="h-4 w-4" /> Voltar</button>
            <h3 className="mt-3 text-lg font-bold">Cadastrar como</h3>
            <p className="mt-1 text-sm text-neutral-500">Escolha o tipo de conta.</p>
            <button onClick={() => { setRegRole('admin'); setForm({ ...emptyForm, docType: 'CNPJ' }); setScreen('register'); }} className="mt-4 flex w-full items-start gap-3 rounded-2xl border-2 border-neutral-100 p-4 text-left transition hover:border-blue-600 hover:bg-blue-50/50">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white"><Store className="h-5 w-5" /></span>
              <span><b className="block text-sm">Administrador</b><span className="text-xs text-neutral-500">Dono da loja. Cadastra produtos, vende no balcão, controla o caixa e gera o código dos clientes.</span></span>
            </button>
            <button onClick={() => { setRegRole('cliente'); setForm({ ...emptyForm, docType: 'CPF' }); setScreen('register'); }} className="mt-3 flex w-full items-start gap-3 rounded-2xl border-2 border-neutral-100 p-4 text-left transition hover:border-blue-600 hover:bg-blue-50/50">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-neutral-900"><UserIcon className="h-5 w-5" /></span>
              <span><b className="block text-sm">Usuário / Cliente</b><span className="text-xs text-neutral-500">Compra pelo app com delivery. Precisa do código gerado pelo Administrador.</span></span>
            </button>
          </div>
        )}

        {screen === 'register' && (
          <div className="rounded-3xl bg-white p-5 text-neutral-900 shadow-2xl">
            <button onClick={() => setScreen('role')} className="flex items-center gap-1 text-xs font-semibold text-neutral-500"><ChevronLeft className="h-4 w-4" /> Voltar</button>
            <h3 className="mt-3 flex items-center gap-2 text-lg font-bold">
              {regRole === 'admin' ? <><ShieldCheck className="h-5 w-5 text-blue-700" /> Cadastro do Administrador</> : <><UserIcon className="h-5 w-5 text-amber-500" /> Cadastro do Cliente</>}
            </h3>
            <div className="mt-4 space-y-3">
              <div><label className={labelCls}>Nome completo *</label><input value={form.name} onChange={(e) => set('name', e.target.value)} maxLength={80} className={inputCls} /></div>
              {regRole === 'admin' && (
                <div><label className={labelCls}>Nome da loja *</label><input value={form.storeName} onChange={(e) => set('storeName', e.target.value)} maxLength={60} className={inputCls} placeholder="Ex: Conveniência do Nando" /></div>
              )}
              <div className="grid grid-cols-[110px_1fr] gap-2">
                <div>
                  <label className={labelCls}>Documento</label>
                  <select value={form.docType} onChange={(e) => { setForm((f) => ({ ...f, docType: e.target.value as 'CPF' | 'CNPJ', doc: '' })); }} className={inputCls}>
                    <option value="CPF">CPF</option>
                    {regRole === 'admin' && <option value="CNPJ">CNPJ</option>}
                  </select>
                </div>
                <div><label className={labelCls}>{form.docType} *</label><input value={form.doc} onChange={(e) => set('doc', e.target.value)} inputMode="numeric" maxLength={form.docType === 'CPF' ? 14 : 18} className={inputCls} placeholder={form.docType === 'CPF' ? '000.000.000-00' : '00.000.000/0001-00'} /></div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div><label className={labelCls}>E-mail *</label><input value={form.email} onChange={(e) => set('email', e.target.value)} maxLength={80} className={inputCls} /></div>
                <div><label className={labelCls}>Telefone / WhatsApp</label><input value={form.phone} onChange={(e) => set('phone', e.target.value)} inputMode="numeric" maxLength={15} className={inputCls} placeholder="(00) 00000-0000" /></div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div><label className={labelCls}>Senha *</label><input type="password" value={form.password} onChange={(e) => set('password', e.target.value)} maxLength={30} className={inputCls} /></div>
                <div><label className={labelCls}>Confirmar senha *</label><input type="password" value={form.confirm} onChange={(e) => set('confirm', e.target.value)} maxLength={30} className={inputCls} /></div>
              </div>
              <div><label className={labelCls}>Data de nascimento</label><input type="date" value={form.birthDate} onChange={(e) => set('birthDate', e.target.value)} className={inputCls} /></div>
              <p className="pt-1 text-xs font-bold uppercase tracking-wide text-neutral-400">Endereço completo</p>
              <div className="grid grid-cols-[110px_1fr] gap-2">
                <div><label className={labelCls}>CEP</label><input value={form.cep} onChange={(e) => set('cep', e.target.value)} inputMode="numeric" maxLength={9} className={inputCls} placeholder="00000-000" /></div>
                <div><label className={labelCls}>Rua / Avenida</label><input value={form.street} onChange={(e) => set('street', e.target.value)} maxLength={80} className={inputCls} /></div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div><label className={labelCls}>Número</label><input value={form.number} onChange={(e) => set('number', e.target.value)} className={inputCls} /></div>
                <div><label className={labelCls}>Complemento</label><input value={form.complement} onChange={(e) => set('complement', e.target.value)} maxLength={30} className={inputCls} placeholder="Apto, casa" /></div>
                <div><label className={labelCls}>Bairro</label><input value={form.neighborhood} onChange={(e) => set('neighborhood', e.target.value)} maxLength={40} className={inputCls} /></div>
              </div>
              <div className="grid grid-cols-[1fr_80px] gap-2">
                <div><label className={labelCls}>Cidade</label><input value={form.city} onChange={(e) => set('city', e.target.value)} maxLength={40} className={inputCls} /></div>
                <div><label className={labelCls}>UF</label><input value={form.state} onChange={(e) => set('state', e.target.value)} className={inputCls} maxLength={2} placeholder="SP" /></div>
              </div>
              {regRole === 'cliente' && (
                <div>
                  <label className={labelCls}>Código do Administrador *</label>
                  <input value={form.inviteCode} onChange={(e) => set('inviteCode', e.target.value.toUpperCase())} className={inputCls} placeholder="Ex: A7K9P2" />
                  <p className="mt-1 text-[11px] text-neutral-400">Peça o código ao dono da loja. Cada código só pode ser usado uma vez.</p>
                </div>
              )}
              <div className="rounded-2xl bg-neutral-50 p-3">
                <p className="text-xs font-bold">Biometria e reconhecimento facial</p>
                <p className="mt-0.5 text-[11px] text-neutral-500">Usa o sensor do aparelho. Opcional — você pode ativar depois.</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button onClick={() => (fingerprint ? setFingerprint(false) : enrollBio('digital'))} className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold ${fingerprint ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-neutral-200 bg-white text-neutral-600'}`}>
                    {fingerprint ? <Check className="h-4 w-4" /> : <Fingerprint className="h-4 w-4" />} Digital {fingerprint ? 'ativa' : ''}
                  </button>
                  <button onClick={() => (faceId ? setFaceId(false) : enrollBio('rosto'))} className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold ${faceId ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-neutral-200 bg-white text-neutral-600'}`}>
                    {faceId ? <Check className="h-4 w-4" /> : <ScanFace className="h-4 w-4" />} Rosto {faceId ? 'ativo' : ''}
                  </button>
                </div>
              </div>
              <button onClick={doRegister} className="w-full rounded-2xl bg-blue-700 py-3.5 text-sm font-bold text-white shadow hover:bg-blue-800 active:scale-[0.98]">Criar minha conta</button>
            </div>
          </div>
        )}
      </div>

      {/* Scanner biométrico */}
      {scanning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xs rounded-3xl bg-white p-6 text-center text-neutral-900 shadow-2xl">
            <div className="mx-auto flex h-20 w-20 animate-pulse items-center justify-center rounded-full bg-blue-100">
              {scanning.includes('digital') ? <Fingerprint className="h-10 w-10 text-blue-700" /> : <ScanFace className="h-10 w-10 text-blue-700" />}
            </div>
            <h3 className="mt-4 font-bold">{scanning.includes('digital') ? 'Digital' : 'Reconhecimento facial'}</h3>
            <p className="mt-1 text-sm text-neutral-500">{scanMsg}</p>
            <p className="mt-3 text-xs text-neutral-400">Usando o sensor do aparelho...</p>
          </div>
        </div>
      )}
    </div>
  );
}

export function InviteCodeButton({ onGenerate }: { onGenerate: (c: InviteCode) => void }) {
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);
  const make = () => {
    const c = genCode();
    setCode(c);
    onGenerate({ code: c, createdBy: 'admin', createdAt: new Date().toISOString() });
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button onClick={make} className="rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-neutral-900 shadow hover:bg-amber-300">Gerar código para cliente</button>
      {code && (
        <span className="flex items-center gap-2 rounded-xl bg-neutral-900 px-3 py-2.5 text-sm font-black tracking-[0.2em] text-amber-400">
          {code}
          <button onClick={() => { navigator.clipboard?.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); }} aria-label="Copiar código">{copied ? <Check className="h-4 w-4 text-blue-400" /> : <Copy className="h-4 w-4" />}</button>
        </span>
      )}
    </div>
  );
}
