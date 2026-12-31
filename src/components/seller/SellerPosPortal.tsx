import { useMemo, useRef, useState } from 'react';
import {
  Banknote,
  Barcode,
  Boxes,
  Camera,
  Check,
  Clock,
  CreditCard,
  KeyRound,
  LogOut,
  Minus,
  PauseCircle,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Send,
  ShoppingBag,
  Trash2,
  UserCircle,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { useCycleHub } from '../../context/CycleHubContext';
import { CycleCategory, Order, OrderStatus, Product, ServiceStatus } from '../../types/cyclehub';
import { AppBrandLogo } from '../shared/AppBrandLogo';
import { AvatarBadge } from '../shared/AvatarBadge';
import { FutureFusionBadge } from '../shared/FutureFusionBrand';
import { SafeImage } from '../shared/SafeImage';
import { compressImageFile, formatINR, getFinalPrice } from '../shared/format';

type PosTab = 'billing' | 'stock' | 'orders' | 'workshop' | 'profile';

export function SellerPosPortal() {
  const {
    staff,
    branches,
    products,
    orders,
    services,
    heldBills,
    activePosStaffId,
    posShifts,
    activePosShiftId,
    lastHandoverByBranch,
    loginPosStaff,
    ensureActivePosShift,
    closePosShiftAndSignOut,
    updateStaffProfile,
    adjustBranchStock,
    placeOrder,
    updateOrderStatus,
    updateServiceJob,
    holdPosBill,
    removeHeldPosBill,
    showToast,
  } = useCycleHub();

  // Login form state
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [openingCashInput, setOpeningCashInput] = useState('');
  const [openingCashEdited, setOpeningCashEdited] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Active logged-in staff, branch & live shift
  const activeStaff = staff.find((s) => s.id === activePosStaffId && s.active && s.posAccess) ?? null;
  const branch = branches.find((b) => b.id === activeStaff?.branchId) ?? branches[0];
  const activeShift = activeStaff
    ? posShifts.find((sh) => sh.status === 'Open' && (sh.id === activePosShiftId || sh.staffId === activeStaff.id)) ?? null
    : null;
  const liveDrawerCash = activeShift
    ? activeShift.expectedClosingCash
    : Math.max(0, Math.round(lastHandoverByBranch[branch.id] ?? 0));

  // Handover modal state
  const [handoverOpen, setHandoverOpen] = useState(false);
  const [countedCashInput, setCountedCashInput] = useState('');
  const [handoverNote, setHandoverNote] = useState('');

  // Register state
  const [tab, setTab] = useState<PosTab>('billing');
  const [catFilter, setCatFilter] = useState<CycleCategory | 'All'>('All');
  const [search, setSearch] = useState('');
  const [billItems, setBillItems] = useState<{ productId: string; qty: number }[]>([
    { productId: products[3]?.id ?? 'prod-kd-1', qty: 1 },
  ]);
  const [custName, setCustName] = useState('Walk-in Customer');
  const [custPhone, setCustPhone] = useState('+91 98400 12345');
  const [discountInput, setDiscountInput] = useState('0');
  const [payMethod, setPayMethod] = useState<'UPI' | 'Cash' | 'Online Card' | 'Split Tender'>('UPI');
  const [cashTendered, setCashTendered] = useState('');
  const [splitCashInput, setSplitCashInput] = useState('');
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);

  // Staff Profile Edit State
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [profName, setProfName] = useState('');
  const [profPhone, setProfPhone] = useState('');
  const [profEmail, setProfEmail] = useState('');
  const [profPin, setProfPin] = useState('');
  const [profPhoto, setProfPhoto] = useState<string | undefined>(undefined);
  const [profEditingForId, setProfEditingForId] = useState<string | null>(null);

  if (activeStaff && profEditingForId !== activeStaff.id) {
    setProfEditingForId(activeStaff.id);
    setProfName(activeStaff.name);
    setProfPhone(activeStaff.phone);
    setProfEmail(activeStaff.email);
    setProfPin(activeStaff.pin);
    setProfPhoto(activeStaff.photoUrl);
  }

  const posProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== 'All' && p.category !== catFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
    });
  }, [products, catFilter, search]);

  const resolvedBill = billItems
    .map((bi) => {
      const product = products.find((p) => p.id === bi.productId);
      return product ? { ...bi, product } : null;
    })
    .filter((x): x is { productId: string; qty: number; product: Product } => x !== null);

  const subtotal = resolvedBill.reduce((s, r) => s + getFinalPrice(r.product.price, r.product.discountPercent) * r.qty, 0);
  const discount = Math.min(subtotal, Math.max(0, Number(discountInput) || 0));
  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * 0.12);
  const total = taxable + tax;
  const changeDue = payMethod === 'Cash' && Number(cashTendered) > total ? Number(cashTendered) - total : 0;

  // =========================================================================
  // STAFF POS LOGIN GATE (Uses real credentials + photos from Super Admin!)
  // =========================================================================
  if (!activeStaff) {
    const eligibleStaff = staff.filter((s) => s.active && s.posAccess);
    const matchedPreviewStaff =
      eligibleStaff.find((s) => s.username.toLowerCase() === username.trim().toLowerCase()) ?? eligibleStaff[0];
    const previewBranch = branches.find((b) => b.id === matchedPreviewStaff?.branchId) ?? branches[0];
    const prevHandoverCash = Math.max(0, Math.round(lastHandoverByBranch[previewBranch.id] ?? 0));
    const effectiveOpeningValue = openingCashEdited ? openingCashInput : String(prevHandoverCash);
    const lastBranchShift = posShifts.find((sh) => sh.branchId === previewBranch.id && sh.status === 'Closed');

    return (
      <div className="min-h-full bg-[var(--ch-canvas)] flex items-center justify-center p-5">
        <div className="w-full max-w-3xl grid grid-cols-1 md:grid-cols-12 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] overflow-hidden shadow-xl">
          {/* Left brand panel */}
          <div className="md:col-span-5 bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] p-5 flex flex-col justify-between">
            <div>
              <AppBrandLogo variant="onAccent" subtitle="Touch POS · Friend of Nature" />
              <p className="text-xs opacity-85 mt-3">Branch Billing &amp; Cash Shift Console</p>
            </div>
            <div className="my-5 space-y-2 text-xs">
              <p className="font-semibold opacity-95">Quick demo staff logins:</p>
              <div className="space-y-1.5 max-h-[260px] overflow-y-auto frame-scroll pr-1">
                {eligibleStaff.slice(0, 6).map((st) => {
                  const stPrevCash = Math.max(0, Math.round(lastHandoverByBranch[st.branchId] ?? 0));
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setUsername(st.username);
                        setPin(st.pin);
                        setOpeningCashInput(String(stPrevCash));
                        setOpeningCashEdited(false);
                        setLoginError(null);
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 transition-colors cursor-pointer flex items-center gap-2.5"
                    >
                      <AvatarBadge
                        name={st.name}
                        photoUrl={st.photoUrl}
                        size="sm"
                        className="border-white/30 bg-white/20 text-white"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-[11px] truncate">{st.name} · {st.role}</div>
                        <div className="font-mono-num text-[10px] opacity-85 truncate">
                          {st.username} · PIN {st.pin} · Prev {formatINR(stPrevCash)}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="text-[10px] opacity-80">Previous shift closing cash carries over to the next login automatically.</p>
          </div>

          {/* Right sign-in form with Previous Counter Cash & Opening Cash */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const parsedOpen = Number(effectiveOpeningValue);
              const res = loginPosStaff(
                username,
                pin,
                Number.isFinite(parsedOpen) && effectiveOpeningValue.trim() !== '' ? parsedOpen : prevHandoverCash
              );
              if (!res.ok) {
                setLoginError(res.error ?? 'Login failed');
              } else {
                setLoginError(null);
                setOpeningCashEdited(false);
                setOpeningCashInput('');
              }
            }}
            className="md:col-span-7 p-6 md:p-7 flex flex-col justify-center space-y-4"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-[var(--ch-accent-soft)] text-[var(--ch-accent)] flex items-center justify-center mb-3">
                <KeyRound className="w-5 h-5" />
              </div>
              <h1 className="font-display text-xl font-bold text-[var(--ch-text)]">Staff Shift Sign In</h1>
              <p className="text-xs text-[var(--ch-text-muted)] mt-1">
                Verify the counter cash left by the previous shift and enter your opening drawer amount.
              </p>
            </div>

            {/* Previous Shift Cash Handover Banner */}
            <div className="p-3 rounded-xl bg-[var(--ch-accent-soft)] border border-[var(--ch-accent)]/25 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--ch-accent)]">
                  Previous Shift Balance · {previewBranch.name}
                </p>
                <p className="text-[11px] text-[var(--ch-text-muted)] mt-0.5 truncate">
                  {lastBranchShift
                    ? `Handed over by ${lastBranchShift.staffName} (${lastBranchShift.closedAt ?? 'Closed'})`
                    : 'Current opening float in cash counter'}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-mono-num text-lg font-bold text-[var(--ch-accent)]">
                  {formatINR(prevHandoverCash)}
                </p>
              </div>
            </div>

            {loginError && (
              <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-600 text-xs font-medium">
                {loginError}
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-medium text-[var(--ch-text-muted)] block mb-1">Username</label>
                  <input
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setOpeningCashEdited(false);
                    }}
                    placeholder="e.g. priya.tn"
                    required
                    className="w-full h-10 px-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num text-sm focus:outline-none focus:border-[var(--ch-accent)]"
                  />
                </div>
                <div>
                  <label className="font-medium text-[var(--ch-text-muted)] block mb-1">PIN Code</label>
                  <input
                    type="password"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="••••"
                    required
                    className="w-full h-10 px-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num text-sm tracking-widest focus:outline-none focus:border-[var(--ch-accent)]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-medium text-[var(--ch-text-muted)] inline-flex items-center gap-1">
                    <Banknote className="w-3.5 h-3.5 text-[var(--ch-accent)]" />
                    Opening Cash in Counter (₹)
                  </label>
                  {Number(effectiveOpeningValue || 0) !== prevHandoverCash && (
                    <span className="text-[10px] font-semibold text-amber-600">
                      Diff vs prev: {Number(effectiveOpeningValue || 0) > prevHandoverCash ? '+' : ''}
                      {formatINR(Number(effectiveOpeningValue || 0) - prevHandoverCash)}
                    </span>
                  )}
                </div>
                <input
                  type="number"
                  min="0"
                  value={effectiveOpeningValue}
                  onChange={(e) => {
                    setOpeningCashInput(e.target.value);
                    setOpeningCashEdited(true);
                  }}
                  required
                  className="w-full h-10 px-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num text-sm font-bold focus:outline-none focus:border-[var(--ch-accent)]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] hover:bg-[var(--ch-accent-hover)] text-sm font-bold cursor-pointer transition-colors"
            >
              Start Shift &amp; Sign In ({formatINR(Math.max(0, Number(effectiveOpeningValue) || 0))})
            </button>
          </form>
        </div>
      </div>
    );
  }

  const addItem = (p: Product) => {
    const brQty = p.branchStock[branch.id] ?? p.stock;
    if (brQty <= 0) {
      showToast(`Out of stock at ${branch.name}`);
      return;
    }
    setBillItems((prev) => {
      const existing = prev.find((i) => i.productId === p.id);
      if (existing) return prev.map((i) => (i.productId === p.id ? { ...i, qty: Math.min(brQty, i.qty + 1) } : i));
      return [...prev, { productId: p.id, qty: 1 }];
    });
  };

  const openHandoverModal = () => {
    const ensured = ensureActivePosShift();
    const expected = ensured ? ensured.expectedClosingCash : liveDrawerCash;
    setCountedCashInput(String(expected));
    setHandoverNote('');
    setHandoverOpen(true);
  };

  const completeSale = () => {
    if (resolvedBill.length === 0) return;
    const cashCollected =
      payMethod === 'Cash'
        ? total
        : payMethod === 'Split Tender'
          ? Math.max(0, Math.min(total, Math.round(Number(splitCashInput) || Math.round(total / 2))))
          : 0;
    const order = placeOrder({
      customerName: custName.trim() || 'Walk-in Customer',
      customerPhone: custPhone.trim() || '+91 98400 00000',
      address: `Walk-in Counter · ${branch.name}`,
      branchId: branch.id,
      branchName: branch.name,
      channel: 'POS',
      fulfillment: 'Store Pickup',
      paymentMethod: payMethod,
      paymentStatus: 'Paid',
      cashCollected,
      cashierName: activeStaff.name,
      subtotal,
      discount,
      tax,
      shipping: 0,
      total,
      status: 'Delivered',
      items: resolvedBill.map((r) => ({
        productId: r.product.id,
        title: r.product.title,
        brand: r.product.brand,
        sku: r.product.sku,
        image: r.product.images[0] ?? '',
        qty: r.qty,
        price: getFinalPrice(r.product.price, r.product.discountPercent),
        costPrice: r.product.costPrice,
        serialNumber: r.product.frameSerial,
      })),
    });
    setReceiptOrder(order);
    setBillItems([]);
    setDiscountInput('0');
    setCashTendered('');
    setSplitCashInput('');
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressImageFile(file, 360);
    setProfPhoto(dataUrl);
    updateStaffProfile(activeStaff.id, { photoUrl: dataUrl });
  };

  const billQtyMap = new Map<string, number>();
  billItems.forEach((b) => billQtyMap.set(b.productId, b.qty));

  return (
    <div className="h-[560px] flex flex-col bg-[var(--ch-canvas)] text-[var(--ch-text)] overflow-hidden">
      {/* Sleek Touch POS Top Bar */}
      <header className="h-14 px-3.5 bg-[var(--ch-surface)] border-b border-[var(--ch-border)] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setTab('profile')}
            className="flex items-center gap-2 min-w-0 text-left cursor-pointer hover:opacity-85 transition-opacity"
            title="View Staff Profile"
          >
            <AvatarBadge name={activeStaff.name} photoUrl={activeStaff.photoUrl} size="sm" />
            <div className="min-w-0 hidden sm:block">
              <p className="font-display text-xs font-bold truncate leading-tight">{branch.name}</p>
              <p className="text-[10px] text-[var(--ch-text-muted)] truncate leading-tight">{activeStaff.name} · {activeStaff.role}</p>
            </div>
          </button>
        </div>

        <nav className="flex items-center gap-1 p-1 rounded-xl bg-[var(--ch-surface-2)] overflow-x-auto no-scrollbar">
          {(
            [
              ['billing', 'Touch POS', CreditCard],
              ['stock', 'Stock', Boxes],
              ['orders', 'Orders', ShoppingBag],
              ['workshop', 'Services', Wrench],
              ['profile', 'Profile', UserCircle],
            ] as [PosTab, string, typeof CreditCard][]
          ).map(([k, label, Icon]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                tab === k ? 'bg-[var(--ch-accent)] text-[var(--ch-accent-fg)]' : 'text-[var(--ch-text-muted)] hover:text-[var(--ch-text)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {/* Live Cash Drawer Balance (increments immediately on Cash / Split bills) */}
          <div
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--ch-accent-soft)] border border-[var(--ch-accent)]/25 text-[11px] text-[var(--ch-accent)] shrink-0"
            title={
              activeShift
                ? `Opening ${formatINR(activeShift.openingCash)} + Cash Sales ${formatINR(activeShift.cashSales)}`
                : 'Current cash counter balance'
            }
          >
            <Wallet className="w-3.5 h-3.5 shrink-0" />
            <span className="font-semibold">Cash</span>
            <span className="font-mono-num font-bold">{formatINR(liveDrawerCash)}</span>
          </div>

          <button
            type="button"
            onClick={openHandoverModal}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[11px] font-bold hover:bg-rose-500/20 cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span>Close Shift &amp; Sign Off</span>
          </button>
        </div>
      </header>

      {/* ================================================================= */}
      {/* TOUCH POS BILLING — Guaranteed Side-by-Side 2-Column Layout!      */}
      {/* Left: Always-visible scrollable product touch grid (~68-72%)      */}
      {/* Right: Fixed Active Bill & Tender rail (285px-305px)              */}
      {/* ================================================================= */}
      {tab === 'billing' && (
        <div className="flex-1 min-h-0 flex flex-row overflow-hidden">
          {/* LEFT: Touch Product Catalog (ALWAYS VISIBLE!) */}
          <div className="flex-1 min-w-0 min-h-0 flex flex-col p-3 gap-2.5 overflow-hidden">
            {/* Barcode / Search Bar */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="relative flex-1 min-w-0">
                <Barcode className="w-4 h-4 text-[var(--ch-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter') return;
                    const hit = products.find(
                      (p) => p.barcode === search.trim() || p.sku.toLowerCase() === search.trim().toLowerCase()
                    );
                    if (hit) {
                      addItem(hit);
                      setSearch('');
                    }
                  }}
                  placeholder="Scan barcode, SKU or tap any item below..."
                  className="w-full h-10 pl-9 pr-8 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] text-xs focus:outline-none focus:border-[var(--ch-accent)]"
                />
                {search ? (
                  <button type="button" onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ch-text-muted)] cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <Search className="w-3.5 h-3.5 text-[var(--ch-text-muted)] absolute right-3 top-1/2 -translate-y-1/2" />
                )}
              </div>
              {heldBills.slice(0, 1).map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => {
                    setBillItems(h.items);
                    setCustName(h.customerName);
                    setCustPhone(h.customerPhone);
                    removeHeldPosBill(h.id);
                  }}
                  className="h-10 px-2.5 rounded-xl border border-[var(--ch-accent)] bg-[var(--ch-accent-soft)] text-[var(--ch-accent)] text-[10px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Resume ({h.items.length})
                </button>
              ))}
            </div>

            {/* Touch Category Filter Strip */}
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar shrink-0 pb-0.5">
              {(['All', 'Baby & Toddler', 'Kids Cycles', 'Mountain Bikes', 'Road Bikes', 'City & Commuter', 'Accessories', 'Spare Parts'] as const).map((cat) => {
                const count = cat === 'All' ? products.length : products.filter((p) => p.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatFilter(cat)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      catFilter === cat
                        ? 'bg-[var(--ch-accent)] text-[var(--ch-accent-fg)]'
                        : 'bg-[var(--ch-surface)] border border-[var(--ch-border)] text-[var(--ch-text-muted)] hover:text-[var(--ch-text)]'
                    }`}
                  >
                    {cat === 'All' ? `All (${count})` : cat}
                  </button>
                );
              })}
            </div>

            {/* Scrollable Touch Product Grid */}
            <div className="flex-1 min-h-0 overflow-y-auto frame-scroll pr-1">
              {posProducts.length === 0 ? (
                <div className="h-44 rounded-xl border border-dashed border-[var(--ch-border)] bg-[var(--ch-surface)] flex flex-col items-center justify-center text-xs text-[var(--ch-text-muted)] gap-1">
                  <p className="font-semibold">No matching items found</p>
                  <button type="button" onClick={() => { setSearch(''); setCatFilter('All'); }} className="text-[var(--ch-accent)] font-bold cursor-pointer">
                    Show all {products.length} items
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 pb-2">
                  {posProducts.map((p) => {
                    const brQty = p.branchStock[branch.id] ?? 0;
                    const inBill = billQtyMap.get(p.id) ?? 0;
                    const unitPrice = getFinalPrice(p.price, p.discountPercent);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        disabled={brQty <= 0}
                        onClick={() => addItem(p)}
                        className={`text-left rounded-xl border bg-[var(--ch-surface)] overflow-hidden transition-all active:scale-[0.97] cursor-pointer flex flex-col min-h-[178px] ${
                          inBill > 0
                            ? 'border-[var(--ch-accent)] ring-1 ring-[var(--ch-accent)]'
                            : 'border-[var(--ch-border)] hover:border-[var(--ch-accent)]'
                        } disabled:opacity-45 disabled:cursor-not-allowed`}
                      >
                        <div className="relative h-24 w-full bg-[var(--ch-surface-2)] shrink-0 overflow-hidden">
                          <SafeImage src={p.images[0]} alt={p.title} className="w-full h-full object-cover" />
                          <span className={`absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-md text-[9px] font-mono-num font-bold ${brQty <= 2 ? 'bg-rose-600 text-white' : 'bg-black/70 text-white'}`}>
                            Qty {brQty}
                          </span>
                          {inBill > 0 && (
                            <span className="absolute top-1.5 right-1.5 min-w-[22px] h-[22px] px-1 rounded-full bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] text-[10px] font-mono-num font-bold flex items-center justify-center shadow">
                              ×{inBill}
                            </span>
                          )}
                        </div>
                        <div className="p-2 flex-1 flex flex-col justify-between gap-1">
                          <div>
                            <p className="text-[9px] font-mono-num text-[var(--ch-text-muted)] truncate">{p.brand} · {p.sku}</p>
                            <p className="text-[11px] font-bold text-[var(--ch-text)] line-clamp-2 leading-tight mt-0.5">{p.title}</p>
                          </div>
                          <div className="flex items-center justify-between pt-1 border-t border-[var(--ch-border)]/70">
                            <span className="font-mono-num text-xs font-bold text-[var(--ch-accent)]">{formatINR(unitPrice)}</span>
                            <span className="w-5 h-5 rounded-md bg-[var(--ch-accent-soft)] text-[var(--ch-accent)] flex items-center justify-center">
                              <Plus className="w-3 h-3" />
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Fixed Active Bill & Touch Tender Rail */}
          <div className="w-[270px] sm:w-[295px] shrink-0 min-h-0 bg-[var(--ch-surface)] border-l border-[var(--ch-border)] flex flex-col overflow-hidden">
            <div className="px-3.5 py-2.5 border-b border-[var(--ch-border)] flex items-center justify-between shrink-0">
              <span className="font-display text-xs font-bold">
                Active Bill ({resolvedBill.reduce((s, r) => s + r.qty, 0)})
              </span>
              <div className="flex items-center gap-2">
                {billItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setBillItems([])}
                    className="text-[10px] font-semibold text-rose-500 hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  disabled={billItems.length === 0}
                  onClick={() => {
                    holdPosBill({ customerName: custName, customerPhone: custPhone, items: billItems });
                    setBillItems([]);
                  }}
                  className="text-[10px] font-semibold text-[var(--ch-text-muted)] hover:text-[var(--ch-text)] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                >
                  <PauseCircle className="w-3.5 h-3.5" /> Hold
                </button>
              </div>
            </div>

            {/* Customer Quick Inputs */}
            <div className="p-2.5 border-b border-[var(--ch-border)] grid grid-cols-2 gap-1.5 text-[11px] shrink-0">
              <input
                value={custName}
                onChange={(e) => setCustName(e.target.value)}
                placeholder="Customer"
                className="h-8 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]"
              />
              <input
                value={custPhone}
                onChange={(e) => setCustPhone(e.target.value)}
                placeholder="Phone"
                className="h-8 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num"
              />
            </div>

            {/* Bill Line Items */}
            <div className="flex-1 min-h-0 overflow-y-auto frame-scroll p-2.5 divide-y divide-[var(--ch-border)]">
              {resolvedBill.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-3 text-[11px] text-[var(--ch-text-muted)] gap-1.5">
                  <ShoppingBag className="w-6 h-6 opacity-35" />
                  <p>Tap any product card on the left to add it to this bill.</p>
                </div>
              ) : (
                resolvedBill.map(({ product, qty }) => (
                  <div key={product.id} className="py-2 flex items-center gap-2 text-[11px]">
                    <div className="w-9 h-9 rounded-lg overflow-hidden bg-[var(--ch-surface-2)] shrink-0">
                      <SafeImage src={product.images[0]} alt={product.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate leading-tight">{product.title}</p>
                      <p className="font-mono-num text-[10px] text-[var(--ch-text-muted)]">
                        {formatINR(getFinalPrice(product.price, product.discountPercent))} × {qty}
                      </p>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setBillItems((prev) =>
                            qty <= 1
                              ? prev.filter((x) => x.productId !== product.id)
                              : prev.map((x) => (x.productId === product.id ? { ...x, qty: qty - 1 } : x))
                          )
                        }
                        className="w-6 h-6 rounded-md border border-[var(--ch-border)] flex items-center justify-center cursor-pointer hover:bg-[var(--ch-surface-2)]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono-num w-5 text-center font-bold">{qty}</span>
                      <button
                        type="button"
                        onClick={() => addItem(product)}
                        className="w-6 h-6 rounded-md border border-[var(--ch-border)] flex items-center justify-center cursor-pointer hover:bg-[var(--ch-surface-2)]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setBillItems((prev) => prev.filter((x) => x.productId !== product.id))}
                        className="p-1 text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Totals & Tender Controls */}
            <div className="p-3 border-t border-[var(--ch-border)] space-y-2 text-[11px] bg-[var(--ch-surface)] shrink-0">
              <div className="grid grid-cols-4 gap-1">
                {(['UPI', 'Cash', 'Online Card', 'Split Tender'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPayMethod(m)}
                    className={`py-1.5 rounded-lg border text-[10px] font-bold cursor-pointer ${
                      payMethod === m
                        ? 'border-[var(--ch-accent)] bg-[var(--ch-accent-soft)] text-[var(--ch-accent)]'
                        : 'border-[var(--ch-border)] text-[var(--ch-text-muted)]'
                    }`}
                  >
                    {m === 'Online Card' ? 'Card' : m === 'Split Tender' ? 'Split' : m}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="number"
                  value={discountInput}
                  onChange={(e) => setDiscountInput(e.target.value)}
                  placeholder="Disc ₹"
                  className="h-8 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num"
                />
                {payMethod === 'Cash' ? (
                  <input
                    type="number"
                    value={cashTendered}
                    onChange={(e) => setCashTendered(e.target.value)}
                    placeholder="Cash ₹"
                    className="h-8 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num"
                  />
                ) : payMethod === 'Split Tender' ? (
                  <input
                    type="number"
                    min="0"
                    max={total}
                    value={splitCashInput}
                    onChange={(e) => setSplitCashInput(e.target.value)}
                    placeholder={`Cash part (₹${Math.round(total / 2)})`}
                    className="h-8 px-2 rounded-lg border border-[var(--ch-accent)]/40 bg-[var(--ch-accent-soft)]/40 font-mono-num"
                  />
                ) : (
                  <div className="h-8 px-2 rounded-lg bg-[var(--ch-surface-2)] flex items-center justify-center text-[10px] font-semibold text-[var(--ch-text-muted)]">
                    GST 12% incl.
                  </div>
                )}
              </div>
              <div className="space-y-0.5 text-[11px]">
                <div className="flex justify-between text-[var(--ch-text-muted)]">
                  <span>Subtotal</span>
                  <span className="font-mono-num">{formatINR(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[var(--ch-accent)]">
                    <span>Discount</span>
                    <span className="font-mono-num">-{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[var(--ch-text-muted)]">
                  <span>GST (12%)</span>
                  <span className="font-mono-num">{formatINR(tax)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold pt-1 border-t border-[var(--ch-border)]">
                  <span>Payable</span>
                  <span className="font-mono-num text-[var(--ch-accent)]">{formatINR(total)}</span>
                </div>
                {changeDue > 0 && (
                  <div className="flex justify-between text-[var(--ch-accent)] font-bold">
                    <span>Change Due</span>
                    <span className="font-mono-num">{formatINR(changeDue)}</span>
                  </div>
                )}
              </div>
              <button
                type="button"
                disabled={resolvedBill.length === 0}
                onClick={completeSale}
                className="w-full h-10 rounded-xl bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] hover:bg-[var(--ch-accent-hover)] disabled:opacity-45 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Pay & Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'stock' && (
        <div className="p-4 flex-1 min-h-0 overflow-y-auto frame-scroll">
          <div className="rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-[var(--ch-surface-2)] border-b border-[var(--ch-border)] text-[var(--ch-text-muted)]">
                <tr>
                  <th className="text-left px-4 py-2.5">Product</th>
                  <th className="text-left px-3 py-2.5">SKU</th>
                  <th className="text-right px-4 py-2.5">{branch.name} Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ch-border)]">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-2 font-semibold">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-7 rounded overflow-hidden shrink-0 border border-[var(--ch-border)]">
                          <SafeImage src={p.images[0]} alt={p.title} className="w-full h-full object-cover" />
                        </div>
                        <span className="truncate">{p.title}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2 font-mono-num text-[var(--ch-text-muted)]">{p.sku}</td>
                    <td className="px-4 py-2 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button type="button" onClick={() => adjustBranchStock(p.id, branch.id, -1, activeStaff.name)} className="w-7 h-7 rounded border border-[var(--ch-border)] flex items-center justify-center cursor-pointer">
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono-num font-bold w-6 text-center">{p.branchStock[branch.id] ?? 0}</span>
                        <button type="button" onClick={() => adjustBranchStock(p.id, branch.id, 1, activeStaff.name)} className="w-7 h-7 rounded border border-[var(--ch-border)] flex items-center justify-center cursor-pointer">
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="p-4 flex-1 min-h-0 overflow-y-auto frame-scroll">
          <div className="rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-[var(--ch-surface-2)] border-b border-[var(--ch-border)] text-[var(--ch-text-muted)]">
                <tr>
                  <th className="text-left px-4 py-2.5">Order</th>
                  <th className="text-left px-3 py-2.5">Customer</th>
                  <th className="text-left px-3 py-2.5">Channel</th>
                  <th className="text-right px-3 py-2.5">Total</th>
                  <th className="text-left px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ch-border)]">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-2.5 font-mono-num font-bold">{o.id}</td>
                    <td className="px-3 py-2.5">{o.customerName}</td>
                    <td className="px-3 py-2.5 text-[var(--ch-text-muted)]">{o.channel}</td>
                    <td className="px-3 py-2.5 text-right font-mono-num font-bold">{formatINR(o.total)}</td>
                    <td className="px-4 py-2.5">
                      <select
                        value={o.status}
                        onChange={(e) => updateOrderStatus(o.id, e.target.value as OrderStatus)}
                        className="h-7 px-2 rounded border border-[var(--ch-border)] bg-[var(--ch-canvas)] text-xs"
                      >
                        {['Order Created', 'Accepted', 'Packed', 'Dispatched', 'Delivered'].map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'workshop' && (
        <div className="p-4 flex-1 min-h-0 overflow-y-auto frame-scroll space-y-2.5">
          {services.map((s) => {
            const assignedStaff = staff.find((st) => st.id === s.mechanicId);
            return (
              <div key={s.id} className="p-3.5 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <AvatarBadge name={assignedStaff?.name || s.mechanicName || 'Unassigned'} photoUrl={assignedStaff?.photoUrl} size="sm" />
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{s.id} · {s.bicycleName}</p>
                    <p className="text-[11px] text-[var(--ch-text-muted)] truncate">
                      {s.serviceType} · {s.branchName} · Assigned: {s.mechanicName || 'Pending'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono-num font-bold">{formatINR(s.estimateAmount)}</span>
                  <select
                    value={s.status}
                    onChange={(e) => updateServiceJob(s.id, { status: e.target.value as ServiceStatus })}
                    className="h-8 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]"
                  >
                    {['Requested', 'Confirmed', 'Mechanic Assigned', 'Inspection', 'Repair in Progress', 'Ready for Delivery', 'Completed'].map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Editable Staff Profile Tab */}
      {tab === 'profile' && (
        <div className="p-5 flex-1 min-h-0 overflow-y-auto frame-scroll">
          <div className="max-w-2xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5 p-5 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] flex flex-col items-center text-center gap-3">
              <div className="relative">
                <AvatarBadge name={profName || activeStaff.name} photoUrl={profPhoto} size="xl" />
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] border-2 border-[var(--ch-surface)] flex items-center justify-center shadow cursor-pointer"
                  title="Upload staff photo"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
                <input ref={photoInputRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold">{activeStaff.name}</h2>
                <p className="text-xs text-[var(--ch-accent)] font-semibold">{activeStaff.role}</p>
                <p className="text-[11px] text-[var(--ch-text-muted)] mt-0.5">{branch.name} · {branch.city}</p>
              </div>
              <div className="w-full pt-3 border-t border-[var(--ch-border)] space-y-1.5 text-[11px] text-left">
                <div className="flex justify-between">
                  <span className="text-[var(--ch-text-muted)]">Staff Code</span>
                  <span className="font-mono-num font-bold">{activeStaff.staffCode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--ch-text-muted)]">POS Username</span>
                  <span className="font-mono-num font-bold text-[var(--ch-accent)]">{activeStaff.username}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--ch-text-muted)] inline-flex items-center gap-1"><Clock className="w-3 h-3" /> Shift</span>
                  <span className="font-semibold">10:00 AM – 8:30 PM</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--ch-text-muted)]">Opening Cash</span>
                  <span className="font-mono-num font-bold">{formatINR(activeShift?.openingCash ?? liveDrawerCash)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--ch-text-muted)]">Cash Sales Added</span>
                  <span className="font-mono-num font-bold text-[var(--ch-accent)]">+{formatINR(activeShift?.cashSales ?? 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--ch-text-muted)]">Live Drawer Cash</span>
                  <span className="font-mono-num font-bold">{formatINR(liveDrawerCash)}</span>
                </div>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateStaffProfile(activeStaff.id, {
                  name: profName.trim() || activeStaff.name,
                  phone: profPhone.trim(),
                  email: profEmail.trim(),
                  pin: profPin.trim() || activeStaff.pin,
                  photoUrl: profPhoto,
                });
              }}
              className="md:col-span-7 p-5 rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-3.5 text-xs"
            >
              <h3 className="font-display text-sm font-bold">Edit Staff Details & PIN</h3>
              <div>
                <label className="text-[var(--ch-text-muted)] block mb-1">Full Name</label>
                <input value={profName} onChange={(e) => setProfName(e.target.value)} required className="w-full h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[var(--ch-text-muted)] block mb-1">Phone Number</label>
                  <input value={profPhone} onChange={(e) => setProfPhone(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" />
                </div>
                <div>
                  <label className="text-[var(--ch-text-muted)] block mb-1">POS Login PIN</label>
                  <input value={profPin} onChange={(e) => setProfPin(e.target.value)} maxLength={6} className="w-full h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num tracking-widest" />
                </div>
              </div>
              <div>
                <label className="text-[var(--ch-text-muted)] block mb-1">Email</label>
                <input value={profEmail} onChange={(e) => setProfEmail(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
              </div>
              <button
                type="submit"
                className="w-full h-10 rounded-xl bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" /> Save Profile Changes
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 80mm Thermal Receipt Modal */}
      {receiptOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setReceiptOrder(null)}>
          <div className="w-full max-w-xs rounded-2xl bg-white text-slate-900 shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold">80mm Thermal Receipt</span>
              <button type="button" onClick={() => setReceiptOrder(null)} className="cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div id="thermal-receipt-printable" className="p-4 font-mono-num text-[11px] space-y-2 leading-relaxed">
              <div className="text-center border-b border-dashed border-slate-300 pb-2">
                <AppBrandLogo variant="receipt" className="mb-1" />
                <p className="text-[10px] text-slate-600">{branch.name} · {branch.city}</p>
                <p className="text-[10px] text-slate-600">{receiptOrder.id} · Cashier: {activeStaff.name}</p>
              </div>
              <div className="space-y-1 border-b border-dashed border-slate-300 pb-2">
                {receiptOrder.items.map((item, i) => (
                  <div key={i} className="flex justify-between gap-2">
                    <span className="truncate">{item.title} ×{item.qty}</span>
                    <span>{formatINR(item.price * item.qty)}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-0.5">
                <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(receiptOrder.subtotal)}</span></div>
                {receiptOrder.discount > 0 && <div className="flex justify-between"><span>Discount</span><span>-{formatINR(receiptOrder.discount)}</span></div>}
                <div className="flex justify-between"><span>GST (12%)</span><span>{formatINR(receiptOrder.tax)}</span></div>
                <div className="flex justify-between font-bold text-xs pt-1 border-t border-slate-300"><span>TOTAL</span><span>{formatINR(receiptOrder.total)}</span></div>
              </div>
              {receiptOrder.paymentMethod === 'Split Tender' && typeof receiptOrder.cashCollected === 'number' && (
                <div className="text-[10px] text-slate-600 pt-1 space-y-0.5 border-t border-dashed border-slate-200">
                  <div className="flex justify-between"><span>Cash Received</span><span>{formatINR(receiptOrder.cashCollected)}</span></div>
                  <div className="flex justify-between"><span>Digital (UPI/Card)</span><span>{formatINR(Math.max(0, receiptOrder.total - receiptOrder.cashCollected))}</span></div>
                </div>
              )}
              <p className="text-center text-[10px] text-slate-500 pt-2">Thank you for riding with CYCLE!</p>
              <FutureFusionBadge variant="receipt" />
            </div>
            <div className="p-3 border-t border-slate-200 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => window.print()} className="h-9 rounded-lg bg-slate-900 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                <Printer className="w-3.5 h-3.5" /> Print
              </button>
              <button type="button" onClick={() => showToast(`Invoice sent on WhatsApp to ${receiptOrder.customerPhone}`)} className="h-9 rounded-lg bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                <Send className="w-3.5 h-3.5" /> WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Close Shift & Cash Handover Modal */}
      {handoverOpen && (() => {
        const shiftSnapshot = activeShift ?? {
          id: 'RECOVER',
          branchId: branch.id,
          branchName: branch.name,
          staffId: activeStaff.id,
          staffName: activeStaff.name,
          previousHandoverCash: Math.max(0, Math.round(lastHandoverByBranch[branch.id] ?? 0)),
          openingCash: Math.max(0, Math.round(lastHandoverByBranch[branch.id] ?? 0)),
          cashSales: 0,
          nonCashSales: 0,
          billsCount: 0,
          expectedClosingCash: liveDrawerCash,
          status: 'Open' as const,
          openedAt: 'Active session',
        };
        const countedVal = Math.max(0, Math.round(Number(countedCashInput) || 0));
        const variance = countedVal - shiftSnapshot.expectedClosingCash;
        const isMatched = variance === 0;
        const isSurplus = variance > 0;
        return (
          <div
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setHandoverOpen(false)}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                closePosShiftAndSignOut(countedVal, handoverNote);
                setHandoverOpen(false);
                setHandoverNote('');
                setCountedCashInput('');
              }}
              className="w-full max-w-md rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] text-[var(--ch-text)] shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-3.5 border-b border-[var(--ch-border)] flex items-center justify-between bg-[var(--ch-surface-2)]">
                <div>
                  <h2 className="font-display text-base font-bold">Close Shift &amp; Cash Handover</h2>
                  <p className="text-[11px] text-[var(--ch-text-muted)]">
                    {activeStaff.name} · {branch.name} · {shiftSnapshot.id}
                  </p>
                </div>
                <button type="button" onClick={() => setHandoverOpen(false)} className="p-1.5 rounded-lg hover:bg-[var(--ch-canvas)] cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-xl bg-[var(--ch-canvas)] border border-[var(--ch-border)]">
                    <p className="text-[10px] text-[var(--ch-text-muted)]">Opening Cash</p>
                    <p className="font-mono-num text-sm font-bold mt-0.5">{formatINR(shiftSnapshot.openingCash)}</p>
                    <p className="text-[9px] text-[var(--ch-text-muted)] mt-0.5">Prev handover: {formatINR(shiftSnapshot.previousHandoverCash)}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--ch-canvas)] border border-[var(--ch-border)]">
                    <p className="text-[10px] text-[var(--ch-text-muted)]">Cash Sales Added</p>
                    <p className="font-mono-num text-sm font-bold text-[var(--ch-accent)] mt-0.5">+{formatINR(shiftSnapshot.cashSales)}</p>
                    <p className="text-[9px] text-[var(--ch-text-muted)] mt-0.5">{shiftSnapshot.billsCount} bills · UPI/Card {formatINR(shiftSnapshot.nonCashSales)}</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--ch-accent-soft)] border border-[var(--ch-accent)]/30 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-wide font-semibold text-[var(--ch-accent)]">Expected Cash in Drawer</p>
                    <p className="text-[10px] text-[var(--ch-text-muted)]">Opening Cash + Cash Sales</p>
                  </div>
                  <span className="font-mono-num text-xl font-bold text-[var(--ch-accent)]">
                    {formatINR(shiftSnapshot.expectedClosingCash)}
                  </span>
                </div>

                <div>
                  <label className="font-semibold text-[var(--ch-text)] block mb-1">
                    Counted Cash in Hand for Handover (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={countedCashInput}
                    onChange={(e) => setCountedCashInput(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num text-base font-bold focus:outline-none focus:border-[var(--ch-accent)]"
                  />
                </div>

                <div
                  className={`p-3 rounded-xl border flex items-center justify-between font-semibold ${
                    isMatched
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400'
                      : isSurplus
                        ? 'bg-sky-500/10 border-sky-500/30 text-sky-700 dark:text-sky-400'
                        : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-400'
                  }`}
                >
                  <span>
                    {isMatched ? 'Matched (சமம்)' : isSurplus ? 'Surplus (அதிகம்)' : 'Shortage (குறைவு)'}
                  </span>
                  <span className="font-mono-num font-bold">
                    {isMatched ? '₹0' : `${isSurplus ? '+' : '-'}${formatINR(Math.abs(variance))}`}
                  </span>
                </div>

                <div>
                  <label className="text-[var(--ch-text-muted)] block mb-1">Handover Note (Optional)</label>
                  <input
                    value={handoverNote}
                    onChange={(e) => setHandoverNote(e.target.value)}
                    placeholder="Notes for next cashier or Super Admin..."
                    className="w-full h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]"
                  />
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setHandoverOpen(false)}
                    className="h-10 px-4 rounded-xl border border-[var(--ch-border)] font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 h-10 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Confirm Handover &amp; Sign Off
                  </button>
                </div>
              </div>
            </form>
          </div>
        );
      })()}
    </div>
  );
}
