import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AdminProfile,
  AuditLog,
  Brand,
  CartItem,
  Complaint,
  Coupon,
  CustomerProfile,
  HeldPosBill,
  Language,
  Order,
  OrderStatus,
  PosShift,
  Product,
  PurchaseRecord,
  Review,
  ServiceBooking,
  ServiceStatus,
  ShiftVarianceStatus,
  ShopBranch,
  StaffMember,
  StockMovement,
  Supplier,
  ThemeId,
  VerificationStatus,
} from '../types/cyclehub';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_BRANCHES,
  INITIAL_BRANDS,
  INITIAL_COMPLAINTS,
  INITIAL_COUPONS,
  INITIAL_LAST_HANDOVER_BY_BRANCH,
  INITIAL_ORDERS,
  INITIAL_POS_SHIFTS,
  INITIAL_PRODUCTS,
  INITIAL_PURCHASES,
  INITIAL_REVIEWS,
  INITIAL_SERVICES,
  INITIAL_STAFF,
  INITIAL_STOCK_MOVEMENTS,
  INITIAL_SUPPLIERS,
} from '../data/seedData';

const STORAGE_KEY = 'cyclehub_state_v4';

interface PersistedState {
  theme: ThemeId;
  language: Language;
  branches: ShopBranch[];
  brands: Brand[];
  products: Product[];
  suppliers: Supplier[];
  purchases: PurchaseRecord[];
  stockMovements: StockMovement[];
  orders: Order[];
  services: ServiceBooking[];
  reviews: Review[];
  coupons: Coupon[];
  complaints: Complaint[];
  staff: StaffMember[];
  auditLogs: AuditLog[];
  cart: CartItem[];
  wishlist: string[];
  compareIds: string[];
  heldBills: HeldPosBill[];
  activePosStaffId: string | null;
  posShifts: PosShift[];
  activePosShiftId: string | null;
  lastHandoverByBranch: Record<string, number>;
  customerProfile: CustomerProfile;
  adminProfile: AdminProfile;
}

const DEFAULT_CUSTOMER_PROFILE: CustomerProfile = {
  signedIn: true,
  name: 'Aarav Krishnan',
  email: 'aarav@ridermail.in',
  phone: '+91 98401 77210',
  address: '42 Besant Avenue, Adyar, Chennai 600020',
  preferredBranchId: 'br-1',
  notifyOrders: true,
  notifyOffers: true,
  password: 'password123',
};

const DEFAULT_ADMIN_PROFILE: AdminProfile = {
  signedIn: false,
  name: 'Vikram Sundaram',
  email: 'admin@cyclehub.in',
  phone: '+91 98400 10001',
  designation: 'Managing Director',
  companyName: 'CYCLE — Friend of Nature',
  notifyLowStock: true,
  notifyReviews: true,
  password: 'admin123',
};

function getDefaults(): PersistedState {
  return {
    theme: 'emerald',
    language: 'en',
    branches: INITIAL_BRANCHES,
    brands: INITIAL_BRANDS,
    products: INITIAL_PRODUCTS,
    suppliers: INITIAL_SUPPLIERS,
    purchases: INITIAL_PURCHASES,
    stockMovements: INITIAL_STOCK_MOVEMENTS,
    orders: INITIAL_ORDERS,
    services: INITIAL_SERVICES,
    reviews: INITIAL_REVIEWS,
    coupons: INITIAL_COUPONS,
    complaints: INITIAL_COMPLAINTS,
    staff: INITIAL_STAFF,
    auditLogs: INITIAL_AUDIT_LOGS,
    cart: [{ productId: 'prod-mt-1', qty: 1 }],
    wishlist: ['prod-rd-1', 'prod-bt-1'],
    compareIds: ['prod-rd-1', 'prod-mt-1'],
    heldBills: [],
    activePosStaffId: null,
    posShifts: INITIAL_POS_SHIFTS,
    activePosShiftId: null,
    lastHandoverByBranch: INITIAL_LAST_HANDOVER_BY_BRANCH,
    customerProfile: DEFAULT_CUSTOMER_PROFILE,
    adminProfile: DEFAULT_ADMIN_PROFILE,
  };
}

function loadInitialState(): PersistedState {
  const defaults = getDefaults();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const mergedHandover = { ...defaults.lastHandoverByBranch, ...(parsed.lastHandoverByBranch ?? {}) };
    const mergedShifts = Array.isArray(parsed.posShifts) && parsed.posShifts.length > 0 ? parsed.posShifts : defaults.posShifts;
    return {
      ...defaults,
      ...parsed,
      products: parsed.products && parsed.products.length > 0 ? parsed.products : defaults.products,
      branches: parsed.branches && parsed.branches.length > 0 ? parsed.branches : defaults.branches,
      brands: parsed.brands && parsed.brands.length > 0 ? parsed.brands : defaults.brands,
      staff: parsed.staff && parsed.staff.length > 0 ? parsed.staff : defaults.staff,
      posShifts: mergedShifts,
      activePosShiftId: parsed.activePosShiftId ?? null,
      lastHandoverByBranch: mergedHandover,
      customerProfile: { ...defaults.customerProfile, ...(parsed.customerProfile ?? {}) },
      adminProfile: { ...defaults.adminProfile, ...(parsed.adminProfile ?? {}) },
    };
  } catch {
    return defaults;
  }
}

