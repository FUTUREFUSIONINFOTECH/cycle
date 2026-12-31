import { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  Check,
  Eye,
  GitCompareArrows,
  Heart,
  LogIn,
  LogOut,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Star,
  Trash2,
  UserCircle,
  Wrench,
  X,
} from 'lucide-react';
import { useCycleHub } from '../../context/CycleHubContext';
import { STUDIO_IMAGES } from '../../data/assets';
import { getTranslations } from '../../data/i18n';
import { RELEASE_1_CATEGORIES, SERVICE_CATALOG } from '../../data/seedData';
import { AppBrandLogo } from '../shared/AppBrandLogo';
import { THEMES } from '../../data/themes';
import { CycleCategory, Order, Product, ServiceMode } from '../../types/cyclehub';
import { AvatarBadge } from '../shared/AvatarBadge';
import { FutureFusionBadge } from '../shared/FutureFusionBrand';
import { OrderDetailView } from '../shared/OrderDetailView';
import { SafeImage } from '../shared/SafeImage';
import { compressImageFile, formatINR, getFinalPrice } from '../shared/format';

type SiteTab = 'home' | 'shop' | 'brands' | 'used' | 'accessories' | 'service' | 'orders' | 'profile';

const HERO_CATEGORIES: { cat: CycleCategory; label: string; img: string }[] = [
  { cat: 'Baby & Toddler', label: 'Baby & Cradle', img: STUDIO_IMAGES.babyCradleTricycle },
  { cat: 'Kids Cycles', label: 'Kids Cycles', img: STUDIO_IMAGES.kidsCycle },
  { cat: 'Mountain Bikes', label: 'Mountain (MTB)', img: STUDIO_IMAGES.mountainTrail },
  { cat: 'Road Bikes', label: 'Road & Racing', img: STUDIO_IMAGES.heroRoad },
  { cat: 'City & Commuter', label: 'City & Hybrid', img: STUDIO_IMAGES.cityCommuter },
  { cat: 'Accessories', label: 'Accessories', img: STUDIO_IMAGES.accessoriesKit },
  { cat: 'Spare Parts', label: 'Spare Parts', img: STUDIO_IMAGES.serviceWorkshop },
];

