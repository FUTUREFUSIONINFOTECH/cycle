import { useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Compass,
  Eye,
  Heart,
  Home,
  LogOut,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Star,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useCycleHub } from '../../context/CycleHubContext';
import { STUDIO_IMAGES } from '../../data/assets';
import { getTranslations } from '../../data/i18n';
import { SERVICE_CATALOG } from '../../data/seedData';
import { THEMES } from '../../data/themes';
import { CycleCategory, Product, ServiceMode } from '../../types/cyclehub';
import { AppBrandLogo } from '../shared/AppBrandLogo';
import { AvatarBadge } from '../shared/AvatarBadge';
import { FutureFusionBadge } from '../shared/FutureFusionBrand';
import { OrderDetailView } from '../shared/OrderDetailView';
import { SafeImage } from '../shared/SafeImage';
import { compressImageFile, formatINR, getFinalPrice } from '../shared/format';

type MobileTab = 'home' | 'explore' | 'service' | 'bag' | 'account';

export function CustomerMobileApp() {
  const {
    products,
    brands,
    branches,
    cart,
    wishlist,
    orders,
    reviews,
    services,
    theme,
    setTheme,
    language,
    setLanguage,
    customerProfile,
    signInCustomer,
    signUpCustomer,
    signOutCustomer,
    updateCustomerProfile,
    addToCart,
    updateCartQty,
    toggleWishlist,
    placeOrder,
    addServiceBooking,
  } = useCycleHub();
  const t = getTranslations(language);

  const [tab, setTab] = useState<MobileTab>('home');
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<CycleCategory | 'All'>('All');
  const [activeBrand, setActiveBrand] = useState<string>('All');
  const [selected, setSelected] = useState<Product | null>(null);
  const [orderDoneId, setOrderDoneId] = useState<string | null>(null);

  // Mobile Auth & Profile state
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState(customerProfile.email);
  const [authPhone, setAuthPhone] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [editingProfile, setEditingProfile] = useState(false);
  const [profName, setProfName] = useState(customerProfile.name);
  const [profEmail, setProfEmail] = useState(customerProfile.email);
  const [profPhone, setProfPhone] = useState(customerProfile.phone);
  const [profAddress, setProfAddress] = useState(customerProfile.address);

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const selectedOrder = orders.find((o) => o.id === selectedOrderId) ?? null;

  // Service booking state
  const [bikeModel, setBikeModel] = useState('');
  const [svcBranchId, setSvcBranchId] = useState(customerProfile.preferredBranchId || branches[0]?.id || 'br-1');
  const [svcMode, setSvcMode] = useState<ServiceMode>('Home Service');
  const [svcBooked, setSvcBooked] = useState<string | null>(null);

  const approved = useMemo(() => products.filter((p) => p.verificationStatus === 'Approved'), [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return approved.filter((p) => {
      if (activeCategory !== 'All' && p.category !== activeCategory) return false;
      if (activeBrand !== 'All' && p.brand !== activeBrand) return false;
      if (!q) return true;
      return p.title.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
    });
  }, [approved, activeCategory, activeBrand, search]);

  const cartItems = cart
    .map((ci) => {
      const product = products.find((p) => p.id === ci.productId);
      return product ? { ...ci, product } : null;
    })
    .filter((x): x is { productId: string; qty: number; product: Product } => x !== null);

  const bagCount = cartItems.reduce((s, i) => s + i.qty, 0);
  const bagSubtotal = cartItems.reduce((s, i) => s + getFinalPrice(i.product.price, i.product.discountPercent) * i.qty, 0);
  const bagTax = Math.round(bagSubtotal * 0.12);
  const bagTotal = bagSubtotal + bagTax;

  return (
    <div className="h-full w-full flex flex-col bg-[var(--ch-canvas)] text-[var(--ch-text)] relative overflow-hidden">
      {/* Compact Native-Feel App Bar */}
      <div className="h-14 px-4 bg-[var(--ch-surface)] border-b border-[var(--ch-border)] flex items-center justify-between shrink-0">
        <AppBrandLogo variant="compact" />
        <button
          type="button"
          onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')}
          className="px-2.5 py-1 rounded-lg bg-[var(--ch-surface-2)] text-[11px] font-semibold cursor-pointer"
        >
          {language === 'en' ? 'தமிழ்' : 'EN'}
        </button>
      </div>

      {/* Scrollable Feed */}
      <div className="flex-1 overflow-y-auto no-scrollbar pb-20">
        {tab === 'home' && (
          <div className="p-4 space-y-5">
            {/* Hero Banner */}
            <div className="relative rounded-2xl overflow-hidden h-44 border border-[var(--ch-border)]">
              <SafeImage src={STUDIO_IMAGES.heroRoad} alt="Road bicycle" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-4 flex flex-col justify-end text-white">
                <p className="text-[10px] text-white/80">1 Store · {branches.length} Branches</p>
                <h2 className="font-display text-lg font-bold leading-tight">Baby cradle to carbon road.</h2>
                <button
                  type="button"
                  onClick={() => { setActiveCategory('All'); setActiveBrand('All'); setTab('explore'); }}
                  className="mt-2 self-start px-3.5 py-1.5 rounded-lg bg-white text-slate-900 text-xs font-bold cursor-pointer"
                >
                  Shop {approved.length} items
                </button>
              </div>
            </div>

            {/* Shop by Brand Circles */}
            <div>
              <p className="font-display text-xs font-bold mb-2.5">Shop by brand</p>
              <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
                {brands.filter((b) => b.active).map((brd) => (
                  <button
                    key={brd.id}
                    type="button"
                    onClick={() => { setActiveBrand(brd.name); setActiveCategory('All'); setTab('explore'); }}
                    className="flex flex-col items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <span className="w-12 h-12 rounded-2xl text-white font-display font-bold text-xs flex items-center justify-center shadow-sm" style={{ backgroundColor: brd.accentColor }}>
                      {brd.name.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="text-[10px] font-medium text-[var(--ch-text)] w-14 truncate text-center">{brd.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Categories Quick Row */}
            <div>
              <p className="font-display text-xs font-bold mb-2">Categories</p>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {(['Baby & Toddler', 'Kids Cycles', 'Mountain Bikes', 'Road Bikes', 'City & Commuter', 'Accessories', 'Spare Parts'] as CycleCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => { setActiveCategory(cat); setActiveBrand('All'); setTab('explore'); }}
                    className="px-3.5 py-2 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Popular Picks */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="font-display text-sm font-bold">Popular right now</h3>
                <button type="button" onClick={() => setTab('explore')} className="text-xs font-semibold text-[var(--ch-accent)] cursor-pointer">See all</button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {approved.filter((p) => p.featured || p.group === 'accessory').slice(0, 8).map((p) => (
                  <div
                    key={p.id}
                    onClick={() => setSelected(p)}
                    className="rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] overflow-hidden flex flex-col cursor-pointer active:scale-[0.98] transition-transform"
                  >
                    <div className="aspect-[4/3] bg-[var(--ch-surface-2)] relative">
                      <SafeImage src={p.images[0]} alt={p.title} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); toggleWishlist(p.id); }}
                        className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-white/90 flex items-center justify-center cursor-pointer"
                      >
                        <Heart className={`w-3.5 h-3.5 ${wishlist.includes(p.id) ? 'text-rose-500 fill-rose-500' : 'text-slate-600'}`} />
                      </button>
                    </div>
                    <div className="p-2.5 flex-1 flex flex-col">
                      <p className="text-[10px] text-[var(--ch-text-muted)] truncate">{p.brand}</p>
                      <p className="text-xs font-semibold line-clamp-1 mt-0.5">{p.title}</p>
                      <div className="mt-auto pt-2 flex items-center justify-between">
                        <span className="font-mono-num text-xs font-bold">{formatINR(getFinalPrice(p.price, p.discountPercent))}</span>
                        <span className="text-[10px] text-[var(--ch-text-muted)] inline-flex items-center gap-0.5">
                          <Star className="w-2.5 h-2.5 text-amber-500 fill-amber-500" />{p.rating}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'explore' && (
          <div className="p-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--ch-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search cycles, cradle, accessories..."
                className="w-full h-11 pl-9 pr-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] text-xs"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {(['All', 'Baby & Toddler', 'Kids Cycles', 'Mountain Bikes', 'Road Bikes', 'City & Commuter', 'Accessories', 'Spare Parts'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    activeCategory === cat ? 'bg-[var(--ch-accent)] text-[var(--ch-accent-fg)]' : 'bg-[var(--ch-surface)] border border-[var(--ch-border)] text-[var(--ch-text-muted)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {activeBrand !== 'All' && (
              <div className="flex items-center justify-between text-[11px] px-3 py-1.5 rounded-lg bg-[var(--ch-accent-soft)] text-[var(--ch-accent)] font-semibold">
                <span>Brand: {activeBrand}</span>
                <button type="button" onClick={() => setActiveBrand('All')} className="cursor-pointer">Clear</button>
              </div>
            )}

            <p className="text-[11px] text-[var(--ch-text-muted)]">{filtered.length} products found</p>

            <div className="space-y-2.5">
              {filtered.map((p) => (
                <div key={p.id} onClick={() => setSelected(p)} className="flex gap-3 p-2.5 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] cursor-pointer">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-[var(--ch-surface-2)] shrink-0">
                    <SafeImage src={p.images[0]} alt={p.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col">
                    <p className="text-[10px] text-[var(--ch-text-muted)]">{p.brand} · {p.category}</p>
                    <p className="text-xs font-bold line-clamp-1 mt-0.5">{p.title}</p>
                    <div className="mt-auto flex items-center justify-between">
                      <span className="font-mono-num text-xs font-bold">{formatINR(getFinalPrice(p.price, p.discountPercent))}</span>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); addToCart(p.id); }}
                        className="h-8 px-3 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] text-[11px] font-semibold cursor-pointer"
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'service' && (
          <div className="p-4 space-y-4">
            <div className="rounded-2xl overflow-hidden h-36 border border-[var(--ch-border)]">
              <SafeImage src={STUDIO_IMAGES.serviceWorkshop} alt="Service workshop" className="w-full h-full object-cover" />
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const created = addServiceBooking({
                  customerName: customerProfile.name || 'Rider',
                  customerPhone: customerProfile.phone || '+91 98401 77210',
                  bicycleName: bikeModel || 'Standard Bicycle',
                  serviceType: SERVICE_CATALOG[0].title,
                  mode: svcMode,
                  address: customerProfile.address || 'Chennai',
                  preferredSlot: 'Tomorrow · 10:00 AM',
                  branchId: svcBranchId,
                  estimateAmount: SERVICE_CATALOG[0].price,
                });
                setSvcBooked(created.id);
                setBikeModel('');
              }}
              className="p-4 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-3"
            >
              <h3 className="font-display text-sm font-bold">Book workshop service</h3>
              {svcBooked && <p className="text-xs font-semibold text-[var(--ch-accent)] bg-[var(--ch-accent-soft)] px-3 py-2 rounded-lg">Booked {svcBooked}</p>}
              <input value={bikeModel} onChange={(e) => setBikeModel(e.target.value)} placeholder="Bicycle model *" required className="w-full h-11 px-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)] text-xs" />
              <select value={svcBranchId} onChange={(e) => setSvcBranchId(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)] text-xs">
                {branches.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.city})</option>)}
              </select>
              <div className="grid grid-cols-3 gap-1.5">
                {(['Shop Visit', 'Home Service', 'Pickup & Drop'] as ServiceMode[]).map((m) => (
                  <button key={m} type="button" onClick={() => setSvcMode(m)} className={`h-10 rounded-xl text-[10px] font-semibold border cursor-pointer ${svcMode === m ? 'bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] border-[var(--ch-accent)]' : 'border-[var(--ch-border)]'}`}>
                    {m}
                  </button>
                ))}
              </div>
              <button type="submit" className="w-full h-11 rounded-xl bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] text-xs font-bold cursor-pointer">
                Book · {formatINR(SERVICE_CATALOG[0].price)}
              </button>
            </form>
            <div className="p-4 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-2">
              <p className="text-xs font-bold">Recent service orders</p>
              {services.slice(0, 3).map((s) => (
                <div key={s.id} className="text-xs py-1.5 border-b border-[var(--ch-border)] last:border-0 flex justify-between">
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{s.bicycleName}</p>
                    <p className="text-[10px] text-[var(--ch-text-muted)]">{s.branchName} · {s.status}</p>
                  </div>
                  <span className="font-mono-num font-bold">{formatINR(s.estimateAmount)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'bag' && (
          <div className="p-4 space-y-3">
            <h2 className="font-display text-base font-bold">Bag ({bagCount})</h2>
            {orderDoneId ? (
              <div className="p-6 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-[var(--ch-accent-soft)] text-[var(--ch-accent)] mx-auto flex items-center justify-center"><Check className="w-5 h-5" /></div>
                <p className="font-display font-bold">Order {orderDoneId} placed</p>
                <button
                  type="button"
                  onClick={() => {
                    const id = orderDoneId;
                    setOrderDoneId(null);
                    setTab('account');
                    if (id) setSelectedOrderId(id);
                  }}
                  className="mt-2 px-4 py-2 rounded-xl bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] text-xs font-semibold cursor-pointer"
                >
                  View Order
                </button>
              </div>
            ) : cartItems.length === 0 ? (
              <div className="p-10 text-center rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] text-xs text-[var(--ch-text-muted)]">Your bag is empty</div>
            ) : (
              <>
                {cartItems.map(({ product, qty }) => (
                  <div key={product.id} className="p-3 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] flex items-center gap-3">
                    <div className="w-14 h-12 rounded-xl overflow-hidden shrink-0"><SafeImage src={product.images[0]} alt={product.title} className="w-full h-full object-cover" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold truncate">{product.title}</p>
                      <p className="font-mono-num text-[11px] text-[var(--ch-text-muted)]">{formatINR(getFinalPrice(product.price, product.discountPercent))}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => updateCartQty(product.id, qty - 1)} className="w-7 h-7 rounded-lg border border-[var(--ch-border)] flex items-center justify-center cursor-pointer"><Minus className="w-3 h-3" /></button>
                      <span className="font-mono-num text-xs w-4 text-center">{qty}</span>
                      <button type="button" onClick={() => updateCartQty(product.id, qty + 1)} className="w-7 h-7 rounded-lg border border-[var(--ch-border)] flex items-center justify-center cursor-pointer"><Plus className="w-3 h-3" /></button>
                    </div>
                  </div>
                ))}
                <div className="p-4 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-2 text-xs">
                  <div className="flex justify-between font-bold text-sm"><span>Total (incl. GST)</span><span className="font-mono-num">{formatINR(bagTotal)}</span></div>
                  <button
                    type="button"
                    onClick={() => {
                      const created = placeOrder({
                        customerName: customerProfile.name || 'Rider',
                        customerPhone: customerProfile.phone || '+91 98401 77210',
                        address: customerProfile.address || 'Chennai',
                        branchId: customerProfile.preferredBranchId || branches[0].id,
                        branchName: branches.find((b) => b.id === customerProfile.preferredBranchId)?.name ?? branches[0].name,
                        channel: 'Mobile App',
                        fulfillment: 'Home Delivery',
                        paymentMethod: 'UPI',
                        paymentStatus: 'Paid',
                        subtotal: bagSubtotal,
                        discount: 0,
                        tax: bagTax,
                        shipping: 0,
                        total: bagTotal,
                        status: 'Order Created',
                        items: cartItems.map((ci) => ({
                          productId: ci.product.id,
                          title: ci.product.title,
                          brand: ci.product.brand,
                          sku: ci.product.sku,
                          image: ci.product.images[0] ?? '',
                          qty: ci.qty,
                          price: getFinalPrice(ci.product.price, ci.product.discountPercent),
                          costPrice: ci.product.costPrice,
                        })),
                      });
                      setOrderDoneId(created.id);
                    }}
                    className="w-full h-11 rounded-xl bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] text-xs font-bold cursor-pointer"
                  >
                    Checkout via UPI · {formatINR(bagTotal)}
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {tab === 'account' && (
          <div className="p-4 space-y-3.5">
            {!customerProfile.signedIn ? (
              <div className="p-4 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-3">
                <div className="text-center">
                  <p className="font-display text-base font-bold">
                    {authMode === 'signin' ? 'Rider Sign In' : 'Create Account'}
                  </p>
                  <p className="text-[11px] text-[var(--ch-text-muted)]">Access orders, service history & saved items</p>
                </div>
                <div className="grid grid-cols-2 p-1 rounded-xl bg-[var(--ch-surface-2)] text-[11px] font-semibold">
                  <button type="button" onClick={() => { setAuthMode('signin'); setAuthError(null); }} className={`py-1.5 rounded-lg cursor-pointer ${authMode === 'signin' ? 'bg-[var(--ch-surface)] shadow-xs' : 'text-[var(--ch-text-muted)]'}`}>Sign In</button>
                  <button type="button" onClick={() => { setAuthMode('signup'); setAuthError(null); }} className={`py-1.5 rounded-lg cursor-pointer ${authMode === 'signup' ? 'bg-[var(--ch-surface)] shadow-xs' : 'text-[var(--ch-text-muted)]'}`}>Sign Up</button>
                </div>
                {authError && <p className="text-[11px] text-rose-600 bg-rose-500/10 p-2 rounded-lg">{authError}</p>}
                {authMode === 'signin' ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const res = signInCustomer(authEmail, authPassword);
                      if (!res.ok) setAuthError(res.error ?? 'Failed');
                      else { setAuthError(null); setAuthPassword(''); }
                    }}
                    className="space-y-2.5 text-xs"
                  >
                    <input value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} type="email" placeholder="Email" required className="w-full h-10 px-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                    <input value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} type="password" placeholder="Password" required className="w-full h-10 px-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                    <button type="submit" className="w-full h-10 rounded-xl bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] font-bold cursor-pointer">Sign In</button>
                    <button type="button" onClick={() => signInCustomer(customerProfile.email, customerProfile.password)} className="w-full h-9 rounded-xl border border-[var(--ch-border)] text-[11px] font-semibold cursor-pointer">Demo Sign In</button>
                  </form>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!authName.trim() || !authEmail.trim() || !authPassword.trim()) return;
                      signUpCustomer({ name: authName, email: authEmail, phone: authPhone || '+91 98400 00000', password: authPassword });
                      setProfName(authName.trim());
                      setProfEmail(authEmail.trim());
                      setProfPhone(authPhone.trim() || '+91 98400 00000');
                    }}
                    className="space-y-2.5 text-xs"
                  >
                    <input value={authName} onChange={(e) => setAuthName(e.target.value)} placeholder="Full Name *" required className="w-full h-10 px-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                    <input value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} type="email" placeholder="Email *" required className="w-full h-10 px-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                    <input value={authPhone} onChange={(e) => setAuthPhone(e.target.value)} placeholder="Phone" className="w-full h-10 px-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" />
                    <input value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} type="password" placeholder="Password *" required className="w-full h-10 px-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                    <button type="submit" className="w-full h-10 rounded-xl bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] font-bold cursor-pointer">Create Account</button>
                  </form>
                )}
              </div>
            ) : (
              <>
                <div className="p-4 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] flex items-center gap-3">
                  <div className="relative shrink-0">
                    <AvatarBadge name={customerProfile.name} photoUrl={customerProfile.photoUrl} size="lg" />
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] border-2 border-[var(--ch-surface)] flex items-center justify-center cursor-pointer"
                    >
                      <Camera className="w-3 h-3" />
                    </button>
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const dataUrl = await compressImageFile(file, 320);
                        updateCustomerProfile({ photoUrl: dataUrl });
                      }}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-sm font-bold truncate">{customerProfile.name}</p>
                    <p className="text-[10px] text-[var(--ch-text-muted)] truncate">{customerProfile.email}</p>
                    <p className="text-[10px] text-[var(--ch-accent)] font-semibold mt-0.5">{orders.length} orders · {wishlist.length} saved</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfName(customerProfile.name);
                      setProfEmail(customerProfile.email);
                      setProfPhone(customerProfile.phone);
                      setProfAddress(customerProfile.address);
                      setEditingProfile((v) => !v);
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-[var(--ch-border)] text-[10px] font-semibold cursor-pointer"
                  >
                    {editingProfile ? 'Done' : 'Edit'}
                  </button>
                </div>

                {editingProfile && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      updateCustomerProfile({
                        name: profName.trim() || customerProfile.name,
                        email: profEmail.trim() || customerProfile.email,
                        phone: profPhone.trim(),
                        address: profAddress.trim(),
                      });
                      setEditingProfile(false);
                    }}
                    className="p-4 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-2.5 text-xs"
                  >
                    <p className="font-bold">Edit Profile</p>
                    <input value={profName} onChange={(e) => setProfName(e.target.value)} placeholder="Name" className="w-full h-9 px-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                    <input value={profEmail} onChange={(e) => setProfEmail(e.target.value)} placeholder="Email" className="w-full h-9 px-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                    <input value={profPhone} onChange={(e) => setProfPhone(e.target.value)} placeholder="Phone" className="w-full h-9 px-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" />
                    <input value={profAddress} onChange={(e) => setProfAddress(e.target.value)} placeholder="Address" className="w-full h-9 px-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                    <button type="submit" className="w-full h-9 rounded-xl bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] font-bold inline-flex items-center justify-center gap-1 cursor-pointer">
                      <Check className="w-3.5 h-3.5" /> Save Changes
                    </button>
                  </form>
                )}

                <div className="p-4 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-2 text-xs">
                  <p className="font-bold">Settings & Notifications</p>
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-[11px]">Order & service alerts</span>
                    <input type="checkbox" checked={customerProfile.notifyOrders} onChange={(e) => updateCustomerProfile({ notifyOrders: e.target.checked })} />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-[11px]">Offers & coupon alerts</span>
                    <input type="checkbox" checked={customerProfile.notifyOffers} onChange={(e) => updateCustomerProfile({ notifyOffers: e.target.checked })} />
                  </label>
                </div>

                <div className="p-4 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)]">
                  <p className="text-xs font-bold mb-2.5">App color themes</p>
                  <div className="grid grid-cols-4 gap-2">
                    {THEMES.map((th) => (
                      <button key={th.id} type="button" onClick={() => setTheme(th.id)} className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border cursor-pointer ${theme === th.id ? 'border-[var(--ch-accent)] bg-[var(--ch-accent-soft)]' : 'border-transparent'}`}>
                        <span className="w-6 h-6 rounded-full border border-black/15" style={{ backgroundColor: th.accent }} />
                        <span className="text-[9px] truncate max-w-full">{th.name.split(' ')[1]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold">{language === 'ta' ? 'என் ஆர்டர்கள்' : 'My Orders'}</p>
                    <span className="text-[10px] text-[var(--ch-text-muted)]">{orders.length} total</span>
                  </div>
                  <div className="divide-y divide-[var(--ch-border)]">
                    {orders.map((o) => {
                      const ordRev = reviews.find((r) => r.orderId === o.id);
                      return (
                        <div key={o.id} className="text-xs py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="font-mono-num font-bold">{o.id}</p>
                              {ordRev && (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-400 text-[9px] font-mono-num font-bold">
                                  <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                                  {ordRev.rating}.0
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-[var(--ch-text-muted)] truncate">
                              {o.status} · {formatINR(o.total)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedOrderId(o.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-[var(--ch-accent-soft)] text-[var(--ch-accent)] text-[10px] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" /> View Order
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={signOutCustomer}
                  className="w-full h-10 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              </>
            )}

            <div className="p-3 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)]">
              <FutureFusionBadge variant="compact" />
            </div>
          </div>
        )}

        {/* Mobile App Branding Footer on Non-Account Tabs */}
        {tab !== 'account' && (
          <div className="px-4 pb-4">
            <div className="p-3 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)]">
              <FutureFusionBadge variant="compact" />
            </div>
          </div>
        )}
      </div>

      {/* Product Detail Bottom Sheet with Write Review */}
      {selected && (
        <div className="absolute inset-0 z-30 bg-black/55 flex items-end" onClick={() => setSelected(null)}>
          <div className="w-full max-h-[85%] overflow-y-auto no-scrollbar rounded-t-3xl bg-[var(--ch-surface)] p-4 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="w-10 h-1 bg-[var(--ch-border)] rounded-full mx-auto" />
            <div className="flex justify-between items-start gap-2">
              <div>
                <p className="text-[10px] text-[var(--ch-accent)] font-semibold">{selected.brand} · {selected.category}</p>
                <h3 className="font-display text-base font-bold">{selected.title}</h3>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="p-1.5 rounded-full bg-[var(--ch-surface-2)] cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[var(--ch-surface-2)]">
              <SafeImage src={selected.images[0]} alt={selected.title} className="w-full h-full object-cover" />
            </div>
            <p className="text-[11px] text-[var(--ch-text-muted)] leading-relaxed">{selected.description}</p>

            <div className="space-y-2 pt-2 border-t border-[var(--ch-border)]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-num text-lg font-bold">{formatINR(getFinalPrice(selected.price, selected.discountPercent))}</span>
                <button
                  type="button"
                  onClick={() => {
                    addToCart(selected.id);
                    setSelected(null);
                    setTab('bag');
                  }}
                  className="h-10 px-5 rounded-xl bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] text-xs font-bold cursor-pointer"
                >
                  Add to Bag
                </button>
              </div>
              <p className="text-[10px] text-[var(--ch-text-muted)] text-center">
                {language === 'ta'
                  ? 'டெலிவரி ஆன ஆர்டரின் View Order பக்கத்தில் ரேட்டிங் கொடுக்கலாம்.'
                  : 'Star rating unlocks inside View Order after delivery.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Mobile View Order Bottom Sheet */}
      {selectedOrder && (
        <OrderDetailView
          order={selectedOrder}
          mode="sheet"
          onClose={() => setSelectedOrderId(null)}
        />
      )}

      {/* Fixed 5-Tab Bottom Bar */}
      <nav className="absolute bottom-0 inset-x-0 h-16 bg-[var(--ch-surface)]/95 backdrop-blur border-t border-[var(--ch-border)] grid grid-cols-5 z-20">
        {(
          [
            ['home', t.mobile.home, Home],
            ['explore', t.mobile.explore, Compass],
            ['service', t.mobile.service, Wrench],
            ['bag', t.mobile.bag, ShoppingBag],
            ['account', t.mobile.account, User],
          ] as [MobileTab, string, typeof Home][]
        ).map(([key, label, Icon]) => {
          const active = tab === key;
          return (
            <button key={key} type="button" onClick={() => setTab(key)} className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium cursor-pointer ${active ? 'text-[var(--ch-accent)]' : 'text-[var(--ch-text-muted)]'}`}>
              <div className="relative">
                <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.8} />
                {key === 'bag' && bagCount > 0 && (
                  <span className="absolute -top-1 -right-2 min-w-[15px] h-[15px] rounded-full bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] text-[9px] font-mono-num font-bold flex items-center justify-center">{bagCount}</span>
                )}
              </div>
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
