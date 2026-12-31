import { useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  Boxes,
  Camera,
  Check,
  Edit3,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MessageSquareHeart,
  Minus,
  Package,
  Plus,
  ReceiptIndianRupee,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Tag,
  Trash2,
  Truck,
  UserCircle,
  UserCog,
  Wallet,
  Wrench,
} from 'lucide-react';
import { useCycleHub } from '../../context/CycleHubContext';
import { getTranslations } from '../../data/i18n';
import { RELEASE_1_CATEGORIES } from '../../data/seedData';
import { OrderStatus, Product, ServiceStatus, StaffRole } from '../../types/cyclehub';
import { AppBrandLogo } from '../shared/AppBrandLogo';
import { AvatarBadge } from '../shared/AvatarBadge';
import { FutureFusionBadge } from '../shared/FutureFusionBrand';
import { SafeImage } from '../shared/SafeImage';
import { compressImageFile, formatINR, getFinalPrice } from '../shared/format';
import { ProductFormModal } from './ProductFormModal';
import { AdminReportsTab } from './AdminReportsTab';

type AdminTab =
  | 'overview'
  | 'products'
  | 'brands'
  | 'stock'
  | 'purchases'
  | 'orders'
  | 'shifts'
  | 'staff'
  | 'services'
  | 'reviews'
  | 'reports'
  | 'marketing'
  | 'profile';