function nowLabel() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function totalStockFromBranches(bs: Record<string, number>) {
  return Object.values(bs).reduce((s, n) => s + Math.max(0, n), 0);
}

interface CycleHubContextValue extends PersistedState {
  toast: string | null;
  showToast: (msg: string) => void;
  setTheme: (theme: ThemeId) => void;
  setLanguage: (lang: Language) => void;

  // Customer Auth & Profile
  signInCustomer: (email: string, password: string) => { ok: boolean; error?: string };
  signUpCustomer: (input: { name: string; email: string; phone: string; password: string; address?: string }) => void;
  signOutCustomer: () => void;
  updateCustomerProfile: (updates: Partial<CustomerProfile>) => void;

  // Admin Auth & Profile
  signInAdmin: (email: string, password: string) => { ok: boolean; error?: string };
  signUpAdmin: (input: { name: string; email: string; phone: string; designation: string; companyName: string; password: string }) => void;
  signOutAdmin: () => void;
  updateAdminProfile: (updates: Partial<AdminProfile>) => void;

  // Branches
  addBranch: (branch: Omit<ShopBranch, 'id'>) => void;
  toggleBranchActive: (id: string) => void;

  // Brands
  addBrand: (brand: Omit<Brand, 'id'>) => void;
  toggleBrandFeatured: (id: string) => void;
  toggleBrandActive: (id: string) => void;

  // Products
  addProduct: (product: Product, actor?: string) => void;
  updateProduct: (product: Product, actor?: string) => void;
  deleteProduct: (id: string, actor?: string) => void;
  setProductVerification: (id: string, status: VerificationStatus) => void;

  // Stock & Transfers
  adjustBranchStock: (productId: string, branchId: string, delta: number, actor?: string) => void;
  transferBranchStock: (productId: string, fromBranchId: string, toBranchId: string, qty: number, actor?: string) => boolean;

  // Suppliers & Purchases
  addSupplier: (supplier: Omit<Supplier, 'id' | 'totalPurchased'>) => void;
  recordPurchase: (input: Omit<PurchaseRecord, 'id' | 'supplierName' | 'branchName' | 'productTitle' | 'sku' | 'taxAmount' | 'totalCost'>) => void;

  // Staff & POS Login Auth
  addStaff: (input: Omit<StaffMember, 'id' | 'staffCode' | 'branchName' | 'assignedJobs' | 'createdAt'>) => StaffMember;
  updateStaffCredentials: (id: string, username: string, pin: string, posAccess: boolean) => void;
  updateStaffProfile: (id: string, updates: Partial<Pick<StaffMember, 'name' | 'phone' | 'email' | 'photoUrl' | 'pin'>>) => void;
  toggleStaffActive: (id: string) => void;
  loginPosStaff: (username: string, pin: string, openingCash?: number) => { ok: boolean; error?: string; staff?: StaffMember; shift?: PosShift };
  ensureActivePosShift: () => PosShift | null;
  closePosShiftAndSignOut: (countedCash: number, handoverNote?: string) => PosShift | null;
  logoutPosStaff: () => void;

  // Cart / Wishlist / Compare
  addToCart: (productId: string, qty?: number) => void;
  updateCartQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  toggleCompare: (productId: string) => void;
  clearCompare: () => void;

  // Orders
  placeOrder: (order: Omit<Order, 'id' | 'createdAt'>) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;

  // Services
  addServiceBooking: (booking: Omit<ServiceBooking, 'id' | 'createdAt' | 'status' | 'branchName'>) => ServiceBooking;
  updateServiceJob: (id: string, updates: Partial<Pick<ServiceBooking, 'status' | 'estimateAmount' | 'mechanicId' | 'mechanicName' | 'notes'>>) => void;

  // Reviews
  addReview: (review: Omit<Review, 'id' | 'createdAt' | 'status'>) => void;
  updateReviewStatus: (id: string, status: Review['status'], adminReply?: string) => void;

  // Marketing / Complaints / POS Held Bills
  toggleCoupon: (code: string) => void;
  addCoupon: (coupon: Coupon) => void;
  resolveComplaint: (id: string) => void;
  addComplaint: (complaint: Omit<Complaint, 'id' | 'createdAt' | 'status'>) => void;
  holdPosBill: (bill: Omit<HeldPosBill, 'id' | 'heldAt'>) => void;
  removeHeldPosBill: (id: string) => void;
  resetDemoData: () => void;
}

const CycleHubContext = createContext<CycleHubContextValue | null>(null);