export function CustomerWebsite() {
  const {
    products,
    brands,
    branches,
    cart,
    wishlist,
    compareIds,
    coupons,
    orders,
    services,
    reviews,
    language,
    setLanguage,
    theme,
    setTheme,
    customerProfile,
    signInCustomer,
    signUpCustomer,
    signOutCustomer,
    updateCustomerProfile,
    addToCart,
    updateCartQty,
    removeFromCart,
    toggleWishlist,
    toggleCompare,
    clearCompare,
    placeOrder,
    addServiceBooking,
    addComplaint,
  } = useCycleHub();

  const t = getTranslations(language);

  const [activeTab, setActiveTab] = useState<SiteTab>('home');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CycleCategory | 'All'>('All');
  const [brandFilter, setBrandFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [checkoutDoneOrder, setCheckoutDoneOrder] = useState<Order | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const selectedOrder = orders.find((o) => o.id === selectedOrderId) ?? null;

  // Auth & Profile state
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState(customerProfile.email);
  const [authPhone, setAuthPhone] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [profName, setProfName] = useState(customerProfile.name);
  const [profEmail, setProfEmail] = useState(customerProfile.email);
  const [profPhone, setProfPhone] = useState(customerProfile.phone);
  const [profAddress, setProfAddress] = useState(customerProfile.address);
  const [profBranchId, setProfBranchId] = useState(customerProfile.preferredBranchId || branches[0]?.id || 'br-1');

  // Checkout state
  const [selectedBranchId, setSelectedBranchId] = useState(customerProfile.preferredBranchId || branches[0]?.id || 'br-1');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(null);
  const [fulfillment, setFulfillment] = useState<'Home Delivery' | 'Store Pickup'>('Home Delivery');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Online Card' | 'Cash on Delivery' | 'EMI'>('UPI');
  const [custName, setCustName] = useState(customerProfile.name);
  const [custPhone, setCustPhone] = useState(customerProfile.phone);
  const [custAddress, setCustAddress] = useState(customerProfile.address);

  // Service booking state
  const [svcBike, setSvcBike] = useState('');
  const [svcType, setSvcType] = useState(SERVICE_CATALOG[0].title);
  const [svcMode, setSvcMode] = useState<ServiceMode>('Pickup & Drop');
  const [svcSlot, setSvcSlot] = useState('Tomorrow · 10:00 AM');
  const [svcBranchId, setSvcBranchId] = useState(customerProfile.preferredBranchId || branches[0]?.id || 'br-1');
  const [svcNote, setSvcNote] = useState('');
  const [svcConfirmedId, setSvcConfirmedId] = useState<string | null>(null);

  // Support ticket state
  const [ticketSubject, setTicketSubject] = useState('');

  const approvedProducts = useMemo(
    () => products.filter((p) => p.verificationStatus === 'Approved'),
    [products]
  );

  const publishedReviews = useMemo(
    () => reviews.filter((r) => r.status === 'Published'),
    [reviews]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = approvedProducts.filter((p) => {
      if (activeTab === 'used' && p.condition !== 'Used') return false;
      if (activeTab === 'accessories' && p.group === 'bicycle') return false;
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (brandFilter !== 'All' && p.brand !== brandFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
    if (sortBy === 'price-asc') list = [...list].sort((a, b) => getFinalPrice(a.price, a.discountPercent) - getFinalPrice(b.price, b.discountPercent));
    if (sortBy === 'price-desc') list = [...list].sort((a, b) => getFinalPrice(b.price, b.discountPercent) - getFinalPrice(a.price, a.discountPercent));
    if (sortBy === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [approvedProducts, activeTab, categoryFilter, brandFilter, search, sortBy]);

  const cartItems = useMemo(
    () =>
      cart
        .map((ci) => {
          const product = products.find((p) => p.id === ci.productId);
          return product ? { ...ci, product } : null;
        })
        .filter((x): x is { productId: string; qty: number; product: Product } => x !== null),
    [cart, products]
  );

  const cartCount = cartItems.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = cartItems.reduce((sum, i) => sum + getFinalPrice(i.product.price, i.product.discountPercent) * i.qty, 0);
  const appliedCoupon = coupons.find((c) => c.code === appliedCouponCode && c.active);
  const discount = appliedCoupon && subtotal >= appliedCoupon.minSpend
    ? Math.min(appliedCoupon.maxDiscount, appliedCoupon.discountType === 'percent' ? Math.round((subtotal * appliedCoupon.value) / 100) : appliedCoupon.value)
    : 0;
  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * 0.12);
  const shipping = fulfillment === 'Store Pickup' || subtotal >= 5000 || subtotal === 0 ? 0 : 299;
  const grandTotal = taxable + tax + shipping;

  const avgRating = publishedReviews.length
    ? (publishedReviews.reduce((s, r) => s + r.rating, 0) / publishedReviews.length).toFixed(1)
    : '4.8';

  const compareProducts = products.filter((p) => compareIds.includes(p.id));

  const goCategory = (cat: CycleCategory) => {
    setCategoryFilter(cat);
    setBrandFilter('All');
    setActiveTab('shop');
  };

  const goBrand = (brandName: string) => {
    setBrandFilter(brandName);
    setCategoryFilter('All');
    setActiveTab('shop');
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    const br = branches.find((b) => b.id === selectedBranchId) ?? branches[0];
    const order = placeOrder({
      customerName: custName.trim() || 'Rider',
      customerPhone: custPhone.trim() || '+91 98000 00000',
      address: fulfillment === 'Store Pickup' ? `Store Pickup · ${br.name}` : custAddress,
      branchId: br.id,
      branchName: br.name,
      channel: 'Website',
      fulfillment,
      paymentMethod,
      paymentStatus: paymentMethod === 'Cash on Delivery' ? 'Pending COD' : 'Paid',
      couponCode: discount > 0 ? appliedCoupon?.code : undefined,
      subtotal,
      discount,
      tax,
      shipping,
      total: grandTotal,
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
        serialNumber: ci.product.frameSerial,
      })),
    });
    setCheckoutDoneOrder(order);
    setAppliedCouponCode(null);
    setCouponInput('');
  };

  return (
    <div className="min-h-full bg-[var(--ch-canvas)] text-[var(--ch-text)] flex flex-col">
      {/* Crisp 3-Zone Header */}
      <header className="sticky top-0 z-30 h-16 sm:h-[72px] px-5 md:px-8 bg-[var(--ch-surface)]/95 backdrop-blur border-b border-[var(--ch-border)] flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => {
            setActiveTab('home');
            setCategoryFilter('All');
            setBrandFilter('All');
          }}
          className="cursor-pointer hover:opacity-90 transition-opacity shrink-0"
        >
          <AppBrandLogo variant="header" />
        </button>

        <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-[var(--ch-text-muted)]">
          {(
            [
              ['shop', t.nav.shop],
              ['brands', t.nav.brands],
              ['accessories', t.nav.accessories],
              ['service', t.nav.service],
              ['orders', t.nav.orders],
            ] as [SiteTab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`whitespace-nowrap shrink-0 pb-0.5 border-b-2 transition-colors cursor-pointer ${
                activeTab === key ? 'text-[var(--ch-text)] border-[var(--ch-accent)]' : 'border-transparent hover:text-[var(--ch-text)]'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'profile'
                ? 'border-[var(--ch-accent)] bg-[var(--ch-accent-soft)] text-[var(--ch-accent)]'
                : 'border-[var(--ch-border)] hover:bg-[var(--ch-surface-2)]'
            }`}
          >
            {customerProfile.signedIn ? (
              <>
                <AvatarBadge name={customerProfile.name} photoUrl={customerProfile.photoUrl} size="xs" />
                <span className="hidden sm:inline max-w-[90px] truncate">{customerProfile.name.split(' ')[0]}</span>
              </>
            ) : (
              <>
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign In</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setCheckoutDoneOrder(null);
              setCartOpen(true);
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] hover:bg-[var(--ch-accent-hover)] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{t.common.cart}</span>
            {cartCount > 0 && <span className="font-mono-num">({cartCount})</span>}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <div>
            {/* Flagship Full-Bleed Editorial Hero */}
            <section className="relative w-full h-[360px] sm:h-[400px] overflow-hidden border-b border-[var(--ch-border)]">
              <SafeImage src={STUDIO_IMAGES.heroRoad} alt="CYCLE Flagship Road Bike" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent flex items-center">
                <div className="max-w-6xl w-full mx-auto px-6 md:px-10 text-white">
                  <p className="text-xs font-medium text-white/80 mb-2.5 tracking-wide">{t.hero.eyebrow}</p>
                  <h1 className="font-display text-3xl sm:text-5xl font-bold leading-[1.08] max-w-xl [text-wrap:balance]">
                    {t.hero.title}
                  </h1>
                  <p className="mt-3.5 text-sm text-white/85 max-w-md leading-relaxed">{t.hero.subtitle}</p>
                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setCategoryFilter('All');
                        setBrandFilter('All');
                        setActiveTab('shop');
                      }}
                      className="px-5 py-2.5 rounded-lg bg-white text-slate-900 hover:bg-white/90 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>{t.hero.primaryCta}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('service')}
                      className="px-5 py-2.5 rounded-lg border border-white/40 text-white hover:bg-white/10 text-xs font-semibold cursor-pointer"
                    >
                      {t.hero.secondaryCta}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Quiet Quantitative Trust Bar */}
            <section className="bg-[var(--ch-surface)] border-b border-[var(--ch-border)]">
              <div className="max-w-6xl mx-auto px-6 md:px-10 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <p className="font-display text-lg font-bold tabular-nums">{approvedProducts.length}</p>
                  <p className="text-[var(--ch-text-muted)]">Cycles, accessories & spares</p>
                </div>
                <div>
                  <p className="font-display text-lg font-bold tabular-nums">{brands.filter((b) => b.active).length} Brands</p>
                  <p className="text-[var(--ch-text-muted)]">Hero, Trek, Montra, Giant & more</p>
                </div>
                <div>
                  <p className="font-display text-lg font-bold tabular-nums">{branches.filter((b) => b.active).length} Branches</p>
                  <p className="text-[var(--ch-text-muted)]">Chennai, CBE, Madurai & BLR</p>
                </div>
                <div>
                  <p className="font-display text-lg font-bold tabular-nums">{avgRating} ★</p>
                  <p className="text-[var(--ch-text-muted)]">{publishedReviews.length} verified rider reviews</p>
                </div>
              </div>
            </section>

            {/* Shop by Category Rail (Baby Cradle → Adults → Accessories → Spares) */}
            <section className="max-w-6xl mx-auto px-6 md:px-10 pt-8 pb-4">
              <div className="flex items-end justify-between mb-4">
                <div>
                  <h2 className="font-display text-xl font-bold tracking-tight">Shop by category</h2>
                  <p className="text-xs text-[var(--ch-text-muted)] mt-0.5">From baby cradle ride-ons to carbon racing & workshop spares</p>
                </div>
                <button type="button" onClick={() => setActiveTab('shop')} className="text-xs font-semibold text-[var(--ch-accent)] cursor-pointer">
                  Full catalog ({approvedProducts.length}) →
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {HERO_CATEGORIES.map((item) => (
                  <button
                    key={item.cat}
                    type="button"
                    onClick={() => goCategory(item.cat)}
                    className="group text-left rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] overflow-hidden hover:border-[var(--ch-accent)] transition-colors cursor-pointer"
                  >
                    <div className="aspect-[4/3] bg-[var(--ch-surface-2)] overflow-hidden">
                      <SafeImage src={item.img} alt={item.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    </div>
                    <p className="px-2.5 py-2 text-[11px] font-semibold text-[var(--ch-text)] truncate">{item.label}</p>
                  </button>
                ))}
              </div>
            </section>

            {/* Shop by Brand Strip */}
            <section className="max-w-6xl mx-auto px-6 md:px-10 py-6">
              <div className="flex items-end justify-between mb-4">
                <h2 className="font-display text-xl font-bold tracking-tight">Shop by brand</h2>
                <button type="button" onClick={() => setActiveTab('brands')} className="text-xs font-semibold text-[var(--ch-accent)] cursor-pointer">
                  All {brands.length} brands →
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {brands.filter((b) => b.active).slice(0, 5).map((brd) => {
                  const count = approvedProducts.filter((p) => p.brand === brd.name).length;
                  return (
                    <button
                      key={brd.id}
                      type="button"
                      onClick={() => goBrand(brd.name)}
                      className="p-3.5 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] hover:border-[var(--ch-accent)] text-left flex items-center gap-3 transition-colors cursor-pointer"
                    >
                      <span
                        className="w-10 h-10 rounded-lg text-white font-display font-bold text-sm flex items-center justify-center shrink-0"
                        style={{ backgroundColor: brd.accentColor }}
                      >
                        {brd.name.slice(0, 2).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[var(--ch-text)] truncate">{brd.name}</p>
                        <p className="text-[10px] text-[var(--ch-text-muted)]">{count} products · {brd.origin}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Featured Bicycles */}
            <section className="max-w-6xl mx-auto px-6 md:px-10 py-4">
              <div className="flex items-end justify-between mb-4">
                <h2 className="font-display text-xl font-bold tracking-tight">Featured bicycles</h2>
                {compareIds.length > 0 && (
                  <button type="button" onClick={() => setCompareOpen(true)} className="text-xs font-semibold text-[var(--ch-accent)] inline-flex items-center gap-1 cursor-pointer">
                    <GitCompareArrows className="w-3.5 h-3.5" />
                    Compare ({compareIds.length})
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {approvedProducts.filter((p) => p.group === 'bicycle').slice(0, 6).map((p) => (
                  <StoreProductCard
                    key={p.id}
                    product={p}
                    wishlisted={wishlist.includes(p.id)}
                    compared={compareIds.includes(p.id)}
                    onOpen={() => { setSelectedProduct(p); setActiveImageIdx(0); }}
                    onAdd={() => addToCart(p.id)}
                    onWishlist={() => toggleWishlist(p.id)}
                    onCompare={() => toggleCompare(p.id)}
                  />
                ))}
              </div>
            </section>

            {/* Complete Accessories Showcase */}
            <section className="max-w-6xl mx-auto px-6 md:px-10 py-6">
              <div className="flex items-end justify-between mb-4">
                <div>
                  <h2 className="font-display text-xl font-bold tracking-tight">Complete cycling accessories</h2>
                  <p className="text-xs text-[var(--ch-text-muted)] mt-0.5">Helmets, locks, pumps, baskets, bells, lights, mudguards, racks & gel covers</p>
                </div>
                <button type="button" onClick={() => setActiveTab('accessories')} className="text-xs font-semibold text-[var(--ch-accent)] cursor-pointer">
                  View all accessories →
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {approvedProducts.filter((p) => p.group === 'accessory').slice(0, 8).map((p) => (
                  <StoreProductCard
                    key={p.id}
                    product={p}
                    compact
                    wishlisted={wishlist.includes(p.id)}
                    compared={compareIds.includes(p.id)}
                    onOpen={() => { setSelectedProduct(p); setActiveImageIdx(0); }}
                    onAdd={() => addToCart(p.id)}
                    onWishlist={() => toggleWishlist(p.id)}
                    onCompare={() => toggleCompare(p.id)}
                  />
                ))}
              </div>
            </section>

            {/* Verified Customer Reviews & Feedback */}
            <section className="max-w-6xl mx-auto px-6 md:px-10 py-6 pb-10">
              <div className="flex items-end justify-between mb-4">
                <div>
                  <h2 className="font-display text-xl font-bold tracking-tight">Rider reviews &amp; feedback</h2>
                  <p className="text-xs text-[var(--ch-text-muted)] mt-0.5">
                    Average rating {avgRating} / 5 across {publishedReviews.length} verified order reviews
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="px-3.5 py-2 rounded-lg border border-[var(--ch-accent)] text-[var(--ch-accent)] bg-[var(--ch-accent-soft)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{language === 'ta' ? 'ஆர்டர்களை பார்க்க' : 'View Orders'}</span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {publishedReviews.slice(0, 3).map((rev) => (
                  <div key={rev.id} className="p-4 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] flex flex-col">
                    <div className="flex items-center justify-between text-xs mb-2 gap-2">
                      <span className="inline-flex items-center gap-0.5 text-amber-500">
                        {Array.from({ length: rev.rating }).map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />)}
                      </span>
                      {rev.orderId ? (
                        <span className="font-mono-num text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--ch-accent-soft)] text-[var(--ch-accent)]">
                          #{rev.orderId}
                        </span>
                      ) : (
                        <span className="text-[10px] text-[var(--ch-text-muted)]">{rev.type} · {rev.createdAt}</span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-[var(--ch-text)]">{rev.title}</p>
                    <p className="text-xs text-[var(--ch-text-muted)] mt-1 leading-relaxed flex-1">{rev.comment}</p>
                    <p className="text-[11px] font-medium text-[var(--ch-text)] mt-3 pt-2 border-t border-[var(--ch-border)]">
                      {rev.customerName} · <span className="text-[var(--ch-text-muted)] font-normal">{rev.productTitle}</span>
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'brands' && (
          <section className="max-w-6xl mx-auto px-6 md:px-10 py-6 space-y-5">
            <div>
              <h1 className="font-display text-2xl font-bold">Browse all bicycle brands</h1>
              <p className="text-xs text-[var(--ch-text-muted)] mt-1">Select any brand to explore its bicycles, accessories, and spare parts across all 5 branches.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {brands.filter((b) => b.active).map((brd) => {
                const count = approvedProducts.filter((p) => p.brand === brd.name).length;
                return (
                  <button
                    key={brd.id}
                    type="button"
                    onClick={() => goBrand(brd.name)}
                    className="p-5 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] hover:border-[var(--ch-accent)] text-left flex items-center gap-4 transition-all cursor-pointer"
                  >
                    <span
                      className="w-14 h-14 rounded-xl text-white font-display font-bold text-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: brd.accentColor }}
                    >
                      {brd.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-base font-bold text-[var(--ch-text)]">{brd.name}</p>
                      <p className="text-xs text-[var(--ch-text-muted)] mt-0.5">{brd.tagline}</p>
                      <p className="text-[11px] font-semibold text-[var(--ch-accent)] mt-2">{count} listings · Origin: {brd.origin} →</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {(activeTab === 'shop' || activeTab === 'used' || activeTab === 'accessories') && (
          <section className="max-w-6xl mx-auto px-6 md:px-10 py-6 space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold">
                  {activeTab === 'accessories' ? 'All accessories & spare parts' : brandFilter !== 'All' ? `${brandFilter} catalog` : categoryFilter !== 'All' ? categoryFilter : 'Complete standard catalog'}
                </h1>
                <p className="text-xs text-[var(--ch-text-muted)] mt-0.5">{filteredProducts.length} listings across {branches.length} CYCLE branches</p>
              </div>
              {compareIds.length > 0 && (
                <button type="button" onClick={() => setCompareOpen(true)} className="px-3.5 py-2 rounded-lg border border-[var(--ch-accent)] text-[var(--ch-accent)] bg-[var(--ch-accent-soft)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                  <GitCompareArrows className="w-3.5 h-3.5" /> Compare ({compareIds.length})
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-5 relative">
                <Search className="w-4 h-4 text-[var(--ch-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.common.searchPlaceholder}
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] text-xs focus:outline-none focus:border-[var(--ch-accent)]"
                />
              </div>
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value as CycleCategory | 'All')} className="md:col-span-3 h-10 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] text-xs">
                <option value="All">All Categories</option>
                {RELEASE_1_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)} className="md:col-span-2 h-10 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] text-xs">
                <option value="All">All Brands</option>
                {brands.map((b) => <option key={b.id} value={b.name}>{b.name}</option>)}
              </select>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} className="md:col-span-2 h-10 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] text-xs">
                <option value="featured">Featured</option>
                <option value="price-asc">Price ↑</option>
                <option value="price-desc">Price ↓</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredProducts.map((p) => (
                <StoreProductCard
                  key={p.id}
                  product={p}
                  compact
                  wishlisted={wishlist.includes(p.id)}
                  compared={compareIds.includes(p.id)}
                  onOpen={() => { setSelectedProduct(p); setActiveImageIdx(0); }}
                  onAdd={() => addToCart(p.id)}
                  onWishlist={() => toggleWishlist(p.id)}
                  onCompare={() => toggleCompare(p.id)}
                />
              ))}
            </div>
          </section>
        )}

        {activeTab === 'service' && (
          <section className="max-w-6xl mx-auto px-6 md:px-10 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const svc = SERVICE_CATALOG.find((s) => s.title === svcType) ?? SERVICE_CATALOG[0];
                const created = addServiceBooking({
                  customerName: custName,
                  customerPhone: custPhone,
                  bicycleName: svcBike || 'Standard Bicycle',
                  serviceType: svc.title,
                  mode: svcMode,
                  address: svcMode === 'Shop Visit' ? 'Branch Workshop' : custAddress,
                  preferredSlot: svcSlot,
                  branchId: svcBranchId,
                  estimateAmount: svc.price,
                  notes: svcNote,
                });
                setSvcConfirmedId(created.id);
                setSvcBike('');
                setSvcNote('');
              }}
              className="lg:col-span-7 p-6 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-4"
            >
              <div>
                <h1 className="font-display text-2xl font-bold">Book workshop service</h1>
                <p className="text-xs text-[var(--ch-text-muted)] mt-1">Synced live to the selected branch workshop & Super Admin Service Orders.</p>
              </div>
              {svcConfirmedId && (
                <div className="p-3 rounded-lg bg-[var(--ch-accent-soft)] text-[var(--ch-accent)] text-xs font-semibold flex items-center gap-2">
                  <Check className="w-4 h-4" /> Service job {svcConfirmedId} created successfully.
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <input value={svcBike} onChange={(e) => setSvcBike(e.target.value)} placeholder="Bicycle model *" required className="h-10 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                <select value={svcBranchId} onChange={(e) => setSvcBranchId(e.target.value)} className="h-10 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]">
                  {branches.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.city})</option>)}
                </select>
              </div>
              <select value={svcType} onChange={(e) => setSvcType(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] text-xs">
                {SERVICE_CATALOG.map((s) => <option key={s.id} value={s.title}>{s.title} — {formatINR(s.price)} ({s.duration})</option>)}
              </select>
              <div className="grid grid-cols-3 gap-2">
                {(['Shop Visit', 'Home Service', 'Pickup & Drop'] as ServiceMode[]).map((m) => (
                  <button key={m} type="button" onClick={() => setSvcMode(m)} className={`py-2 rounded-lg border text-xs font-semibold cursor-pointer ${svcMode === m ? 'bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] border-[var(--ch-accent)]' : 'border-[var(--ch-border)]'}`}>
                    {m}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <input value={svcSlot} onChange={(e) => setSvcSlot(e.target.value)} className="h-10 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                <input value={svcNote} onChange={(e) => setSvcNote(e.target.value)} placeholder="Issue notes (optional)" className="h-10 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
              </div>
              <button type="submit" className="w-full h-11 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer">
                <Wrench className="w-4 h-4" /> Confirm Service Booking
              </button>
            </form>

            <div className="lg:col-span-5 space-y-4">
              <div className="h-44 rounded-2xl overflow-hidden border border-[var(--ch-border)]">
                <SafeImage src={STUDIO_IMAGES.serviceWorkshop} alt="CYCLE Workshop" className="w-full h-full object-cover" />
              </div>
              <div className="p-4 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-2">
                <h2 className="font-display text-sm font-bold">Recent workshop jobs</h2>
                {services.slice(0, 4).map((s) => (
                  <div key={s.id} className="py-2 border-b border-[var(--ch-border)] last:border-0 text-xs flex justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{s.bicycleName}</p>
                      <p className="text-[11px] text-[var(--ch-text-muted)] truncate">{s.branchName} · {s.mechanicName || 'Awaiting mechanic'} · {s.status}</p>
                    </div>
                    <span className="font-mono-num font-bold shrink-0">{formatINR(s.estimateAmount)}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {activeTab === 'orders' && (
          <section className="max-w-6xl mx-auto px-6 md:px-10 py-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl font-bold">{language === 'ta' ? 'ஆர்டர்கள் & மதிப்பீடு' : 'My Orders'}</h1>
                <p className="text-xs text-[var(--ch-text-muted)]">
                  {language === 'ta'
                    ? 'View Order மூலம் டிராக்கிங், வாரண்டி மற்றும் டெலிவரி ஆன ஆர்டருக்கு ரேட்டிங் வழங்கலாம்.'
                    : 'Click View Order for full tracking, warranty, price summary & delivered-order star rating.'}
                </p>
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[var(--ch-surface-2)] border-b border-[var(--ch-border)] text-[var(--ch-text-muted)]">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold">Order ID</th>
                    <th className="text-left px-3 py-3 font-semibold">Item</th>
                    <th className="text-left px-3 py-3 font-semibold">Branch</th>
                    <th className="text-left px-3 py-3 font-semibold">Status</th>
                    <th className="text-left px-3 py-3 font-semibold">Rating</th>
                    <th className="text-right px-3 py-3 font-semibold">Total</th>
                    <th className="text-right px-4 py-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ch-border)]">
                  {orders.map((o) => {
                    const ordReview = reviews.find((r) => r.orderId === o.id);
                    return (
                      <tr key={o.id} className="hover:bg-[var(--ch-surface-2)]/35">
                        <td className="px-4 py-3 font-mono-num font-bold whitespace-nowrap">{o.id}</td>
                        <td className="px-3 py-3">
                          <p className="font-medium line-clamp-1">{o.items[0]?.title}</p>
                          <p className="text-[10px] text-[var(--ch-text-muted)]">{o.channel} · {o.createdAt}</p>
                        </td>
                        <td className="px-3 py-3 text-[var(--ch-text-muted)] whitespace-nowrap">{o.branchName}</td>
                        <td className="px-3 py-3 font-semibold text-[var(--ch-accent)] whitespace-nowrap">{o.status}</td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          {ordReview ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-400 font-mono-num font-bold text-[10px]">
                              <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                              {ordReview.rating}.0
                            </span>
                          ) : o.status === 'Delivered' ? (
                            <span className="text-[10px] font-semibold text-[var(--ch-accent)]">
                              {language === 'ta' ? 'ரேட்டிங் திறந்துள்ளது' : 'Ready to rate'}
                            </span>
                          ) : (
                            <span className="text-[10px] text-[var(--ch-text-muted)]">
                              {language === 'ta' ? 'டெலிவரிக்குப் பின்' : 'After delivery'}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-right font-mono-num font-bold whitespace-nowrap">{formatINR(o.total)}</td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedOrderId(o.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--ch-accent-soft)] text-[var(--ch-accent)] hover:bg-[var(--ch-accent)] hover:text-[var(--ch-accent-fg)] text-[11px] font-semibold transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Order</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!ticketSubject.trim()) return;
                addComplaint({ subject: ticketSubject.trim(), customerName: custName, branchName: branches[0].name, category: 'Delivery', severity: 'Medium' });
                setTicketSubject('');
              }}
              className="p-4 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] flex gap-2"
            >
              <input value={ticketSubject} onChange={(e) => setTicketSubject(e.target.value)} placeholder="Need help with an order, warranty, or delivery? Write a support ticket..." className="flex-1 h-10 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] text-xs" />
              <button type="submit" className="h-10 px-4 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface-2)] text-xs font-semibold cursor-pointer">Send</button>
            </form>
          </section>
        )}
        {activeTab === 'profile' && (
          <section className="max-w-5xl mx-auto px-6 md:px-10 py-6">
            {!customerProfile.signedIn ? (
              <div className="max-w-md mx-auto rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] p-6 space-y-4 shadow-sm">
                <div className="text-center space-y-1">
                  <div className="w-11 h-11 rounded-xl bg-[var(--ch-accent-soft)] text-[var(--ch-accent)] mx-auto flex items-center justify-center">
                    <UserCircle className="w-6 h-6" />
                  </div>
                  <h1 className="font-display text-xl font-bold">
                    {authMode === 'signin' ? 'Welcome back' : 'Create your account'}
                  </h1>
                  <p className="text-xs text-[var(--ch-text-muted)]">
                    {authMode === 'signin'
                      ? 'Sign in to manage orders, service bookings, wishlist & profile.'
                      : 'Join CYCLE for faster checkout, warranty & service tracking.'}
                  </p>
                </div>

                <div className="grid grid-cols-2 p-1 rounded-xl bg-[var(--ch-surface-2)] text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => { setAuthMode('signin'); setAuthError(null); }}
                    className={`py-1.5 rounded-lg cursor-pointer ${authMode === 'signin' ? 'bg-[var(--ch-surface)] text-[var(--ch-text)] shadow-xs' : 'text-[var(--ch-text-muted)]'}`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAuthMode('signup'); setAuthError(null); }}
                    className={`py-1.5 rounded-lg cursor-pointer ${authMode === 'signup' ? 'bg-[var(--ch-surface)] text-[var(--ch-text)] shadow-xs' : 'text-[var(--ch-text-muted)]'}`}
                  >
                    Sign Up
                  </button>
                </div>

                {authError && (
                  <p className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-600 text-xs font-medium">{authError}</p>
                )}

                {authMode === 'signin' ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const res = signInCustomer(authEmail, authPassword);
                      if (!res.ok) setAuthError(res.error ?? 'Sign in failed');
                      else {
                        setAuthError(null);
                        setAuthPassword('');
                      }
                    }}
                    className="space-y-3 text-xs"
                  >
                    <input value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} type="email" placeholder="Email address" required className="w-full h-10 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                    <input value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} type="password" placeholder="Password" required className="w-full h-10 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                    <button type="submit" className="w-full h-10 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] font-bold cursor-pointer">
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        signInCustomer(customerProfile.email, customerProfile.password);
                        setAuthError(null);
                      }}
                      className="w-full h-9 rounded-lg border border-[var(--ch-border)] text-[var(--ch-text-muted)] hover:text-[var(--ch-text)] font-semibold cursor-pointer"
                    >
                      Quick Demo Sign In ({customerProfile.email})
                    </button>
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
                      setCustName(authName.trim());
                      setCustPhone(authPhone.trim() || '+91 98400 00000');
                    }}
                    className="space-y-3 text-xs"
                  >
                    <input value={authName} onChange={(e) => setAuthName(e.target.value)} placeholder="Full name *" required className="w-full h-10 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                    <input value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} type="email" placeholder="Email address *" required className="w-full h-10 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                    <input value={authPhone} onChange={(e) => setAuthPhone(e.target.value)} placeholder="Phone number" className="w-full h-10 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" />
                    <input value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} type="password" placeholder="Create password *" required className="w-full h-10 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                    <button type="submit" className="w-full h-10 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] font-bold cursor-pointer">
                      Create Account
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Profile Summary Card */}
                <div className="lg:col-span-4 space-y-4">
                  <div className="p-5 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] flex flex-col items-center text-center gap-3">
                    <div className="relative">
                      <AvatarBadge name={customerProfile.name} photoUrl={customerProfile.photoUrl} size="xl" />
                      <button
                        type="button"
                        onClick={() => photoInputRef.current?.click()}
                        className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] border-2 border-[var(--ch-surface)] flex items-center justify-center shadow cursor-pointer"
                        title="Upload profile photo"
                      >
                        <Camera className="w-3.5 h-3.5" />
                      </button>
                      <input
                        ref={photoInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const dataUrl = await compressImageFile(file, 360);
                          updateCustomerProfile({ photoUrl: dataUrl });
                        }}
                      />
                    </div>
                    <div>
                      <h1 className="font-display text-lg font-bold">{customerProfile.name}</h1>
                      <p className="text-xs text-[var(--ch-text-muted)]">{customerProfile.email}</p>
                      <p className="text-[11px] font-mono-num text-[var(--ch-text-muted)] mt-0.5">{customerProfile.phone}</p>
                    </div>
                    <div className="w-full grid grid-cols-3 gap-2 pt-3 border-t border-[var(--ch-border)] text-center">
                      <div>
                        <p className="font-display text-base font-bold tabular-nums">{orders.length}</p>
                        <p className="text-[10px] text-[var(--ch-text-muted)]">Orders</p>
                      </div>
                      <div>
                        <p className="font-display text-base font-bold tabular-nums">{wishlist.length}</p>
                        <p className="text-[10px] text-[var(--ch-text-muted)]">Saved</p>
                      </div>
                      <div>
                        <p className="font-display text-base font-bold tabular-nums">{services.length}</p>
                        <p className="text-[10px] text-[var(--ch-text-muted)]">Services</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={signOutCustomer}
                      className="w-full h-9 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-600 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Sign Out
                    </button>
                  </div>

                  {/* Theme & Language Preferences */}
                  <div className="p-4 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold">Language</span>
                      <div className="flex gap-1 p-0.5 rounded-lg bg-[var(--ch-surface-2)]">
                        {(['en', 'ta'] as const).map((lng) => (
                          <button
                            key={lng}
                            type="button"
                            onClick={() => setLanguage(lng)}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${language === lng ? 'bg-[var(--ch-accent)] text-[var(--ch-accent-fg)]' : 'text-[var(--ch-text-muted)]'}`}
                          >
                            {lng === 'en' ? 'EN' : 'தமிழ்'}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="font-bold mb-2">Color Theme</p>
                      <div className="grid grid-cols-4 gap-1.5">
                        {THEMES.map((th) => (
                          <button
                            key={th.id}
                            type="button"
                            onClick={() => setTheme(th.id)}
                            className={`flex flex-col items-center gap-1 p-1.5 rounded-lg border cursor-pointer ${theme === th.id ? 'border-[var(--ch-accent)] bg-[var(--ch-accent-soft)]' : 'border-transparent hover:bg-[var(--ch-surface-2)]'}`}
                          >
                            <span className="w-5 h-5 rounded-full border border-black/15" style={{ backgroundColor: th.accent }} />
                            <span className="text-[9px] truncate max-w-full">{th.name.split(' ')[1]}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Editable Profile & Notification Settings */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateCustomerProfile({
                      name: profName.trim() || customerProfile.name,
                      email: profEmail.trim() || customerProfile.email,
                      phone: profPhone.trim(),
                      address: profAddress.trim(),
                      preferredBranchId: profBranchId,
                    });
                    setCustName(profName.trim() || customerProfile.name);
                    setCustPhone(profPhone.trim());
                    setCustAddress(profAddress.trim());
                    setSelectedBranchId(profBranchId);
                  }}
                  className="lg:col-span-8 p-6 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-4 text-xs"
                >
                  <div>
                    <h2 className="font-display text-lg font-bold">Profile & Settings</h2>
                    <p className="text-[var(--ch-text-muted)]">Update your contact details, default delivery address, preferred branch, and notifications.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="text-[var(--ch-text-muted)] font-medium block mb-1">Full Name</label>
                      <input value={profName} onChange={(e) => setProfName(e.target.value)} required className="w-full h-10 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                    </div>
                    <div>
                      <label className="text-[var(--ch-text-muted)] font-medium block mb-1">Email Address</label>
                      <input value={profEmail} onChange={(e) => setProfEmail(e.target.value)} type="email" required className="w-full h-10 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                    </div>
                    <div>
                      <label className="text-[var(--ch-text-muted)] font-medium block mb-1">Mobile Number</label>
                      <input value={profPhone} onChange={(e) => setProfPhone(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" />
                    </div>
                    <div>
                      <label className="text-[var(--ch-text-muted)] font-medium block mb-1">Preferred CYCLE Branch</label>
                      <select value={profBranchId} onChange={(e) => setProfBranchId(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]">
                        {branches.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.city})</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[var(--ch-text-muted)] font-medium block mb-1">Default Delivery Address</label>
                    <textarea value={profAddress} onChange={(e) => setProfAddress(e.target.value)} rows={2} className="w-full p-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                  </div>

                  <div className="pt-3 border-t border-[var(--ch-border)] space-y-2.5">
                    <p className="font-bold">Notification Preferences</p>
                    <label className="flex items-center justify-between gap-3 cursor-pointer p-2.5 rounded-lg bg-[var(--ch-canvas)] border border-[var(--ch-border)]">
                      <span>Order, delivery & service status alerts</span>
                      <input
                        type="checkbox"
                        checked={customerProfile.notifyOrders}
                        onChange={(e) => updateCustomerProfile({ notifyOrders: e.target.checked })}
                      />
                    </label>
                    <label className="flex items-center justify-between gap-3 cursor-pointer p-2.5 rounded-lg bg-[var(--ch-canvas)] border border-[var(--ch-border)]">
                      <span>Seasonal offers, coupons & new bicycle arrivals</span>
                      <input
                        type="checkbox"
                        checked={customerProfile.notifyOffers}
                        onChange={(e) => updateCustomerProfile({ notifyOffers: e.target.checked })}
                      />
                    </label>
                  </div>

                  <button type="submit" className="h-10 px-6 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] font-bold inline-flex items-center gap-2 cursor-pointer">
                    <Check className="w-4 h-4" /> Save Profile Changes
                  </button>
                </form>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="border-t border-[var(--ch-border)] bg-[var(--ch-surface)] px-6 md:px-10 py-5 mt-8">
        <div className="max-w-6xl mx-auto space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--ch-text-muted)]">
            <div className="flex items-center gap-3">
              <AppBrandLogo variant="compact" />
              <span className="font-medium text-[var(--ch-text)]">· 5 Branches across South India</span>
            </div>
            <span>Standard bicycles, baby cradle ride-ons, accessories &amp; spares</span>
          </div>
          <div className="pt-3 border-t border-[var(--ch-border)]">
            <FutureFusionBadge variant="footer" />
          </div>
        </div>
      </footer>

      {/* Product Detail Modal with Live Customer Reviews */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setSelectedProduct(null)}>
          <div className="w-full max-w-4xl max-h-[88vh] overflow-y-auto frame-scroll rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="px-5 py-3.5 border-b border-[var(--ch-border)] flex items-center justify-between sticky top-0 bg-[var(--ch-surface)] z-10">
              <span className="text-xs text-[var(--ch-text-muted)]">{selectedProduct.brand} · {selectedProduct.category} · {selectedProduct.sku}</span>
              <button type="button" onClick={() => setSelectedProduct(null)} className="p-1.5 rounded-lg hover:bg-[var(--ch-surface-2)] cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[var(--ch-surface-2)] border border-[var(--ch-border)]">
                  <SafeImage src={selectedProduct.images[activeImageIdx] ?? selectedProduct.images[0]} alt={selectedProduct.title} className="w-full h-full object-cover" />
                </div>
                <div className="p-3 rounded-xl bg-[var(--ch-surface-2)] text-xs space-y-1.5">
                  <p className="font-semibold flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-[var(--ch-accent)]" /> Branch stock availability</p>
                  <div className="grid grid-cols-2 gap-1 text-[11px]">
                    {branches.map((br) => (
                      <div key={br.id} className="flex justify-between pr-2">
                        <span className="text-[var(--ch-text-muted)] truncate">{br.name}</span>
                        <span className="font-mono-num font-semibold">{selectedProduct.branchStock[br.id] ?? 0}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-xs text-[var(--ch-accent)] font-semibold">{selectedProduct.condition}{selectedProduct.usedGrade ? ` · ${selectedProduct.usedGrade}` : ''}</p>
                <h2 className="font-display text-2xl font-bold leading-tight">{selectedProduct.title}</h2>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono-num text-2xl font-bold">{formatINR(getFinalPrice(selectedProduct.price, selectedProduct.discountPercent))}</span>
                  {selectedProduct.discountPercent > 0 && <span className="font-mono-num text-sm line-through text-[var(--ch-text-muted)]">{formatINR(selectedProduct.price)}</span>}
                </div>
                <p className="text-xs text-[var(--ch-text-muted)] leading-relaxed">{selectedProduct.description}</p>
                <dl className="grid grid-cols-2 gap-2 text-xs pt-3 border-t border-[var(--ch-border)]">
                  <div><dt className="text-[var(--ch-text-muted)]">Wheel / Size</dt><dd className="font-semibold">{selectedProduct.specs.wheelSize} · {selectedProduct.specs.frameSize}</dd></div>
                  <div><dt className="text-[var(--ch-text-muted)]">Drivetrain</dt><dd className="font-semibold">{selectedProduct.specs.gearType}</dd></div>
                  <div><dt className="text-[var(--ch-text-muted)]">Material</dt><dd className="font-semibold">{selectedProduct.specs.frameMaterial}</dd></div>
                  <div><dt className="text-[var(--ch-text-muted)]">Warranty</dt><dd className="font-semibold">{selectedProduct.warrantyMonths} months</dd></div>
                </dl>
                <div className="pt-2 space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(selectedProduct.id);
                      setSelectedProduct(null);
                      setCartOpen(true);
                    }}
                    className="w-full h-11 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] text-xs font-bold cursor-pointer"
                  >
                    Add to Bag
                  </button>
                  <p className="text-[11px] text-[var(--ch-text-muted)] text-center">
                    {language === 'ta'
                      ? 'ஆர்டர் டெலிவரி ஆன பிறகு View Order பக்கத்தில் ரேட்டிங் வழங்கலாம்.'
                      : 'Ratings unlock inside View Order once your order is delivered.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Order Detail Modal (Tracking, Warranty, Price Summary & Delivered-only Rating) */}
      {selectedOrder && (
        <OrderDetailView
          order={selectedOrder}
          mode="modal"
          onClose={() => setSelectedOrderId(null)}
        />
      )}

      {/* Comparison Modal */}
      {compareOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setCompareOpen(false)}>
          <div className="w-full max-w-4xl max-h-[85vh] overflow-auto rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[var(--ch-border)]">
              <h2 className="font-display text-lg font-bold">Compare bicycles</h2>
              <div className="flex gap-3">
                <button type="button" onClick={clearCompare} className="text-xs text-[var(--ch-text-muted)] cursor-pointer">Clear</button>
                <button type="button" onClick={() => setCompareOpen(false)} className="cursor-pointer"><X className="w-4 h-4" /></button>
              </div>
            </div>
            <table className="w-full text-xs">
              <thead>
                <tr>
                  <th className="text-left p-2 w-28 text-[var(--ch-text-muted)]">Spec</th>
                  {compareProducts.map((p) => (
                    <th key={p.id} className="text-left p-2 min-w-[160px]">
                      <div className="aspect-[4/3] rounded-lg overflow-hidden mb-1.5 border border-[var(--ch-border)]"><SafeImage src={p.images[0]} alt={p.title} className="w-full h-full object-cover" /></div>
                      <p className="font-display font-bold">{p.title}</p>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ch-border)]">
                {[
                  ['Price', (p: Product) => formatINR(getFinalPrice(p.price, p.discountPercent))],
                  ['Brand', (p: Product) => p.brand],
                  ['Wheel', (p: Product) => p.specs.wheelSize],
                  ['Gears', (p: Product) => p.specs.gearType],
                  ['Material', (p: Product) => p.specs.frameMaterial],
                  ['Warranty', (p: Product) => `${p.warrantyMonths} mo`],
                ].map(([label, fn]) => (
                  <tr key={label as string}>
                    <td className="p-2 text-[var(--ch-text-muted)]">{label as string}</td>
                    {compareProducts.map((p) => <td key={p.id} className="p-2 font-semibold">{(fn as (p: Product) => string)(p)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 flex justify-end" onClick={() => setCartOpen(false)}>
          <div className="w-full max-w-md h-full bg-[var(--ch-surface)] border-l border-[var(--ch-border)] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="h-14 px-5 border-b border-[var(--ch-border)] flex items-center justify-between">
              <h2 className="font-display text-base font-bold">Shopping Bag ({cartCount})</h2>
              <button type="button" onClick={() => setCartOpen(false)} className="cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            {checkoutDoneOrder ? (
              <div className="flex-1 p-6 flex flex-col items-center justify-center text-center gap-2">
                <div className="w-12 h-12 rounded-full bg-[var(--ch-accent-soft)] text-[var(--ch-accent)] flex items-center justify-center"><Check className="w-6 h-6" /></div>
                <h3 className="font-display text-xl font-bold">Order {checkoutDoneOrder.id} confirmed</h3>
                <p className="text-xs text-[var(--ch-text-muted)]">{checkoutDoneOrder.branchName} · {formatINR(checkoutDoneOrder.total)}</p>
                <button type="button" onClick={() => { setCheckoutDoneOrder(null); setCartOpen(false); setActiveTab('orders'); }} className="mt-4 px-5 py-2.5 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] text-xs font-semibold cursor-pointer">
                  View Orders
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto frame-scroll p-5 space-y-4">
                  {cartItems.map(({ product, qty }) => (
                    <div key={product.id} className="flex items-center gap-3 pb-3 border-b border-[var(--ch-border)]">
                      <div className="w-14 h-12 rounded-lg overflow-hidden shrink-0"><SafeImage src={product.images[0]} alt={product.title} className="w-full h-full object-cover" /></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold truncate">{product.title}</p>
                        <p className="font-mono-num text-[11px] text-[var(--ch-text-muted)]">{formatINR(getFinalPrice(product.price, product.discountPercent))}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <button type="button" onClick={() => updateCartQty(product.id, qty - 1)} className="w-6 h-6 rounded border border-[var(--ch-border)] flex items-center justify-center cursor-pointer"><Minus className="w-3 h-3" /></button>
                          <span className="font-mono-num text-xs w-4 text-center">{qty}</span>
                          <button type="button" onClick={() => updateCartQty(product.id, qty + 1)} className="w-6 h-6 rounded border border-[var(--ch-border)] flex items-center justify-center cursor-pointer"><Plus className="w-3 h-3" /></button>
                        </div>
                      </div>
                      <button type="button" onClick={() => removeFromCart(product.id)} className="text-[var(--ch-text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                  {cartItems.length > 0 && (
                    <div className="space-y-2.5 text-xs">
                      <select value={selectedBranchId} onChange={(e) => setSelectedBranchId(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]">
                        {branches.map((b) => <option key={b.id} value={b.id}>Fulfill from: {b.name} ({b.city})</option>)}
                      </select>
                      <div className="grid grid-cols-2 gap-2">
                        {(['Home Delivery', 'Store Pickup'] as const).map((m) => (
                          <button key={m} type="button" onClick={() => setFulfillment(m)} className={`py-2 rounded-lg border font-semibold cursor-pointer ${fulfillment === m ? 'border-[var(--ch-accent)] bg-[var(--ch-accent-soft)] text-[var(--ch-accent)]' : 'border-[var(--ch-border)]'}`}>{m}</button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input value={couponInput} onChange={(e) => setCouponInput(e.target.value)} placeholder="Coupon (RIDE10)" className="flex-1 h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] uppercase" />
                        <button type="button" onClick={() => setAppliedCouponCode(couponInput.trim().toUpperCase())} className="px-3 rounded-lg bg-[var(--ch-surface-2)] font-semibold cursor-pointer">Apply</button>
                      </div>
                      <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as typeof paymentMethod)} className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]">
                        <option value="UPI">UPI</option>
                        <option value="Online Card">Online Card</option>
                        <option value="EMI">No-Cost EMI</option>
                        <option value="Cash on Delivery">Cash on Delivery</option>
                      </select>
                      <input value={custName} onChange={(e) => setCustName(e.target.value)} placeholder="Full name" className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                      <input value={custPhone} onChange={(e) => setCustPhone(e.target.value)} placeholder="Phone" className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                      {fulfillment === 'Home Delivery' && <input value={custAddress} onChange={(e) => setCustAddress(e.target.value)} placeholder="Address" className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />}
                    </div>
                  )}
                </div>
                {cartItems.length > 0 && (
                  <div className="p-5 border-t border-[var(--ch-border)] space-y-1.5 text-xs">
                    <div className="flex justify-between text-[var(--ch-text-muted)]"><span>Subtotal</span><span className="font-mono-num">{formatINR(subtotal)}</span></div>
                    {discount > 0 && <div className="flex justify-between text-[var(--ch-accent)]"><span>Discount</span><span className="font-mono-num">-{formatINR(discount)}</span></div>}
                    <div className="flex justify-between text-[var(--ch-text-muted)]"><span>GST (12%)</span><span className="font-mono-num">{formatINR(tax)}</span></div>
                    <div className="flex justify-between text-sm font-bold pt-2 border-t border-[var(--ch-border)]"><span>Total</span><span className="font-mono-num">{formatINR(grandTotal)}</span></div>
                    <button type="button" onClick={handleCheckout} className="w-full h-11 mt-2 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] text-xs font-bold cursor-pointer">
                      Confirm Order · {formatINR(grandTotal)}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function StoreProductCard({
  product,
  compact = false,
  wishlisted,
  compared,
  onOpen,
  onAdd,
  onWishlist,
  onCompare,
}: {
  product: Product;
  compact?: boolean;
  wishlisted: boolean;
  compared: boolean;
  onOpen: () => void;
  onAdd: () => void;
  onWishlist: () => void;
  onCompare: () => void;
}) {
  const finalPrice = getFinalPrice(product.price, product.discountPercent);
  return (
    <article className="group rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] overflow-hidden flex flex-col hover:shadow-md hover:-translate-y-0.5 transition-all">
      <div className="relative aspect-[4/3] bg-[var(--ch-surface-2)] overflow-hidden cursor-pointer" onClick={onOpen}>
        <SafeImage src={product.images[0]} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        <div className="absolute top-2 right-2 flex gap-1">
          <button type="button" onClick={(e) => { e.stopPropagation(); onWishlist(); }} className="w-7 h-7 rounded-full bg-white/90 text-slate-800 flex items-center justify-center shadow-sm cursor-pointer">
            <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'text-rose-500 fill-rose-500' : ''}`} />
          </button>
          {!compact && (
            <button type="button" onClick={(e) => { e.stopPropagation(); onCompare(); }} className={`w-7 h-7 rounded-full flex items-center justify-center shadow-sm cursor-pointer ${compared ? 'bg-[var(--ch-accent)] text-[var(--ch-accent-fg)]' : 'bg-white/90 text-slate-800'}`}>
              <GitCompareArrows className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
      <div className={`${compact ? 'p-3' : 'p-4'} flex-1 flex flex-col`}>
        <p className="text-[10px] text-[var(--ch-text-muted)] truncate">{product.brand} · {product.condition} · {product.stock} in stock</p>
        <h3 onClick={onOpen} className={`font-display font-bold text-[var(--ch-text)] line-clamp-1 mt-0.5 cursor-pointer hover:text-[var(--ch-accent)] ${compact ? 'text-xs' : 'text-[15px]'}`}>
          {product.title}
        </h3>
        <div className="mt-1 flex items-center gap-1 text-[10px] text-[var(--ch-text-muted)]">
          <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
          <span className="font-mono-num text-[var(--ch-text)] font-medium">{product.rating.toFixed(1)}</span>
          <span>({product.reviewCount})</span>
        </div>
        <div className="mt-auto pt-2.5 flex items-center justify-between gap-2 border-t border-[var(--ch-border)]">
          <span className={`font-mono-num font-bold ${compact ? 'text-xs' : 'text-sm'}`}>{formatINR(finalPrice)}</span>
          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={onAdd}
            className="px-2.5 py-1.5 rounded-lg bg-[var(--ch-accent-soft)] text-[var(--ch-accent)] hover:bg-[var(--ch-accent)] hover:text-[var(--ch-accent-fg)] text-[11px] font-semibold cursor-pointer whitespace-nowrap"
          >
            {product.stock > 0 ? '+ Add' : 'Sold'}
          </button>
        </div>
      </div>
    </article>
  );
}