export function SuperAdminPortal() {
  const {
    branches,
    brands,
    products,
    suppliers,
    purchases,
    stockMovements,
    orders,
    posShifts,
    lastHandoverByBranch,
    services,
    reviews,
    staff,
    coupons,
    complaints,
    language,
    setLanguage,
    adminProfile,
    signInAdmin,
    signUpAdmin,
    signOutAdmin,
    updateAdminProfile,
    addProduct,
    updateProduct,
    deleteProduct,
    addBrand,
    toggleBrandFeatured,
    toggleBrandActive,
    addBranch,
    adjustBranchStock,
    transferBranchStock,
    addSupplier,
    recordPurchase,
    addStaff,
    updateStaffProfile,
    toggleStaffActive,
    updateOrderStatus,
    updateServiceJob,
    updateReviewStatus,
    resolveComplaint,
    toggleCoupon,
    resetDemoData,
    showToast,
  } = useCycleHub();
  const t = getTranslations(language);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  // Admin Auth Gate state
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authDesignation, setAuthDesignation] = useState('Managing Director');
  const [authCompany, setAuthCompany] = useState('CYCLE — Friend of Nature');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  // Admin Profile Edit state
  const adminPhotoRef = useRef<HTMLInputElement>(null);
  const [admName, setAdmName] = useState(adminProfile.name);
  const [admEmail, setAdmEmail] = useState(adminProfile.email);
  const [admPhone, setAdmPhone] = useState(adminProfile.phone);
  const [admDesignation, setAdmDesignation] = useState(adminProfile.designation);
  const [admCompany, setAdmCompany] = useState(adminProfile.companyName);

  // Filters
  const [prodCategory, setProdCategory] = useState('All');
  const [orderChannel, setOrderChannel] = useState<'All' | 'Online' | 'POS'>('All');
  const [staffBranchFilter, setStaffBranchFilter] = useState<string>('All');
  const [serviceBranchFilter, setServiceBranchFilter] = useState<string>('All');

  // Brand form
  const [bName, setBName] = useState('');
  const [bOrigin, setBOrigin] = useState('India');
  const [bTagline, setBTagline] = useState('');
  const [bColor, setBColor] = useState('#0f5f3c');

  // Branch form
  const [brName, setBrName] = useState('');
  const [brCity, setBrCity] = useState('');

  // Stock Transfer form
  const [trProdId, setTrProdId] = useState(products[0]?.id ?? '');
  const [trFrom, setTrFrom] = useState(branches[0]?.id ?? 'br-1');
  const [trTo, setTrTo] = useState(branches[1]?.id ?? 'br-2');
  const [trQty, setTrQty] = useState('2');

  // Supplier & Purchase form
  const [supName, setSupName] = useState('');
  const [supCity, setSupCity] = useState('Chennai');
  const [purInv, setPurInv] = useState(`INV-${Math.floor(1000 + Math.random() * 8999)}`);
  const [purSupId, setPurSupId] = useState(suppliers[0]?.id ?? '');
  const [purBranchId, setPurBranchId] = useState(branches[0]?.id ?? 'br-1');
  const [purProdId, setPurProdId] = useState(products[0]?.id ?? '');
  const [purQty, setPurQty] = useState('5');
  const [purCost, setPurCost] = useState('15000');

  // Staff + POS Login Creation form (with Staff Photo Upload!)
  const staffPhotoRef = useRef<HTMLInputElement>(null);
  const [stfPhotoUrl, setStfPhotoUrl] = useState<string | undefined>(undefined);
  const [stfName, setStfName] = useState('');
  const [stfPhone, setStfPhone] = useState('+91 98400 55110');
  const [stfRole, setStfRole] = useState<StaffRole>('Cashier');
  const [stfBranchId, setStfBranchId] = useState(branches[0]?.id ?? 'br-1');
  const [stfUsername, setStfUsername] = useState('');
  const [stfPin, setStfPin] = useState('1234');
  const [stfPosAccess, setStfPosAccess] = useState(true);

  // Review reply state
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // =========================================================================
  // SUPER ADMIN SIGN IN / SIGN UP GATE
  // =========================================================================
  if (!adminProfile.signedIn) {
    return (
      <div className="min-h-full bg-[var(--ch-canvas)] flex items-center justify-center p-5">
        <div className="w-full max-w-3xl grid grid-cols-1 md:grid-cols-12 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] overflow-hidden shadow-xl">
          <div className="md:col-span-5 bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] p-6 flex flex-col justify-between">
            <div>
              <AppBrandLogo variant="onAccent" subtitle={`Super Admin · ${branches.length} Branches`} />
              <p className="text-xs opacity-85 mt-3">Headquarters Control Center · Friend of Nature</p>
            </div>
            <div className="my-6 space-y-2 text-xs">
              <p className="font-semibold opacity-95">Demo Admin Credentials:</p>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signin');
                  setAuthEmail('admin@cyclehub.in');
                  setAuthPassword('admin123');
                  setAuthError(null);
                }}
                className="w-full text-left p-3 rounded-xl bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
              >
                <p className="font-semibold text-[11px]">{adminProfile.name}</p>
                <p className="font-mono-num text-[10px] opacity-90 mt-0.5">admin@cyclehub.in · admin123</p>
                <p className="text-[10px] opacity-75 mt-1">Click to auto-fill credentials →</p>
              </button>
            </div>
            <p className="text-[10px] opacity-75">Manage catalog, brands, purchases, staff photos, POS logins & reports.</p>
          </div>

          <div className="md:col-span-7 p-6 md:p-7 flex flex-col justify-center space-y-4">
            <div className="grid grid-cols-2 p-1 rounded-xl bg-[var(--ch-surface-2)] text-xs font-semibold">
              <button
                type="button"
                onClick={() => { setAuthMode('signin'); setAuthError(null); }}
                className={`py-2 rounded-lg cursor-pointer ${authMode === 'signin' ? 'bg-[var(--ch-surface)] text-[var(--ch-text)] shadow-xs' : 'text-[var(--ch-text-muted)]'}`}
              >
                Admin Sign In
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode('signup'); setAuthError(null); }}
                className={`py-2 rounded-lg cursor-pointer ${authMode === 'signup' ? 'bg-[var(--ch-surface)] text-[var(--ch-text)] shadow-xs' : 'text-[var(--ch-text-muted)]'}`}
              >
                Admin Sign Up
              </button>
            </div>

            {authError && (
              <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-600 text-xs font-medium">{authError}</div>
            )}

            {authMode === 'signin' ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const res = signInAdmin(authEmail, authPassword);
                  if (!res.ok) setAuthError(res.error ?? 'Sign in failed');
                  else setAuthError(null);
                }}
                className="space-y-3 text-xs"
              >
                <div>
                  <label className="font-medium text-[var(--ch-text-muted)] block mb-1">Admin Email</label>
                  <input value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} type="email" placeholder="admin@cyclehub.in" required className="w-full h-10 px-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                </div>
                <div>
                  <label className="font-medium text-[var(--ch-text-muted)] block mb-1">Password</label>
                  <input value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} type="password" placeholder="••••••••" required className="w-full h-10 px-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                </div>
                <button type="submit" className="w-full h-10 rounded-xl bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] font-bold cursor-pointer">
                  Sign In to Super Admin
                </button>
                <button
                  type="button"
                  onClick={() => signInAdmin('admin@cyclehub.in', 'admin123')}
                  className="w-full h-9 rounded-xl border border-[var(--ch-border)] text-[var(--ch-text-muted)] hover:text-[var(--ch-text)] font-semibold cursor-pointer"
                >
                  Instant Demo Sign In
                </button>
              </form>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!authName.trim() || !authEmail.trim() || !authPassword.trim()) return;
                  signUpAdmin({
                    name: authName,
                    email: authEmail,
                    phone: authPhone || '+91 98400 10001',
                    designation: authDesignation,
                    companyName: authCompany,
                    password: authPassword,
                  });
                  setAdmName(authName.trim());
                  setAdmEmail(authEmail.trim());
                  setAdmPhone(authPhone.trim() || '+91 98400 10001');
                  setAdmDesignation(authDesignation);
                  setAdmCompany(authCompany);
                }}
                className="space-y-2.5 text-xs"
              >
                <div className="grid grid-cols-2 gap-2.5">
                  <input value={authName} onChange={(e) => setAuthName(e.target.value)} placeholder="Full Name *" required className="h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                  <input value={authDesignation} onChange={(e) => setAuthDesignation(e.target.value)} placeholder="Designation" className="h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                </div>
                <input value={authCompany} onChange={(e) => setAuthCompany(e.target.value)} placeholder="Company Name" className="w-full h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                <div className="grid grid-cols-2 gap-2.5">
                  <input value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} type="email" placeholder="Admin Email *" required className="h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                  <input value={authPhone} onChange={(e) => setAuthPhone(e.target.value)} placeholder="Phone" className="h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" />
                </div>
                <input value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} type="password" placeholder="Create Password *" required className="w-full h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                <button type="submit" className="w-full h-10 rounded-xl bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] font-bold cursor-pointer">
                  Create Admin Account & Enter
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  const totalSales = orders.reduce((s, o) => s + o.total, 0);
  const onlineSales = orders.filter((o) => o.channel !== 'POS').reduce((s, o) => s + o.total, 0);
  const posSales = orders.filter((o) => o.channel === 'POS').reduce((s, o) => s + o.total, 0);
  const totalPurchases = purchases.reduce((s, p) => s + p.totalCost, 0);
  const lowStockCount = products.filter((p) => p.stock <= p.lowStockThreshold).length;
  const mechanics = staff.filter((s) => s.role === 'Mechanic' || s.role === 'Branch Manager');

  const navItems: [AdminTab, string, typeof LayoutDashboard][] = [
    ['overview', t.admin.overview, LayoutDashboard],
    ['products', t.admin.products, Package],
    ['brands', t.admin.brands, Tag],
    ['stock', t.admin.stock, Boxes],
    ['purchases', t.admin.purchases, Truck],
    ['orders', t.admin.orders, ShoppingCart],
    ['shifts', language === 'ta' ? 'ஷிஃப்ட் & கேஷ்' : 'Shifts & Cash', Wallet],
    ['staff', t.admin.staff, UserCog],
    ['services', t.admin.services, Wrench],
    ['reviews', t.admin.reviews, MessageSquareHeart],
    ['reports', t.admin.reports, BarChart3],
    ['marketing', t.admin.marketing, ReceiptIndianRupee],
    ['profile', 'Profile & Settings', UserCircle],
  ];

  const visibleProducts = products.filter((p) => prodCategory === 'All' || p.category === prodCategory);
  const visibleOrders = orders.filter((o) => {
    if (orderChannel === 'All') return true;
    if (orderChannel === 'POS') return o.channel === 'POS';
    return o.channel !== 'POS';
  });
  const visibleStaff = staff.filter((st) => staffBranchFilter === 'All' || st.branchId === staffBranchFilter);
  const visibleServices = services.filter((sv) => serviceBranchFilter === 'All' || sv.branchId === serviceBranchFilter);

  return (
    <div className="min-h-full flex flex-col md:flex-row bg-[var(--ch-canvas)] text-[var(--ch-text)]">
      {/* Sidebar */}
      <aside className="md:w-56 shrink-0 bg-[var(--ch-surface)] border-b md:border-b-0 md:border-r border-[var(--ch-border)] flex flex-col">
        <div className="h-[72px] px-3.5 border-b border-[var(--ch-border)] flex items-center">
          <AppBrandLogo variant="sidebar" subtitle={`Admin · ${branches.length} Branches`} />
        </div>
        <nav className="p-2 flex md:flex-col gap-0.5 overflow-x-auto no-scrollbar flex-1">
          {navItems.map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                tab === key ? 'bg-[var(--ch-accent)] text-[var(--ch-accent-fg)]' : 'text-[var(--ch-text-muted)] hover:bg-[var(--ch-surface-2)] hover:text-[var(--ch-text)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="hidden md:flex items-center gap-2.5 p-3 border-t border-[var(--ch-border)]">
          <button type="button" onClick={() => setTab('profile')} className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer">
            <AvatarBadge name={adminProfile.name} photoUrl={adminProfile.photoUrl} size="sm" />
            <div className="min-w-0">
              <p className="text-[11px] font-bold truncate">{adminProfile.name}</p>
              <p className="text-[10px] text-[var(--ch-text-muted)] truncate">{adminProfile.designation}</p>
            </div>
          </button>
          <button type="button" onClick={signOutAdmin} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[var(--ch-text-muted)] hover:text-rose-600 cursor-pointer" title="Sign Out">
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 px-5 bg-[var(--ch-surface)] border-b border-[var(--ch-border)] flex items-center justify-between gap-4 shrink-0">
          <h1 className="font-display text-base font-bold truncate">{navItems.find((n) => n[0] === tab)?.[1]}</h1>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={() => setTab('reports')} className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--ch-border)] text-xs font-semibold hover:bg-[var(--ch-surface-2)] cursor-pointer">
              <BarChart3 className="w-3.5 h-3.5" /> Reports PDF
            </button>
            <button
              type="button"
              onClick={() => { setEditing(null); setModalOpen(true); }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Product
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-5 space-y-5">
          {tab === 'overview' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <StatCard label="Total Sales (All Channels)" value={formatINR(totalSales)} note={`Online ${formatINR(onlineSales)} · POS ${formatINR(posSales)}`} />
                <StatCard label="Supplier Purchases" value={formatINR(totalPurchases)} note={`${purchases.length} procurement bills`} />
                <StatCard label="Active Products & Brands" value={`${products.length} / ${brands.length}`} note={`${lowStockCount} low-stock alerts`} />
                <StatCard label="Staff Logins & Services" value={`${staff.length} / ${services.length}`} note={`${reviews.length} customer reviews`} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)]">
                  <div className="flex justify-between items-center mb-3">
                    <h2 className="font-display text-sm font-bold">Branches under CYCLE</h2>
                    <button type="button" onClick={() => setTab('stock')} className="text-[11px] font-semibold text-[var(--ch-accent)] cursor-pointer">Manage stock →</button>
                  </div>
                  <div className="divide-y divide-[var(--ch-border)]">
                    {branches.map((br) => {
                      const brSales = orders.filter((o) => o.branchId === br.id).reduce((s, o) => s + o.total, 0);
                      const brUnits = products.reduce((s, p) => s + (p.branchStock[br.id] ?? 0), 0);
                      return (
                        <div key={br.id} className="py-2.5 flex items-center justify-between text-xs">
                          <div>
                            <p className="font-semibold">{br.name} · <span className="text-[var(--ch-text-muted)] font-normal">{br.city}</span></p>
                            <p className="text-[10px] text-[var(--ch-text-muted)]">Mgr: {br.managerName} · {brUnits} stock units</p>
                          </div>
                          <span className="font-mono-num font-bold text-[var(--ch-accent)]">{formatINR(brSales)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)]">
                  <div className="flex justify-between items-center mb-3">
                    <h2 className="font-display text-sm font-bold">Quick actions</h2>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    {[
                      ['Create POS Staff Login', () => setTab('staff')],
                      ['Record Supplier Purchase', () => setTab('purchases')],
                      ['Transfer Branch Stock', () => setTab('stock')],
                      ['Download PDF Report', () => setTab('reports')],
                      ['Moderate Reviews', () => setTab('reviews')],
                      ['Assign Service Jobs', () => setTab('services')],
                    ].map(([label, fn]) => (
                      <button
                        key={label as string}
                        type="button"
                        onClick={fn as () => void}
                        className="p-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)] hover:border-[var(--ch-accent)] text-left font-semibold cursor-pointer transition-colors"
                      >
                        {label as string} →
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'products' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <select value={prodCategory} onChange={(e) => setProdCategory(e.target.value)} className="h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] text-xs font-medium">
                  <option value="All">All Categories ({products.length})</option>
                  {RELEASE_1_CATEGORIES.map((c) => <option key={c} value={c}>{c} ({products.filter((p) => p.category === c).length})</option>)}
                </select>
                <p className="text-xs text-[var(--ch-text-muted)]">Showing {visibleProducts.length} standard items (Baby Cradle → Adults → Accessories → Spares)</p>
              </div>

              <div className="rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[var(--ch-surface-2)] border-b border-[var(--ch-border)] text-[var(--ch-text-muted)]">
                    <tr>
                      <th className="text-left px-4 py-2.5 font-semibold">Product</th>
                      <th className="text-left px-3 py-2.5 font-semibold">Brand / Category</th>
                      <th className="text-right px-3 py-2.5 font-semibold">Cost</th>
                      <th className="text-right px-3 py-2.5 font-semibold">Selling</th>
                      <th className="text-right px-3 py-2.5 font-semibold">Total Stock</th>
                      <th className="text-right px-4 py-2.5 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--ch-border)]">
                    {visibleProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-[var(--ch-surface-2)]/40">
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-2.5 min-w-[200px]">
                            <div className="w-11 h-8 rounded overflow-hidden shrink-0 border border-[var(--ch-border)]"><SafeImage src={p.images[0]} alt={p.title} className="w-full h-full object-cover" /></div>
                            <div className="min-w-0">
                              <p className="font-semibold truncate">{p.title}</p>
                              <p className="text-[10px] font-mono-num text-[var(--ch-text-muted)]">{p.sku} · {p.condition}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-[var(--ch-text-muted)] whitespace-nowrap">{p.brand} · {p.category}</td>
                        <td className="px-3 py-2.5 text-right font-mono-num text-[var(--ch-text-muted)]">{formatINR(p.costPrice)}</td>
                        <td className="px-3 py-2.5 text-right font-mono-num font-bold">{formatINR(getFinalPrice(p.price, p.discountPercent))}</td>
                        <td className={`px-3 py-2.5 text-right font-mono-num font-bold ${p.stock <= p.lowStockThreshold ? 'text-rose-600' : ''}`}>{p.stock}</td>
                        <td className="px-4 py-2.5 text-right whitespace-nowrap">
                          <button type="button" onClick={() => { setEditing(p); setModalOpen(true); }} className="p-1.5 hover:bg-[var(--ch-surface-2)] rounded cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                          <button type="button" onClick={() => deleteProduct(p.id)} className="p-1.5 hover:bg-rose-500/15 text-rose-600 rounded cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'brands' && (
            <div className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!bName.trim()) return;
                  addBrand({ name: bName.trim(), origin: bOrigin, tagline: bTagline || 'Trusted cycling brand', accentColor: bColor, featured: true, active: true });
                  setBName(''); setBTagline('');
                }}
                className="p-4 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs items-center"
              >
                <input value={bName} onChange={(e) => setBName(e.target.value)} placeholder="New Brand Name *" required className="h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                <input value={bOrigin} onChange={(e) => setBOrigin(e.target.value)} placeholder="Origin Country" className="h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                <input value={bTagline} onChange={(e) => setBTagline(e.target.value)} placeholder="Short tagline" className="h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] sm:col-span-1" />
                <input type="color" value={bColor} onChange={(e) => setBColor(e.target.value)} className="h-9 w-full rounded-lg border border-[var(--ch-border)] cursor-pointer" />
                <button type="submit" className="h-9 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] font-semibold cursor-pointer">+ Add Brand</button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {brands.map((brd) => {
                  const count = products.filter((p) => p.brand === brd.name).length;
                  return (
                    <div key={brd.id} className="p-4 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] flex items-start gap-3 text-xs">
                      <span className="w-11 h-11 rounded-xl text-white font-display font-bold flex items-center justify-center shrink-0" style={{ backgroundColor: brd.accentColor }}>
                        {brd.name.slice(0, 2).toUpperCase()}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="font-display text-sm font-bold">{brd.name}</p>
                        <p className="text-[11px] text-[var(--ch-text-muted)]">{brd.tagline} · {brd.origin}</p>
                        <p className="text-[11px] font-semibold text-[var(--ch-accent)] mt-1">{count} products listed</p>
                        <div className="flex gap-2 mt-2">
                          <button type="button" onClick={() => toggleBrandFeatured(brd.id)} className="px-2 py-0.5 rounded border border-[var(--ch-border)] text-[10px] cursor-pointer">{brd.featured ? 'Featured' : 'Standard'}</button>
                          <button type="button" onClick={() => toggleBrandActive(brd.id)} className="px-2 py-0.5 rounded border border-[var(--ch-border)] text-[10px] cursor-pointer">{brd.active ? 'Active' : 'Hidden'}</button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'stock' && (
            <div className="space-y-4">
              {/* Add Branch + Inter-Branch Transfer */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!brName.trim() || !brCity.trim()) return;
                    addBranch({ code: `CH-${brCity.slice(0, 3).toUpperCase()}0${branches.length + 1}`, name: brName.trim(), city: brCity.trim(), address: `${brCity.trim()} Main Road`, phone: '+91 98400 00000', managerName: 'Assign Manager', hours: '10:00 AM – 9:00 PM', serviceModes: ['Shop Visit'], monthlyTarget: 400000, active: true });
                    setBrName(''); setBrCity('');
                  }}
                  className="p-4 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-2.5 text-xs"
                >
                  <p className="font-display text-xs font-bold">Add branch under CYCLE store</p>
                  <div className="flex gap-2">
                    <input value={brName} onChange={(e) => setBrName(e.target.value)} placeholder="Branch name (e.g. Velachery Hub)" className="flex-1 h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                    <input value={brCity} onChange={(e) => setBrCity(e.target.value)} placeholder="City" className="w-28 h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                    <button type="submit" className="h-9 px-3 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] font-semibold cursor-pointer">Add</button>
                  </div>
                </form>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    transferBranchStock(trProdId, trFrom, trTo, Number(trQty) || 1);
                  }}
                  className="p-4 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-2.5 text-xs"
                >
                  <p className="font-display text-xs font-bold flex items-center gap-1.5"><ArrowLeftRight className="w-3.5 h-3.5 text-[var(--ch-accent)]" /> Inter-branch stock transfer</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <select value={trProdId} onChange={(e) => setTrProdId(e.target.value)} className="h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] col-span-2">
                      {products.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                    </select>
                    <select value={trFrom} onChange={(e) => setTrFrom(e.target.value)} className="h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]">
                      {branches.map((b) => <option key={b.id} value={b.id}>From: {b.name.split(' ')[0]}</option>)}
                    </select>
                    <select value={trTo} onChange={(e) => setTrTo(e.target.value)} className="h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]">
                      {branches.map((b) => <option key={b.id} value={b.id}>To: {b.name.split(' ')[0]}</option>)}
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <input type="number" min="1" value={trQty} onChange={(e) => setTrQty(e.target.value)} className="w-24 h-8 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" />
                    <button type="submit" className="h-8 px-4 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] font-semibold cursor-pointer">Transfer Stock</button>
                  </div>
                </form>
              </div>

              {/* Branch Stock Matrix */}
              <div className="rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[var(--ch-surface-2)] border-b border-[var(--ch-border)] text-[var(--ch-text-muted)]">
                    <tr>
                      <th className="text-left px-4 py-2.5 font-semibold min-w-[200px]">Product</th>
                      {branches.map((b) => <th key={b.id} className="text-center px-2 py-2.5 font-semibold whitespace-nowrap">{b.name.split(' ')[0]}</th>)}
                      <th className="text-right px-4 py-2.5 font-semibold">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--ch-border)]">
                    {products.slice(0, 14).map((p) => (
                      <tr key={p.id}>
                        <td className="px-4 py-2 font-medium truncate max-w-[220px]">{p.title}</td>
                        {branches.map((b) => (
                          <td key={b.id} className="px-2 py-2 text-center">
                            <div className="inline-flex items-center gap-1">
                              <button type="button" onClick={() => adjustBranchStock(p.id, b.id, -1)} className="w-5 h-5 rounded border border-[var(--ch-border)] flex items-center justify-center cursor-pointer"><Minus className="w-2.5 h-2.5" /></button>
                              <span className="font-mono-num w-5 text-center font-semibold">{p.branchStock[b.id] ?? 0}</span>
                              <button type="button" onClick={() => adjustBranchStock(p.id, b.id, 1)} className="w-5 h-5 rounded border border-[var(--ch-border)] flex items-center justify-center cursor-pointer"><Plus className="w-2.5 h-2.5" /></button>
                            </div>
                          </td>
                        ))}
                        <td className={`px-4 py-2 text-right font-mono-num font-bold ${p.stock <= p.lowStockThreshold ? 'text-rose-600' : ''}`}>{p.stock}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-4 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)]">
                <p className="font-display text-xs font-bold mb-2">Recent stock movements</p>
                <div className="divide-y divide-[var(--ch-border)] text-[11px]">
                  {stockMovements.slice(0, 6).map((m) => (
                    <div key={m.id} className="py-1.5 flex justify-between gap-2">
                      <span><strong>{m.type}</strong> · {m.productTitle} ({m.branchName})</span>
                      <span className={`font-mono-num font-bold ${m.qtyChange >= 0 ? 'text-[var(--ch-accent)]' : 'text-rose-600'}`}>{m.qtyChange >= 0 ? `+${m.qtyChange}` : m.qtyChange}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'purchases' && (
            <div className="space-y-4">
              {/* Record New Purchase from Supplier */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  recordPurchase({
                    invoiceNumber: purInv.trim() || `INV-${Date.now().toString().slice(-4)}`,
                    supplierId: purSupId,
                    branchId: purBranchId,
                    productId: purProdId,
                    qty: Math.max(1, Number(purQty) || 1),
                    unitCost: Math.max(10, Number(purCost) || 1000),
                    paymentStatus: 'Paid',
                    receivedDate: new Date().toISOString().slice(0, 10),
                  });
                  setPurInv(`INV-${Math.floor(1000 + Math.random() * 8999)}`);
                }}
                className="p-4 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-3 text-xs"
              >
                <p className="font-display text-sm font-bold">Record new supplier purchase (Auto-adds branch stock)</p>
                <div className="grid grid-cols-2 lg:grid-cols-6 gap-2.5">
                  <input value={purInv} onChange={(e) => setPurInv(e.target.value)} placeholder="Invoice #" className="h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" />
                  <select value={purSupId} onChange={(e) => setPurSupId(e.target.value)} className="h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]">
                    {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                  <select value={purBranchId} onChange={(e) => setPurBranchId(e.target.value)} className="h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]">
                    {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                  <select value={purProdId} onChange={(e) => setPurProdId(e.target.value)} className="h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]">
                    {products.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                  </select>
                  <div className="flex gap-1.5">
                    <input type="number" min="1" value={purQty} onChange={(e) => setPurQty(e.target.value)} placeholder="Qty" className="w-16 h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" />
                    <input type="number" value={purCost} onChange={(e) => setPurCost(e.target.value)} placeholder="Cost" className="flex-1 h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" />
                  </div>
                  <button type="submit" className="h-9 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] font-semibold cursor-pointer">+ Save Purchase</button>
                </div>
              </form>

              <div className="rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[var(--ch-surface-2)] border-b border-[var(--ch-border)] text-[var(--ch-text-muted)]">
                    <tr>
                      <th className="text-left px-4 py-2.5">Invoice</th>
                      <th className="text-left px-3 py-2.5">Supplier (Bought From)</th>
                      <th className="text-left px-3 py-2.5">Product Bought</th>
                      <th className="text-left px-3 py-2.5">Branch</th>
                      <th className="text-right px-3 py-2.5">Qty × Cost</th>
                      <th className="text-right px-4 py-2.5">Total (incl. GST)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--ch-border)]">
                    {purchases.map((p) => (
                      <tr key={p.id}>
                        <td className="px-4 py-2.5 font-mono-num font-bold">{p.invoiceNumber}</td>
                        <td className="px-3 py-2.5 font-medium">{p.supplierName}</td>
                        <td className="px-3 py-2.5 text-[var(--ch-text-muted)]">{p.productTitle}</td>
                        <td className="px-3 py-2.5 text-[var(--ch-text-muted)]">{p.branchName}</td>
                        <td className="px-3 py-2.5 text-right font-mono-num">{p.qty} × {formatINR(p.unitCost)}</td>
                        <td className="px-4 py-2.5 text-right font-mono-num font-bold text-[var(--ch-accent)]">{formatINR(p.totalCost)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!supName.trim()) return;
                  addSupplier({ name: supName.trim(), contactPerson: 'Sales Desk', phone: '+91 98400 00000', email: 'sales@supplier.in', city: supCity, gstNumber: '33AABCS1234F1Z2', category: 'Cycles & Spares' });
                  setSupName('');
                }}
                className="p-4 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] flex flex-wrap gap-2 items-center text-xs"
              >
                <span className="font-semibold">Registered Suppliers ({suppliers.length}):</span>
                <input value={supName} onChange={(e) => setSupName(e.target.value)} placeholder="Add new supplier..." className="h-8 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] ml-auto" />
                <input value={supCity} onChange={(e) => setSupCity(e.target.value)} placeholder="City" className="w-24 h-8 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                <button type="submit" className="h-8 px-3 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] font-semibold cursor-pointer">Add Supplier</button>
              </form>
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <StatCard label="All Orders" value={formatINR(totalSales)} note={`${orders.length} total`} />
                <StatCard label="Online (Web & Mobile)" value={formatINR(onlineSales)} note={`${orders.filter((o) => o.channel !== 'POS').length} orders`} />
                <StatCard label="Offline Branch POS" value={formatINR(posSales)} note={`${orders.filter((o) => o.channel === 'POS').length} counter bills`} />
              </div>

              <div className="flex gap-1 p-1 rounded-lg bg-[var(--ch-surface)] border border-[var(--ch-border)] w-fit">
                {(['All', 'Online', 'POS'] as const).map((c) => (
                  <button key={c} type="button" onClick={() => setOrderChannel(c)} className={`px-3.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${orderChannel === c ? 'bg-[var(--ch-accent)] text-[var(--ch-accent-fg)]' : 'text-[var(--ch-text-muted)]'}`}>
                    {c === 'POS' ? 'Offline POS' : c}
                  </button>
                ))}
              </div>

              <div className="rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[var(--ch-surface-2)] border-b border-[var(--ch-border)] text-[var(--ch-text-muted)]">
                    <tr>
                      <th className="text-left px-4 py-2.5">Order ID</th>
                      <th className="text-left px-3 py-2.5">Customer / Cashier</th>
                      <th className="text-left px-3 py-2.5">Branch</th>
                      <th className="text-left px-3 py-2.5">Channel</th>
                      <th className="text-left px-3 py-2.5">Rating</th>
                      <th className="text-right px-3 py-2.5">Total</th>
                      <th className="text-left px-4 py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--ch-border)]">
                    {visibleOrders.map((o) => {
                      const ordRev = reviews.find((r) => r.orderId === o.id);
                      return (
                        <tr key={o.id}>
                          <td className="px-4 py-2.5 font-mono-num font-bold">{o.id}</td>
                          <td className="px-3 py-2.5">{o.customerName}{o.cashierName ? ` · POS: ${o.cashierName}` : ''}</td>
                          <td className="px-3 py-2.5 text-[var(--ch-text-muted)]">{o.branchName}</td>
                          <td className="px-3 py-2.5 font-medium">{o.channel} · {o.paymentMethod}</td>
                          <td className="px-3 py-2.5">
                            {ordRev ? (
                              <span
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-400 font-mono-num font-bold text-[10px]"
                                title={ordRev.title}
                              >
                                <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                                {ordRev.rating}.0
                              </span>
                            ) : (
                              <span className="text-[10px] text-[var(--ch-text-muted)]">—</span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono-num font-bold">{formatINR(o.total)}</td>
                          <td className="px-4 py-2.5">
                            <select value={o.status} onChange={(e) => updateOrderStatus(o.id, e.target.value as OrderStatus)} className="h-7 px-2 rounded border border-[var(--ch-border)] bg-[var(--ch-canvas)] text-xs">
                              {['Order Created', 'Accepted', 'Packed', 'Dispatched', 'Delivered', 'Cancelled'].map((st) => <option key={st} value={st}>{st}</option>)}
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'shifts' && (() => {
            const openShifts = posShifts.filter((sh) => sh.status === 'Open');
            const closedShifts = posShifts.filter((sh) => sh.status === 'Closed');
            const totalCashCollected = posShifts.reduce((s, sh) => s + sh.cashSales, 0);
            const netVariance = closedShifts.reduce((s, sh) => s + (sh.variance ?? 0), 0);
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <StatCard label="Active Open Shifts" value={String(openShifts.length)} note="Live POS counters" />
                  <StatCard label="Completed Handovers" value={String(closedShifts.length)} note="Logged shift closes" />
                  <StatCard label="Shift Cash Sales" value={formatINR(totalCashCollected)} note="Cash + Split cash parts" />
                  <StatCard
                    label="Net Handover Variance"
                    value={`${netVariance > 0 ? '+' : netVariance < 0 ? '-' : ''}${formatINR(Math.abs(netVariance))}`}
                    note={netVariance === 0 ? 'Balanced (சமம்)' : netVariance > 0 ? 'Surplus (அதிகம்)' : 'Shortage (குறைவு)'}
                  />
                </div>

                {/* Current Counter Handover Balance by Branch */}
                <div className="p-4 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)]">
                  <p className="font-display text-xs font-bold mb-2.5">Latest Counter Cash by Branch (Next Shift Opening Balance)</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                    {branches.map((br) => (
                      <div key={br.id} className="p-2.5 rounded-lg bg-[var(--ch-canvas)] border border-[var(--ch-border)]">
                        <p className="text-[10px] text-[var(--ch-text-muted)] truncate">{br.name}</p>
                        <p className="font-mono-num text-sm font-bold text-[var(--ch-accent)] mt-0.5">
                          {formatINR(lastHandoverByBranch[br.id] ?? 0)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Full Shift & Cash Handover Ledger */}
                <div className="rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-[var(--ch-surface-2)] border-b border-[var(--ch-border)] text-[var(--ch-text-muted)]">
                      <tr>
                        <th className="text-left px-4 py-2.5">Shift / Staff</th>
                        <th className="text-left px-3 py-2.5">Branch &amp; Time</th>
                        <th className="text-right px-3 py-2.5">Prev / Open</th>
                        <th className="text-right px-3 py-2.5">Cash Sales</th>
                        <th className="text-right px-3 py-2.5">Expected</th>
                        <th className="text-right px-3 py-2.5">Counted</th>
                        <th className="text-left px-4 py-2.5">Status / Variance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--ch-border)]">
                      {posShifts.map((sh) => {
                        const isOpen = sh.status === 'Open';
                        const varAmt = sh.variance ?? 0;
                        const varCls =
                          sh.varianceStatus === 'Matched'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                            : sh.varianceStatus === 'Surplus'
                              ? 'bg-sky-500/15 text-sky-700 dark:text-sky-400'
                              : 'bg-rose-500/15 text-rose-700 dark:text-rose-400';
                        return (
                          <tr key={sh.id}>
                            <td className="px-4 py-2.5">
                              <p className="font-mono-num font-bold">{sh.id}</p>
                              <p className="text-[11px] text-[var(--ch-text-muted)]">{sh.staffName} · {sh.billsCount} bills</p>
                            </td>
                            <td className="px-3 py-2.5 text-[11px]">
                              <p className="font-medium">{sh.branchName}</p>
                              <p className="text-[10px] font-mono-num text-[var(--ch-text-muted)]">
                                {sh.openedAt}{sh.closedAt ? ` → ${sh.closedAt}` : ' (Live)'}
                              </p>
                              {sh.handoverNote && (
                                <p className="text-[10px] text-[var(--ch-text-muted)] italic mt-0.5 max-w-[220px] truncate">
                                  &ldquo;{sh.handoverNote}&rdquo;
                                </p>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono-num whitespace-nowrap">
                              <p className="font-semibold">{formatINR(sh.openingCash)}</p>
                              <p className="text-[10px] text-[var(--ch-text-muted)]">prev {formatINR(sh.previousHandoverCash)}</p>
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono-num font-semibold text-[var(--ch-accent)] whitespace-nowrap">
                              +{formatINR(sh.cashSales)}
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono-num font-bold whitespace-nowrap">
                              {formatINR(sh.expectedClosingCash)}
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono-num font-bold whitespace-nowrap">
                              {typeof sh.countedCash === 'number' ? formatINR(sh.countedCash) : '—'}
                            </td>
                            <td className="px-4 py-2.5 whitespace-nowrap">
                              {isOpen ? (
                                <span className="inline-flex px-2 py-0.5 rounded bg-[var(--ch-accent-soft)] text-[var(--ch-accent)] text-[10px] font-bold">
                                  Open Shift
                                </span>
                              ) : (
                                <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold font-mono-num ${varCls}`}>
                                  {sh.varianceStatus}
                                  {varAmt !== 0 ? ` (${varAmt > 0 ? '+' : '-'}${formatINR(Math.abs(varAmt))})` : ''}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}

          {tab === 'staff' && (
            <div className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!stfName.trim() || !stfUsername.trim() || !stfPin.trim()) return;
                  addStaff({
                    name: stfName.trim(),
                    photoUrl: stfPhotoUrl,
                    phone: stfPhone.trim(),
                    email: `${stfUsername.trim()}@cyclehub.in`,
                    role: stfRole,
                    branchId: stfBranchId,
                    username: stfUsername.trim().toLowerCase(),
                    pin: stfPin.trim(),
                    posAccess: stfPosAccess,
                    active: true,
                  });
                  setStfName('');
                  setStfUsername('');
                  setStfPhotoUrl(undefined);
                }}
                className="p-4 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-3 text-xs"
              >
                <div className="flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[var(--ch-accent)]" />
                  <h2 className="font-display text-sm font-bold">Create Staff Photo, Profile & POS Login</h2>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <AvatarBadge name={stfName || 'New Staff'} photoUrl={stfPhotoUrl} size="lg" />
                      <button
                        type="button"
                        onClick={() => staffPhotoRef.current?.click()}
                        className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] border-2 border-[var(--ch-surface)] flex items-center justify-center cursor-pointer"
                        title="Upload staff photo"
                      >
                        <Camera className="w-3 h-3" />
                      </button>
                      <input
                        ref={staffPhotoRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const dataUrl = await compressImageFile(file, 320);
                          setStfPhotoUrl(dataUrl);
                        }}
                      />
                    </div>
                    <div className="text-[11px]">
                      <button
                        type="button"
                        onClick={() => staffPhotoRef.current?.click()}
                        className="font-semibold text-[var(--ch-accent)] hover:underline cursor-pointer"
                      >
                        {stfPhotoUrl ? 'Change Staff Photo' : 'Upload Staff Photo'}
                      </button>
                      <p className="text-[10px] text-[var(--ch-text-muted)]">Shown in POS Login & Service Jobs</p>
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2 text-[11px] cursor-pointer ml-auto">
                    <input type="checkbox" checked={stfPosAccess} onChange={(e) => setStfPosAccess(e.target.checked)} />
                    <span>Allow POS Billing Login</span>
                  </label>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-6 gap-2.5">
                  <input value={stfName} onChange={(e) => setStfName(e.target.value)} placeholder="Staff full name *" required className="h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                  <input value={stfPhone} onChange={(e) => setStfPhone(e.target.value)} placeholder="Phone number" className="h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" />
                  <select value={stfRole} onChange={(e) => setStfRole(e.target.value as StaffRole)} className="h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]">
                    {(['Cashier', 'Branch Manager', 'Sales Executive', 'Mechanic', 'Inventory Staff', 'Delivery Staff'] as StaffRole[]).map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <select value={stfBranchId} onChange={(e) => setStfBranchId(e.target.value)} className="h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]">
                    {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                  <input value={stfUsername} onChange={(e) => setStfUsername(e.target.value)} placeholder="Username *" required className="h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" />
                  <div className="flex gap-1.5">
                    <input value={stfPin} onChange={(e) => setStfPin(e.target.value)} placeholder="PIN *" required className="w-16 h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" />
                    <button type="submit" className="flex-1 h-9 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] font-semibold cursor-pointer">+ Add</button>
                  </div>
                </div>
              </form>

              {/* Branch-wise Staff Filter Bar */}
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                <button
                  type="button"
                  onClick={() => setStaffBranchFilter('All')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    staffBranchFilter === 'All' ? 'bg-[var(--ch-accent)] text-[var(--ch-accent-fg)]' : 'bg-[var(--ch-surface)] border border-[var(--ch-border)] text-[var(--ch-text-muted)]'
                  }`}
                >
                  All Branches ({staff.length})
                </button>
                {branches.map((b) => {
                  const cnt = staff.filter((st) => st.branchId === b.id).length;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setStaffBranchFilter(b.id)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                        staffBranchFilter === b.id ? 'bg-[var(--ch-accent)] text-[var(--ch-accent-fg)]' : 'bg-[var(--ch-surface)] border border-[var(--ch-border)] text-[var(--ch-text-muted)]'
                      }`}
                    >
                      {b.name.split(' ')[0]} ({cnt})
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[var(--ch-surface-2)] border-b border-[var(--ch-border)] text-[var(--ch-text-muted)]">
                    <tr>
                      <th className="text-left px-4 py-2.5">Staff Member</th>
                      <th className="text-left px-3 py-2.5">Role & Branch</th>
                      <th className="text-left px-3 py-2.5">POS Username</th>
                      <th className="text-left px-3 py-2.5">PIN</th>
                      <th className="text-right px-4 py-2.5">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--ch-border)]">
                    {visibleStaff.map((st) => (
                      <tr key={st.id}>
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-2.5">
                            <label className="relative cursor-pointer group" title="Click to update photo">
                              <AvatarBadge name={st.name} photoUrl={st.photoUrl} size="md" />
                              <span className="absolute inset-0 rounded-full bg-black/45 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                                <Camera className="w-3.5 h-3.5" />
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  const dataUrl = await compressImageFile(file, 320);
                                  updateStaffProfile(st.id, { photoUrl: dataUrl });
                                }}
                              />
                            </label>
                            <div>
                              <p className="font-semibold">{st.name}</p>
                              <p className="text-[10px] text-[var(--ch-text-muted)]">{st.staffCode} · {st.phone}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-[var(--ch-text-muted)]">{st.role} · {st.branchName}</td>
                        <td className="px-3 py-2.5 font-mono-num font-bold text-[var(--ch-accent)]">{st.username}</td>
                        <td className="px-3 py-2.5 font-mono-num">{st.pin}</td>
                        <td className="px-4 py-2.5 text-right whitespace-nowrap">
                          <button type="button" onClick={() => showToast(`Login copied: ${st.username} / PIN ${st.pin}`)} className="px-2 py-1 rounded border border-[var(--ch-border)] text-[10px] mr-1.5 cursor-pointer">Copy</button>
                          <button type="button" onClick={() => toggleStaffActive(st.id)} className={`px-2 py-1 rounded text-[10px] font-semibold cursor-pointer ${st.active ? 'bg-[var(--ch-accent-soft)] text-[var(--ch-accent)]' : 'bg-rose-500/10 text-rose-600'}`}>
                            {st.active ? 'Active' : 'Disabled'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'services' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-[var(--ch-text-muted)]">Assign customer service bookings to specific mechanics branch-wise.</p>
                <select value={serviceBranchFilter} onChange={(e) => setServiceBranchFilter(e.target.value)} className="h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] text-xs font-medium">
                  <option value="All">All Branches ({services.length})</option>
                  {branches.map((b) => <option key={b.id} value={b.id}>{b.name} ({services.filter((sv) => sv.branchId === b.id).length})</option>)}
                </select>
              </div>
              <div className="rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[var(--ch-surface-2)] border-b border-[var(--ch-border)] text-[var(--ch-text-muted)]">
                    <tr>
                      <th className="text-left px-4 py-2.5">Job & Customer</th>
                      <th className="text-left px-3 py-2.5">Service & Branch</th>
                      <th className="text-left px-3 py-2.5">Assigned Staff</th>
                      <th className="text-left px-3 py-2.5">Status</th>
                      <th className="text-right px-4 py-2.5">Estimate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--ch-border)]">
                    {visibleServices.map((s) => {
                      const assigned = staff.find((st) => st.id === s.mechanicId);
                      return (
                        <tr key={s.id}>
                          <td className="px-4 py-3">
                            <p className="font-semibold">{s.id} · {s.bicycleName}</p>
                            <p className="text-[10px] text-[var(--ch-text-muted)]">{s.customerName} · {s.mode}</p>
                          </td>
                          <td className="px-3 py-3">
                            <p>{s.serviceType}</p>
                            <p className="text-[10px] text-[var(--ch-text-muted)]">{s.branchName} · {s.preferredSlot}</p>
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-2">
                              {assigned && <AvatarBadge name={assigned.name} photoUrl={assigned.photoUrl} size="xs" />}
                              <select
                                value={s.mechanicId ?? ''}
                                onChange={(e) => {
                                  const mech = staff.find((st) => st.id === e.target.value);
                                  updateServiceJob(s.id, { mechanicId: mech?.id, mechanicName: mech?.name, status: 'Mechanic Assigned' });
                                }}
                                className="h-7 px-2 rounded border border-[var(--ch-border)] bg-[var(--ch-canvas)] text-xs"
                              >
                                <option value="">Assign staff...</option>
                                {mechanics.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.branchName.split(' ')[0]})</option>)}
                              </select>
                            </div>
                          </td>
                          <td className="px-3 py-3">
                            <select value={s.status} onChange={(e) => updateServiceJob(s.id, { status: e.target.value as ServiceStatus })} className="h-7 px-2 rounded border border-[var(--ch-border)] bg-[var(--ch-canvas)] text-xs">
                              {['Requested', 'Confirmed', 'Mechanic Assigned', 'Inspection', 'Repair in Progress', 'Ready for Delivery', 'Completed'].map((st) => <option key={st} value={st}>{st}</option>)}
                            </select>
                          </td>
                          <td className="px-4 py-3 text-right font-mono-num font-bold">{formatINR(s.estimateAmount)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'reviews' && (
            <div className="space-y-3">
              {reviews.map((rev) => (
                <div key={rev.id} className="p-4 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex text-amber-500">
                        {Array.from({ length: rev.rating }).map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />)}
                      </span>
                      <span className="font-bold">{rev.title}</span>
                      {rev.orderId && (
                        <span className="font-mono-num text-[10px] font-bold px-2 py-0.5 rounded bg-[var(--ch-accent-soft)] text-[var(--ch-accent)]">
                          Order #{rev.orderId}
                        </span>
                      )}
                      <span className="text-[var(--ch-text-muted)]">· {rev.customerName} ({rev.type})</span>
                    </div>
                    <div className="flex gap-1.5">
                      <button type="button" onClick={() => updateReviewStatus(rev.id, 'Published')} className={`px-2.5 py-1 rounded text-[10px] font-semibold cursor-pointer ${rev.status === 'Published' ? 'bg-[var(--ch-accent)] text-[var(--ch-accent-fg)]' : 'border border-[var(--ch-border)]'}`}>Publish</button>
                      <button type="button" onClick={() => updateReviewStatus(rev.id, 'Hidden')} className={`px-2.5 py-1 rounded text-[10px] font-semibold cursor-pointer ${rev.status === 'Hidden' ? 'bg-rose-600 text-white' : 'border border-[var(--ch-border)]'}`}>Hide</button>
                    </div>
                  </div>
                  <p className="text-[var(--ch-text-muted)]">{rev.comment}</p>
                  <p className="text-[10px] text-[var(--ch-accent)]">Product/Service: {rev.productTitle} · {rev.createdAt}</p>
                  {rev.adminReply && <p className="p-2 rounded-lg bg-[var(--ch-surface-2)] text-[11px]"><strong>Admin Reply:</strong> {rev.adminReply}</p>}
                  <div className="flex gap-2 pt-1">
                    <input
                      value={replyDrafts[rev.id] ?? ''}
                      onChange={(e) => setReplyDrafts((p) => ({ ...p, [rev.id]: e.target.value }))}
                      placeholder="Write official reply to customer..."
                      className="flex-1 h-8 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const text = replyDrafts[rev.id]?.trim();
                        if (!text) return;
                        updateReviewStatus(rev.id, 'Published', text);
                        setReplyDrafts((p) => ({ ...p, [rev.id]: '' }));
                      }}
                      className="h-8 px-3 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] font-semibold cursor-pointer"
                    >
                      Reply
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'reports' && <AdminReportsTab />}

          {tab === 'marketing' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-2.5">
                <h2 className="font-display text-sm font-bold">Active Coupons</h2>
                {coupons.map((c) => (
                  <div key={c.code} className="flex items-center justify-between py-2 border-b border-[var(--ch-border)] last:border-0">
                    <div>
                      <p className="font-mono-num font-bold text-[var(--ch-accent)]">{c.code}</p>
                      <p className="text-[11px] text-[var(--ch-text-muted)]">{c.title} · {c.usedCount} used</p>
                    </div>
                    <button type="button" onClick={() => toggleCoupon(c.code)} className="px-2.5 py-1 rounded border border-[var(--ch-border)] font-semibold cursor-pointer">{c.active ? 'Active' : 'Paused'}</button>
                  </div>
                ))}
              </div>
              <div className="p-4 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-2.5">
                <h2 className="font-display text-sm font-bold">Support Tickets</h2>
                {complaints.map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-2 py-2 border-b border-[var(--ch-border)] last:border-0">
                    <div>
                      <p className="font-semibold">{c.subject}</p>
                      <p className="text-[11px] text-[var(--ch-text-muted)]">{c.customerName} · {c.branchName}</p>
                    </div>
                    {c.status !== 'Resolved' ? (
                      <button type="button" onClick={() => resolveComplaint(c.id)} className="px-2.5 py-1 rounded bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] font-semibold cursor-pointer inline-flex items-center gap-1"><Check className="w-3 h-3" /> Resolve</button>
                    ) : <span className="text-[var(--ch-accent)] font-semibold">Resolved</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
          {tab === 'profile' && (
            <div className="max-w-3xl grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-4 p-5 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] flex flex-col items-center text-center gap-3">
                <div className="relative">
                  <AvatarBadge name={adminProfile.name} photoUrl={adminProfile.photoUrl} size="xl" />
                  <button
                    type="button"
                    onClick={() => adminPhotoRef.current?.click()}
                    className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] border-2 border-[var(--ch-surface)] flex items-center justify-center shadow cursor-pointer"
                    title="Upload admin photo"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                  <input
                    ref={adminPhotoRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const dataUrl = await compressImageFile(file, 360);
                      updateAdminProfile({ photoUrl: dataUrl });
                    }}
                  />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold">{adminProfile.name}</h2>
                  <p className="text-xs text-[var(--ch-accent)] font-semibold">{adminProfile.designation}</p>
                  <p className="text-[11px] text-[var(--ch-text-muted)]">{adminProfile.companyName}</p>
                </div>
                <div className="w-full pt-3 border-t border-[var(--ch-border)] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--ch-text-muted)]">Language</span>
                    <div className="flex gap-1 p-0.5 rounded-lg bg-[var(--ch-surface-2)]">
                      {(['en', 'ta'] as const).map((lng) => (
                        <button key={lng} type="button" onClick={() => setLanguage(lng)} className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${language === lng ? 'bg-[var(--ch-accent)] text-[var(--ch-accent-fg)]' : 'text-[var(--ch-text-muted)]'}`}>
                          {lng === 'en' ? 'EN' : 'தமிழ்'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={resetDemoData}
                    className="w-full h-9 rounded-lg border border-[var(--ch-border)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[var(--ch-surface-2)] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
                  </button>
                  <button
                    type="button"
                    onClick={signOutAdmin}
                    className="w-full h-9 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-600 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Sign Out Admin
                  </button>
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateAdminProfile({
                    name: admName.trim() || adminProfile.name,
                    email: admEmail.trim() || adminProfile.email,
                    phone: admPhone.trim(),
                    designation: admDesignation.trim(),
                    companyName: admCompany.trim(),
                  });
                }}
                className="lg:col-span-8 p-5 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-4 text-xs"
              >
                <div>
                  <h2 className="font-display text-base font-bold">Admin Profile & Alerts</h2>
                  <p className="text-[var(--ch-text-muted)]">Update executive profile, company details, and store monitoring preferences.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[var(--ch-text-muted)] block mb-1">Full Name</label>
                    <input value={admName} onChange={(e) => setAdmName(e.target.value)} required className="w-full h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                  </div>
                  <div>
                    <label className="text-[var(--ch-text-muted)] block mb-1">Designation</label>
                    <input value={admDesignation} onChange={(e) => setAdmDesignation(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                  </div>
                  <div>
                    <label className="text-[var(--ch-text-muted)] block mb-1">Admin Email</label>
                    <input value={admEmail} onChange={(e) => setAdmEmail(e.target.value)} type="email" required className="w-full h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                  </div>
                  <div>
                    <label className="text-[var(--ch-text-muted)] block mb-1">Phone Number</label>
                    <input value={admPhone} onChange={(e) => setAdmPhone(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" />
                  </div>
                </div>
                <div>
                  <label className="text-[var(--ch-text-muted)] block mb-1">Company / Entity Name</label>
                  <input value={admCompany} onChange={(e) => setAdmCompany(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                </div>
                <div className="space-y-2 pt-2 border-t border-[var(--ch-border)]">
                  <label className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--ch-canvas)] border border-[var(--ch-border)] cursor-pointer">
                    <span>Low-stock alerts across branches</span>
                    <input type="checkbox" checked={adminProfile.notifyLowStock} onChange={(e) => updateAdminProfile({ notifyLowStock: e.target.checked })} />
                  </label>
                  <label className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--ch-canvas)] border border-[var(--ch-border)] cursor-pointer">
                    <span>New customer reviews & complaints alerts</span>
                    <input type="checkbox" checked={adminProfile.notifyReviews} onChange={(e) => updateAdminProfile({ notifyReviews: e.target.checked })} />
                  </label>
                </div>
                <button type="submit" className="h-10 px-6 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] font-bold inline-flex items-center gap-1.5 cursor-pointer">
                  <Check className="w-4 h-4" /> Save Admin Settings
                </button>
              </form>
            </div>
          )}
        </main>
        <footer className="border-t border-[var(--ch-border)] bg-[var(--ch-surface)] px-5 py-3">
          <FutureFusionBadge variant="compact" />
        </footer>
      </div>

      {modalOpen && (
        <ProductFormModal
          initial={editing}
          brands={brands}
          branches={branches}
          onClose={() => { setModalOpen(false); setEditing(null); }}
          onSave={(product) => {
            if (editing) updateProduct(product, 'Super Admin');
            else addProduct(product, 'Super Admin');
            setModalOpen(false);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function StatCard({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="p-4 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)]">
      <p className="text-[11px] text-[var(--ch-text-muted)]">{label}</p>
      <p className="font-display text-xl font-bold tabular-nums mt-1">{value}</p>
      <p className="text-[10px] text-[var(--ch-accent)] mt-0.5 truncate">{note}</p>
    </div>
  );
}