export function CycleHubProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    if (state.theme === 'carbon') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout((window as unknown as { __chToastTimer?: number }).__chToastTimer);
    (window as unknown as { __chToastTimer?: number }).__chToastTimer = window.setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  const pushAudit = (logs: AuditLog[], actor: string, action: string, target: string): AuditLog[] => [
    { id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, actor, action, target, timestamp: nowLabel() },
    ...logs.slice(0, 79),
  ];

  const value = useMemo<CycleHubContextValue>(
    () => ({
      ...state,
      toast,
      showToast,
      setTheme: (theme) => setState((s) => ({ ...s, theme })),
      setLanguage: (language) => setState((s) => ({ ...s, language })),

      signInCustomer: (email, password) => {
        const cleanEmail = email.trim().toLowerCase();
        if (!cleanEmail || !password.trim()) return { ok: false, error: 'Please enter email and password.' };
        if (cleanEmail === state.customerProfile.email.toLowerCase() && password !== state.customerProfile.password) {
          return { ok: false, error: 'Incorrect password for this account.' };
        }
        setState((s) => ({
          ...s,
          customerProfile: { ...s.customerProfile, email: email.trim(), signedIn: true },
        }));
        showToast(`Welcome back, ${state.customerProfile.name}!`);
        return { ok: true };
      },

      signUpCustomer: (input) => {
        setState((s) => ({
          ...s,
          customerProfile: {
            ...s.customerProfile,
            signedIn: true,
            name: input.name.trim(),
            email: input.email.trim(),
            phone: input.phone.trim(),
            password: input.password.trim(),
            address: input.address?.trim() || s.customerProfile.address,
          },
          auditLogs: pushAudit(s.auditLogs, input.name.trim(), 'Customer signed up', input.email.trim()),
        }));
        showToast(`Account created for ${input.name.trim()}`);
      },

      signOutCustomer: () => {
        setState((s) => ({ ...s, customerProfile: { ...s.customerProfile, signedIn: false } }));
        showToast('Signed out of customer account');
      },

      updateCustomerProfile: (updates) => {
        setState((s) => ({ ...s, customerProfile: { ...s.customerProfile, ...updates } }));
        showToast('Profile settings saved');
      },

      signInAdmin: (email, password) => {
        const cleanEmail = email.trim().toLowerCase();
        if (!cleanEmail || !password.trim()) return { ok: false, error: 'Please enter admin email and password.' };
        const isDefaultMatch = cleanEmail === 'admin@cyclehub.in' && password === 'admin123';
        const isProfileMatch = cleanEmail === state.adminProfile.email.toLowerCase() && password === state.adminProfile.password;
        if (!isDefaultMatch && !isProfileMatch) {
          return { ok: false, error: 'Invalid credentials. Try demo: admin@cyclehub.in / admin123' };
        }
        setState((s) => ({
          ...s,
          adminProfile: { ...s.adminProfile, signedIn: true },
          auditLogs: pushAudit(s.auditLogs, s.adminProfile.name, 'Signed into Super Admin', s.adminProfile.email),
        }));
        showToast(`Signed in as ${state.adminProfile.name}`);
        return { ok: true };
      },

      signUpAdmin: (input) => {
        setState((s) => ({
          ...s,
          adminProfile: {
            ...s.adminProfile,
            signedIn: true,
            name: input.name.trim(),
            email: input.email.trim(),
            phone: input.phone.trim(),
            designation: input.designation.trim() || 'Store Admin',
            companyName: input.companyName.trim() || 'CYCLE — Friend of Nature',
            password: input.password.trim(),
          },
          auditLogs: pushAudit(s.auditLogs, input.name.trim(), 'Created Super Admin account', input.email.trim()),
        }));
        showToast(`Admin account created for ${input.name.trim()}`);
      },

      signOutAdmin: () => {
        setState((s) => ({ ...s, adminProfile: { ...s.adminProfile, signedIn: false } }));
        showToast('Signed out of Super Admin');
      },

      updateAdminProfile: (updates) => {
        setState((s) => ({ ...s, adminProfile: { ...s.adminProfile, ...updates } }));
        showToast('Admin profile updated');
      },

      addBranch: (input) => {
        const branch: ShopBranch = { ...input, id: `br-${Date.now()}` };
        setState((s) => ({
          ...s,
          branches: [...s.branches, branch],
          auditLogs: pushAudit(s.auditLogs, 'Super Admin', 'Added new shop branch', `${branch.name} (${branch.city})`),
        }));
        showToast(`Branch "${branch.name}" added`);
      },

      toggleBranchActive: (id) => {
        setState((s) => ({
          ...s,
          branches: s.branches.map((b) => (b.id === id ? { ...b, active: !b.active } : b)),
        }));
      },

      addBrand: (input) => {
        const brand: Brand = { ...input, id: `brd-${Date.now()}` };
        setState((s) => ({
          ...s,
          brands: [...s.brands, brand],
          auditLogs: pushAudit(s.auditLogs, 'Super Admin', 'Added bicycle brand', brand.name),
        }));
        showToast(`Brand "${brand.name}" created`);
      },

      toggleBrandFeatured: (id) => {
        setState((s) => ({
          ...s,
          brands: s.brands.map((b) => (b.id === id ? { ...b, featured: !b.featured } : b)),
        }));
      },

      toggleBrandActive: (id) => {
        setState((s) => ({
          ...s,
          brands: s.brands.map((b) => (b.id === id ? { ...b, active: !b.active } : b)),
        }));
      },

      addProduct: (product, actor = 'Super Admin') => {
        setState((s) => {
          const existsBrand = s.brands.some((b) => b.name.toLowerCase() === product.brand.toLowerCase());
          const nextBrands = existsBrand
            ? s.brands
            : [
                ...s.brands,
                {
                  id: `brd-${Date.now()}`,
                  name: product.brand,
                  origin: 'India',
                  tagline: 'CycleHub catalog brand',
                  accentColor: '#0f5f3c',
                  featured: false,
                  active: true,
                },
              ];
          return {
            ...s,
            products: [product, ...s.products],
            brands: nextBrands,
            auditLogs: pushAudit(s.auditLogs, actor, 'Added product listing', `${product.title} (${product.images.length} photos)`),
          };
        });
        showToast(`${product.title} published live`);
      },

      updateProduct: (product, actor = 'Super Admin') => {
        setState((s) => ({
          ...s,
          products: s.products.map((p) => (p.id === product.id ? product : p)),
          auditLogs: pushAudit(s.auditLogs, actor, 'Updated product', product.title),
        }));
        showToast(`${product.title} updated`);
      },

      deleteProduct: (id, actor = 'Super Admin') => {
        setState((s) => {
          const target = s.products.find((p) => p.id === id);
          return {
            ...s,
            products: s.products.filter((p) => p.id !== id),
            cart: s.cart.filter((c) => c.productId !== id),
            wishlist: s.wishlist.filter((w) => w !== id),
            compareIds: s.compareIds.filter((c) => c !== id),
            auditLogs: pushAudit(s.auditLogs, actor, 'Deleted product', target?.title ?? id),
          };
        });
        showToast('Product removed');
      },

      setProductVerification: (id, status) => {
        setState((s) => {
          const target = s.products.find((p) => p.id === id);
          return {
            ...s,
            products: s.products.map((p) => (p.id === id ? { ...p, verificationStatus: status } : p)),
            auditLogs: pushAudit(s.auditLogs, 'Super Admin', `Marked product ${status}`, target?.title ?? id),
          };
        });
        showToast(`Status updated to ${status}`);
      },

      adjustBranchStock: (productId, branchId, delta, actor = 'Super Admin') => {
        setState((s) => {
          const branch = s.branches.find((b) => b.id === branchId);
          const prod = s.products.find((p) => p.id === productId);
          if (!prod || !branch) return s;
          const nextBranchStock = {
            ...prod.branchStock,
            [branchId]: Math.max(0, (prod.branchStock[branchId] ?? 0) + delta),
          };
          const move: StockMovement = {
            id: `STM-${Date.now().toString().slice(-5)}`,
            productId,
            productTitle: prod.title,
            branchId,
            branchName: branch.name,
            type: 'Manual Adjust',
            qtyChange: delta,
            reference: 'ADJ',
            actor,
            timestamp: nowLabel(),
          };
          return {
            ...s,
            products: s.products.map((p) =>
              p.id === productId ? { ...p, branchStock: nextBranchStock, stock: totalStockFromBranches(nextBranchStock) } : p
            ),
            stockMovements: [move, ...s.stockMovements.slice(0, 99)],
          };
        });
      },

      transferBranchStock: (productId, fromBranchId, toBranchId, qty, actor = 'Super Admin') => {
        if (fromBranchId === toBranchId || qty <= 0) return false;
        const prod = state.products.find((p) => p.id === productId);
        const fromBr = state.branches.find((b) => b.id === fromBranchId);
        const toBr = state.branches.find((b) => b.id === toBranchId);
        if (!prod || !fromBr || !toBr) return false;
        if ((prod.branchStock[fromBranchId] ?? 0) < qty) {
          showToast(`Insufficient stock at ${fromBr.name}`);
          return false;
        }
        setState((s) => {
          const target = s.products.find((p) => p.id === productId);
          if (!target) return s;
          const nextBs = {
            ...target.branchStock,
            [fromBranchId]: (target.branchStock[fromBranchId] ?? 0) - qty,
            [toBranchId]: (target.branchStock[toBranchId] ?? 0) + qty,
          };
          const ts = nowLabel();
          const ref = `TRF-${Math.floor(100 + Math.random() * 899)}`;
          return {
            ...s,
            products: s.products.map((p) =>
              p.id === productId ? { ...p, branchStock: nextBs, stock: totalStockFromBranches(nextBs) } : p
            ),
            stockMovements: [
              { id: `STM-I-${Date.now()}`, productId, productTitle: target.title, branchId: toBranchId, branchName: toBr.name, type: 'Transfer In', qtyChange: qty, reference: ref, actor, timestamp: ts },
              { id: `STM-O-${Date.now()}`, productId, productTitle: target.title, branchId: fromBranchId, branchName: fromBr.name, type: 'Transfer Out', qtyChange: -qty, reference: ref, actor, timestamp: ts },
              ...s.stockMovements.slice(0, 96),
            ],
            auditLogs: pushAudit(s.auditLogs, actor, `Transferred ${qty} units`, `${target.title} (${fromBr.name} → ${toBr.name})`),
          };
        });
        showToast(`Transferred ${qty} units to ${toBr.name}`);
        return true;
      },

      addSupplier: (input) => {
        const sup: Supplier = { ...input, id: `sup-${Date.now()}`, totalPurchased: 0 };
        setState((s) => ({
          ...s,
          suppliers: [sup, ...s.suppliers],
          auditLogs: pushAudit(s.auditLogs, 'Super Admin', 'Added supplier', sup.name),
        }));
        showToast(`Supplier "${sup.name}" added`);
      },

      recordPurchase: (input) => {
        setState((s) => {
          const sup = s.suppliers.find((x) => x.id === input.supplierId);
          const br = s.branches.find((x) => x.id === input.branchId);
          const prod = s.products.find((x) => x.id === input.productId);
          if (!sup || !br || !prod) return s;

          const base = input.qty * input.unitCost;
          const taxAmount = Math.round(base * 0.12);
          const totalCost = base + taxAmount;
          const id = `PUR-${Math.floor(910 + Math.random() * 900)}`;

          const purchase: PurchaseRecord = {
            ...input,
            id,
            supplierName: sup.name,
            branchName: br.name,
            productTitle: prod.title,
            sku: prod.sku,
            taxAmount,
            totalCost,
          };

          const nextBs = {
            ...prod.branchStock,
            [br.id]: (prod.branchStock[br.id] ?? 0) + input.qty,
          };

          return {
            ...s,
            purchases: [purchase, ...s.purchases],
            suppliers: s.suppliers.map((x) => (x.id === sup.id ? { ...x, totalPurchased: x.totalPurchased + totalCost } : x)),
            products: s.products.map((p) =>
              p.id === prod.id
                ? { ...p, costPrice: input.unitCost, branchStock: nextBs, stock: totalStockFromBranches(nextBs) }
                : p
            ),
            stockMovements: [
              {
                id: `STM-${Date.now()}`,
                productId: prod.id,
                productTitle: prod.title,
                branchId: br.id,
                branchName: br.name,
                type: 'Purchase In',
                qtyChange: input.qty,
                reference: id,
                actor: 'Super Admin',
                timestamp: nowLabel(),
              },
              ...s.stockMovements.slice(0, 98),
            ],
            auditLogs: pushAudit(s.auditLogs, 'Super Admin', `Recorded purchase ${id}`, `${sup.name} · ${prod.title} ×${input.qty}`),
          };
        });
        showToast('Purchase recorded & branch stock updated');
      },

      addStaff: (input) => {
        const branch = state.branches.find((b) => b.id === input.branchId) ?? state.branches[0];
        const staffMember: StaffMember = {
          ...input,
          id: `stf-${Date.now()}`,
          staffCode: `EMP-${Math.floor(110 + Math.random() * 880)}`,
          branchName: branch.name,
          assignedJobs: 0,
          createdAt: nowLabel().slice(0, 10),
        };
        setState((s) => ({
          ...s,
          staff: [staffMember, ...s.staff],
          auditLogs: pushAudit(s.auditLogs, 'Super Admin', 'Created staff & POS login', `${staffMember.name} (${staffMember.username})`),
        }));
        showToast(`Staff login created: ${staffMember.username}`);
        return staffMember;
      },

      updateStaffCredentials: (id, username, pin, posAccess) => {
        setState((s) => ({
          ...s,
          staff: s.staff.map((st) => (st.id === id ? { ...st, username: username.trim(), pin: pin.trim(), posAccess } : st)),
        }));
        showToast('Staff POS credentials updated');
      },

      updateStaffProfile: (id, updates) => {
        setState((s) => ({
          ...s,
          staff: s.staff.map((st) => (st.id === id ? { ...st, ...updates } : st)),
          auditLogs: pushAudit(s.auditLogs, updates.name ?? 'Staff', 'Updated staff profile/photo', id),
        }));
        showToast('Staff profile updated');
      },

      toggleStaffActive: (id) => {
        setState((s) => ({
          ...s,
          staff: s.staff.map((st) => (st.id === id ? { ...st, active: !st.active } : st)),
        }));
      },

      loginPosStaff: (username, pin, openingCash) => {
        const match = state.staff.find(
          (st) => st.username.toLowerCase() === username.trim().toLowerCase() && st.pin === pin.trim()
        );
        if (!match) return { ok: false, error: 'Invalid username or PIN. Check credentials in Super Admin → Staff.' };
        if (!match.active) return { ok: false, error: 'This staff account is currently inactive.' };
        if (!match.posAccess) return { ok: false, error: 'POS billing access is not enabled for this role.' };

        const branch = state.branches.find((b) => b.id === match.branchId) ?? state.branches[0];
        const prevHandover = Math.max(0, Math.round(state.lastHandoverByBranch[branch.id] ?? 0));
        const startCash =
          typeof openingCash === 'number' && Number.isFinite(openingCash)
            ? Math.max(0, Math.round(openingCash))
            : prevHandover;

        const newShift: PosShift = {
          id: `SHF-${Math.floor(1000 + Math.random() * 8999)}`,
          branchId: branch.id,
          branchName: branch.name,
          staffId: match.id,
          staffName: match.name,
          previousHandoverCash: prevHandover,
          openingCash: startCash,
          cashSales: 0,
          nonCashSales: 0,
          billsCount: 0,
          expectedClosingCash: startCash,
          status: 'Open',
          openedAt: nowLabel(),
        };

        setState((s) => ({
          ...s,
          activePosStaffId: match.id,
          activePosShiftId: newShift.id,
          posShifts: [newShift, ...s.posShifts],
          auditLogs: pushAudit(
            s.auditLogs,
            match.name,
            `Opened POS shift ${newShift.id}`,
            `${match.branchName} · Opening Cash ₹${startCash.toLocaleString('en-IN')} (Prev ₹${prevHandover.toLocaleString('en-IN')})`
          ),
        }));
        showToast(`Shift ${newShift.id} started · Opening cash ₹${startCash.toLocaleString('en-IN')}`);
        return { ok: true, staff: match, shift: newShift };
      },

      ensureActivePosShift: () => {
        if (!state.activePosStaffId) return null;
        const existingOpen = state.posShifts.find(
          (sh) => sh.id === state.activePosShiftId && sh.status === 'Open'
        );
        if (existingOpen) return existingOpen;

        const byStaffOpen = state.posShifts.find(
          (sh) => sh.staffId === state.activePosStaffId && sh.status === 'Open'
        );
        if (byStaffOpen) {
          setState((s) => ({ ...s, activePosShiftId: byStaffOpen.id }));
          return byStaffOpen;
        }

        // Legacy session recovery: create a shift seamlessly so Close Shift & Sign Off always works
        const st = state.staff.find((m) => m.id === state.activePosStaffId);
        if (!st) return null;
        const br = state.branches.find((b) => b.id === st.branchId) ?? state.branches[0];
        const prevHandover = Math.max(0, Math.round(state.lastHandoverByBranch[br.id] ?? 0));
        const recovered: PosShift = {
          id: `SHF-${Math.floor(1000 + Math.random() * 8999)}`,
          branchId: br.id,
          branchName: br.name,
          staffId: st.id,
          staffName: st.name,
          previousHandoverCash: prevHandover,
          openingCash: prevHandover,
          cashSales: 0,
          nonCashSales: 0,
          billsCount: 0,
          expectedClosingCash: prevHandover,
          status: 'Open',
          openedAt: nowLabel(),
        };
        setState((s) => ({
          ...s,
          activePosShiftId: recovered.id,
          posShifts: [recovered, ...s.posShifts],
        }));
        return recovered;
      },

      closePosShiftAndSignOut: (countedCash, handoverNote) => {
        const cleanCounted = Math.max(0, Math.round(Number.isFinite(countedCash) ? countedCash : 0));
        const st = state.staff.find((m) => m.id === state.activePosStaffId);
        if (!st) {
          setState((s) => ({ ...s, activePosStaffId: null, activePosShiftId: null }));
          return null;
        }
        const br = state.branches.find((b) => b.id === st.branchId) ?? state.branches[0];
        const openShift =
          state.posShifts.find((sh) => sh.id === state.activePosShiftId && sh.status === 'Open') ??
          state.posShifts.find((sh) => sh.staffId === st.id && sh.status === 'Open');

        const basePrev = Math.max(0, Math.round(state.lastHandoverByBranch[br.id] ?? 0));
        const targetShift: PosShift = openShift ?? {
          id: `SHF-${Math.floor(1000 + Math.random() * 8999)}`,
          branchId: br.id,
          branchName: br.name,
          staffId: st.id,
          staffName: st.name,
          previousHandoverCash: basePrev,
          openingCash: basePrev,
          cashSales: 0,
          nonCashSales: 0,
          billsCount: 0,
          expectedClosingCash: basePrev,
          status: 'Open',
          openedAt: nowLabel(),
        };

        const variance = cleanCounted - targetShift.expectedClosingCash;
        const varianceStatus: ShiftVarianceStatus =
          variance === 0 ? 'Matched' : variance > 0 ? 'Surplus' : 'Shortage';

        const closedShift: PosShift = {
          ...targetShift,
          countedCash: cleanCounted,
          variance,
          varianceStatus,
          handoverNote: handoverNote?.trim() || undefined,
          status: 'Closed',
          closedAt: nowLabel(),
        };

        setState((s) => {
          const exists = s.posShifts.some((sh) => sh.id === closedShift.id);
          const nextShifts = exists
            ? s.posShifts.map((sh) => (sh.id === closedShift.id ? closedShift : sh))
            : [closedShift, ...s.posShifts];
          return {
            ...s,
            posShifts: nextShifts,
            lastHandoverByBranch: {
              ...s.lastHandoverByBranch,
              [closedShift.branchId]: cleanCounted,
            },
            activePosStaffId: null,
            activePosShiftId: null,
            auditLogs: pushAudit(
              s.auditLogs,
              st.name,
              `Closed POS shift ${closedShift.id} (${varianceStatus})`,
              `${closedShift.branchName} · Expected ₹${closedShift.expectedClosingCash.toLocaleString('en-IN')} · Handover ₹${cleanCounted.toLocaleString('en-IN')}`
            ),
          };
        });

        const diffLabel =
          variance === 0
            ? 'Matched'
            : variance > 0
              ? `Surplus +₹${variance.toLocaleString('en-IN')}`
              : `Shortage -₹${Math.abs(variance).toLocaleString('en-IN')}`;
        showToast(`Shift ${closedShift.id} closed (${diffLabel}) & signed off`);
        return closedShift;
      },

      logoutPosStaff: () => {
        setState((s) => ({ ...s, activePosStaffId: null, activePosShiftId: null }));
        showToast('Signed out of POS terminal');
      },

      addToCart: (productId, qty = 1) => {
        setState((s) => {
          const product = s.products.find((p) => p.id === productId);
          if (!product || product.stock <= 0) return s;
          const existing = s.cart.find((c) => c.productId === productId);
          const nextQty = Math.min(product.stock, (existing?.qty ?? 0) + qty);
          const cart = existing
            ? s.cart.map((c) => (c.productId === productId ? { ...c, qty: nextQty } : c))
            : [...s.cart, { productId, qty: nextQty }];
          return { ...s, cart };
        });
        showToast('Added to shopping bag');
      },

      updateCartQty: (productId, qty) => {
        setState((s) => {
          if (qty <= 0) return { ...s, cart: s.cart.filter((c) => c.productId !== productId) };
          const product = s.products.find((p) => p.id === productId);
          const capped = product ? Math.min(product.stock, qty) : qty;
          return { ...s, cart: s.cart.map((c) => (c.productId === productId ? { ...c, qty: capped } : c)) };
        });
      },

      removeFromCart: (productId) => setState((s) => ({ ...s, cart: s.cart.filter((c) => c.productId !== productId) })),
      clearCart: () => setState((s) => ({ ...s, cart: [] })),

      toggleWishlist: (productId) => {
        setState((s) => ({
          ...s,
          wishlist: s.wishlist.includes(productId) ? s.wishlist.filter((id) => id !== productId) : [...s.wishlist, productId],
        }));
      },

      toggleCompare: (productId) => {
        setState((s) => {
          if (s.compareIds.includes(productId)) return { ...s, compareIds: s.compareIds.filter((id) => id !== productId) };
          if (s.compareIds.length >= 3) {
            showToast('Compare up to 3 bicycles');
            return s;
          }
          return { ...s, compareIds: [...s.compareIds, productId] };
        });
      },

      clearCompare: () => setState((s) => ({ ...s, compareIds: [] })),

      placeOrder: (orderInput) => {
        const prefix = orderInput.channel === 'POS' ? 'POS' : 'ORD';
        const order: Order = {
          ...orderInput,
          id: `${prefix}-${Math.floor(1100 + Math.random() * 8800)}`,
          createdAt: nowLabel(),
        };
        setState((s) => {
          const nextMoves: StockMovement[] = [];
          const nextProducts = s.products.map((p) => {
            const match = order.items.find((i) => i.productId === p.id);
            if (!match) return p;
            const brId = order.branchId || p.branchId;
            const nextBs = {
              ...p.branchStock,
              [brId]: Math.max(0, (p.branchStock[brId] ?? 0) - match.qty),
            };
            nextMoves.push({
              id: `STM-${Date.now()}-${p.id}`,
              productId: p.id,
              productTitle: p.title,
              branchId: brId,
              branchName: order.branchName,
              type: order.channel === 'POS' ? 'POS Sale' : 'Online Sale',
              qtyChange: -match.qty,
              reference: order.id,
              actor: order.cashierName ?? order.channel,
              timestamp: nowLabel(),
            });
            return { ...p, branchStock: nextBs, stock: totalStockFromBranches(nextBs) };
          });
          let nextPosShifts = s.posShifts;
          let nextActiveShiftId = s.activePosShiftId;
          if (order.channel === 'POS') {
            const cashAdded =
              typeof order.cashCollected === 'number' && Number.isFinite(order.cashCollected)
                ? Math.max(0, Math.min(order.total, Math.round(order.cashCollected)))
                : order.paymentMethod === 'Cash'
                  ? order.total
                  : 0;
            const nonCashAdded = Math.max(0, order.total - cashAdded);

            const targetShiftIdx = s.posShifts.findIndex(
              (sh) => sh.status === 'Open' && (sh.id === s.activePosShiftId || sh.staffId === s.activePosStaffId)
            );
            if (targetShiftIdx >= 0) {
              const cur = s.posShifts[targetShiftIdx];
              const updatedShift: PosShift = {
                ...cur,
                cashSales: cur.cashSales + cashAdded,
                nonCashSales: cur.nonCashSales + nonCashAdded,
                billsCount: cur.billsCount + 1,
                expectedClosingCash: cur.openingCash + cur.cashSales + cashAdded,
              };
              nextPosShifts = s.posShifts.map((sh, i) => (i === targetShiftIdx ? updatedShift : sh));
              nextActiveShiftId = updatedShift.id;
            } else if (s.activePosStaffId) {
              // Legacy session without an open shift: auto-open one so drawer cash increments live
              const prevHandover = Math.max(0, Math.round(s.lastHandoverByBranch[order.branchId] ?? 0));
              const autoShift: PosShift = {
                id: `SHF-${Math.floor(1000 + Math.random() * 8999)}`,
                branchId: order.branchId,
                branchName: order.branchName,
                staffId: s.activePosStaffId,
                staffName: order.cashierName ?? 'Cashier',
                previousHandoverCash: prevHandover,
                openingCash: prevHandover,
                cashSales: cashAdded,
                nonCashSales: nonCashAdded,
                billsCount: 1,
                expectedClosingCash: prevHandover + cashAdded,
                status: 'Open',
                openedAt: nowLabel(),
              };
              nextPosShifts = [autoShift, ...s.posShifts];
              nextActiveShiftId = autoShift.id;
            }
          }
          return {
            ...s,
            products: nextProducts,
            stockMovements: [...nextMoves, ...s.stockMovements].slice(0, 100),
            orders: [order, ...s.orders],
            posShifts: nextPosShifts,
            activePosShiftId: nextActiveShiftId,
            cart: order.channel === 'POS' ? s.cart : [],
            auditLogs: pushAudit(s.auditLogs, order.cashierName ?? order.channel, `Completed ${order.channel} order`, `${order.id} · ₹${order.total.toLocaleString('en-IN')}`),
          };
        });
        showToast(`${order.id} confirmed & branch stock updated`);
        return order;
      },

      updateOrderStatus: (orderId, status) => {
        setState((s) => ({
          ...s,
          orders: s.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
          auditLogs: pushAudit(s.auditLogs, 'Operations', `Order status -> ${status}`, orderId),
        }));
        showToast(`${orderId} updated to ${status}`);
      },

      addServiceBooking: (input) => {
        const br = state.branches.find((b) => b.id === input.branchId) ?? state.branches[0];
        const booking: ServiceBooking = {
          ...input,
          id: `SRV-${Math.floor(310 + Math.random() * 680)}`,
          branchName: br.name,
          status: 'Requested',
          createdAt: nowLabel(),
        };
        setState((s) => ({
          ...s,
          services: [booking, ...s.services],
          auditLogs: pushAudit(s.auditLogs, booking.customerName, 'Booked service job', `${booking.id} · ${br.name}`),
        }));
        showToast(`Service ${booking.id} booked at ${br.name}`);
        return booking;
      },

      updateServiceJob: (id, updates) => {
        setState((s) => ({
          ...s,
          services: s.services.map((srv) => (srv.id === id ? { ...srv, ...updates } : srv)),
        }));
        showToast(`Service job ${id} updated`);
      },

      addReview: (input) => {
        const review: Review = {
          ...input,
          id: `REV-${Date.now().toString().slice(-4)}`,
          status: 'Published',
          createdAt: nowLabel().slice(0, 10),
        };
        setState((s) => {
          const nextProducts = review.productId
            ? s.products.map((p) => {
                if (p.id !== review.productId) return p;
                const count = p.reviewCount + 1;
                const avg = Number(((p.rating * p.reviewCount + review.rating) / count).toFixed(1));
                return { ...p, rating: avg, reviewCount: count };
              })
            : s.products;
          return {
            ...s,
            reviews: [review, ...s.reviews],
            products: nextProducts,
            auditLogs: pushAudit(
              s.auditLogs,
              review.customerName,
              'Submitted customer review',
              `${review.orderId ? `${review.orderId} · ` : ''}${review.productTitle} (${review.rating}★)`
            ),
          };
        });
        showToast('Thank you! Review published & sent to Super Admin');
      },

      updateReviewStatus: (id, status, adminReply) => {
        setState((s) => ({
          ...s,
          reviews: s.reviews.map((r) => (r.id === id ? { ...r, status, adminReply: adminReply ?? r.adminReply } : r)),
        }));
        showToast(`Review marked ${status}`);
      },

      toggleCoupon: (code) => {
        setState((s) => ({
          ...s,
          coupons: s.coupons.map((c) => (c.code === code ? { ...c, active: !c.active } : c)),
        }));
      },

      addCoupon: (coupon) => {
        setState((s) => ({ ...s, coupons: [coupon, ...s.coupons] }));
        showToast(`Coupon ${coupon.code} added`);
      },

      resolveComplaint: (id) => {
        setState((s) => ({
          ...s,
          complaints: s.complaints.map((c) => (c.id === id ? { ...c, status: 'Resolved' } : c)),
        }));
        showToast(`Ticket ${id} resolved`);
      },

      addComplaint: (input) => {
        const ticket: Complaint = {
          ...input,
          id: `CMP-${Math.floor(45 + Math.random() * 900)}`,
          status: 'Open',
          createdAt: nowLabel(),
        };
        setState((s) => ({ ...s, complaints: [ticket, ...s.complaints] }));
        showToast(`Ticket ${ticket.id} submitted`);
      },

      holdPosBill: (bill) => {
        setState((s) => ({
          ...s,
          heldBills: [{ ...bill, id: `HLD-${Math.floor(100 + Math.random() * 899)}`, heldAt: nowLabel() }, ...s.heldBills],
        }));
        showToast('Bill placed on hold');
      },

      removeHeldPosBill: (id) => setState((s) => ({ ...s, heldBills: s.heldBills.filter((b) => b.id !== id) })),

      resetDemoData: () => {
        localStorage.removeItem(STORAGE_KEY);
        setState(getDefaults());
        showToast('CYCLE demo data reset to fresh defaults');
      },
    }),
    [state, toast]
  );

  return <CycleHubContext.Provider value={value}>{children}</CycleHubContext.Provider>;
}

export function useCycleHub() {
  const ctx = useContext(CycleHubContext);
  if (!ctx) throw new Error('useCycleHub must be used within CycleHubProvider');
  return ctx;
}
