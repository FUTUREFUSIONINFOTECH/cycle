export type WorkspaceView = 'website' | 'mobile' | 'admin' | 'seller' | 'dual';

export type ThemeId =
  | 'emerald'
  | 'cobalt'
  | 'crimson'
  | 'indigo'
  | 'terracotta'
  | 'teal'
  | 'plum'
  | 'carbon';

export type Language = 'en' | 'ta';

export type ProductGroup = 'bicycle' | 'accessory' | 'spare';

export type CycleCategory =
  | 'Baby & Toddler'
  | 'Kids Cycles'
  | 'Teen Cycles'
  | 'Mountain Bikes'
  | 'Road Bikes'
  | 'City & Commuter'
  | 'Hybrid Cycles'
  | 'Sports & Racing'
  | 'Gear Cycles'
  | 'Non-Gear Cycles'
  | 'Accessories'
  | 'Spare Parts';

export type ProductCondition = 'New' | 'Used';
export type UsedGrade = 'Excellent' | 'Good' | 'Fair' | 'For Parts';
export type VerificationStatus = 'Approved' | 'Pending Verification' | 'Rejected';

export interface ShopBranch {
  id: string;
  code: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  managerName: string;
  hours: string;
  serviceModes: ('Shop Visit' | 'Home Service' | 'Pickup & Drop')[];
  monthlyTarget: number;
  active: boolean;
}

export interface Brand {
  id: string;
  name: string;
  origin: string;
  tagline: string;
  accentColor: string;
  featured: boolean;
  active: boolean;
}

export interface ProductSpecs {
  wheelSize: string;
  frameSize: string;
  gearType: string;
  frameMaterial: string;
  weight?: string;
  brakes?: string;
  color: string;
  ageGroup: string;
}

export interface Product {
  id: string;
  sku: string;
  barcode: string;
  title: string;
  brand: string;
  group: ProductGroup;
  category: CycleCategory;
  condition: ProductCondition;
  usedGrade?: UsedGrade;
  purchaseYear?: string;
  knownDefects?: string;
  frameSerial?: string;
  costPrice: number; // Wholesale purchase cost for profit & purchase reports
  price: number;
  discountPercent: number;
  stock: number; // Aggregate across branches (kept synced with branchStock)
  branchStock: Record<string, number>;
  lowStockThreshold: number;
  branchId: string; // Primary branch
  branchName: string;
  images: string[];
  description: string;
  warrantyMonths: number;
  returnDays: number;
  emiAvailable: boolean;
  tradeInEligible: boolean;
  storePickup: boolean;
  rating: number;
  reviewCount: number;
  verificationStatus: VerificationStatus;
  specs: ProductSpecs;
  featured?: boolean;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  city: string;
  gstNumber: string;
  category: string;
  totalPurchased: number;
}

export interface PurchaseRecord {
  id: string;
  invoiceNumber: string;
  supplierId: string;
  supplierName: string;
  branchId: string;
  branchName: string;
  productId: string;
  productTitle: string;
  sku: string;
  qty: number;
  unitCost: number;
  taxAmount: number;
  totalCost: number;
  paymentStatus: 'Paid' | 'Credit Pending' | 'Partial';
  receivedDate: string;
  notes?: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  productTitle: string;
  branchId: string;
  branchName: string;
  type: 'Purchase In' | 'Online Sale' | 'POS Sale' | 'Transfer Out' | 'Transfer In' | 'Manual Adjust';
  qtyChange: number;
  reference: string;
  actor: string;
  timestamp: string;
}

export type OrderStatus =
  | 'Order Created'
  | 'Accepted'
  | 'Packed'
  | 'Dispatched'
  | 'Delivered'
  | 'Cancelled'
  | 'Return Requested';

export interface OrderItem {
  productId: string;
  title: string;
  brand: string;
  sku: string;
  image: string;
  qty: number;
  price: number;
  costPrice: number;
  serialNumber?: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  address: string;
  branchId: string;
  branchName: string;
  channel: 'Website' | 'Mobile App' | 'POS';
  fulfillment: 'Home Delivery' | 'Store Pickup';
  paymentMethod: 'UPI' | 'Online Card' | 'Cash on Delivery' | 'EMI' | 'Cash' | 'Split Tender';
  paymentStatus: 'Paid' | 'Pending COD' | 'Refunded';
  cashCollected?: number; // Actual cash put into drawer (Cash or Split Tender cash part)
  cashierName?: string;
  couponCode?: string;
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  items: OrderItem[];
  createdAt: string;
}

export type ServiceMode = 'Shop Visit' | 'Home Service' | 'Pickup & Drop';
export type ServiceStatus =
  | 'Requested'
  | 'Confirmed'
  | 'Mechanic Assigned'
  | 'Inspection'
  | 'Estimate Awaiting Approval'
  | 'Repair in Progress'
  | 'Ready for Delivery'
  | 'Completed';

export interface ServiceBooking {
  id: string;
  customerName: string;
  customerPhone: string;
  bicycleName: string;
  frameSerial?: string;
  serviceType: string;
  mode: ServiceMode;
  address: string;
  preferredSlot: string;
  branchId: string;
  branchName: string;
  mechanicId?: string;
  mechanicName?: string;
  estimateAmount: number;
  status: ServiceStatus;
  notes?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  orderId?: string;
  productId?: string;
  productTitle: string;
  customerName: string;
  rating: number;
  title: string;
  comment: string;
  type: 'Product' | 'Service' | 'Shop';
  verifiedPurchase: boolean;
  status: 'Published' | 'Pending' | 'Hidden';
  adminReply?: string;
  createdAt: string;
}

export interface Coupon {
  code: string;
  title: string;
  discountType: 'percent' | 'fixed';
  value: number;
  minSpend: number;
  maxDiscount: number;
  active: boolean;
  usedCount: number;
}

export interface Complaint {
  id: string;
  subject: string;
  customerName: string;
  orderId?: string;
  branchName: string;
  category: 'Delivery' | 'Quality' | 'Service' | 'Refund' | 'Warranty';
  severity: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Review' | 'Resolved';
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

export type StaffRole = 'Branch Manager' | 'Cashier' | 'Sales Executive' | 'Mechanic' | 'Inventory Staff' | 'Delivery Staff';

export interface StaffMember {
  id: string;
  staffCode: string;
  name: string;
  photoUrl?: string;
  role: StaffRole;
  branchId: string;
  branchName: string;
  phone: string;
  email: string;
  username: string; // POS login username created by Super Admin
  pin: string;      // POS login PIN / password created by Super Admin
  posAccess: boolean;
  active: boolean;
  assignedJobs: number;
  createdAt: string;
}

export interface CustomerProfile {
  signedIn: boolean;
  name: string;
  email: string;
  phone: string;
  address: string;
  preferredBranchId: string;
  photoUrl?: string;
  notifyOrders: boolean;
  notifyOffers: boolean;
  password: string;
}

export interface AdminProfile {
  signedIn: boolean;
  name: string;
  email: string;
  phone: string;
  designation: string;
  companyName: string;
  photoUrl?: string;
  notifyLowStock: boolean;
  notifyReviews: boolean;
  password: string;
}

export interface CartItem {
  productId: string;
  qty: number;
}

export interface HeldPosBill {
  id: string;
  customerName: string;
  customerPhone: string;
  items: { productId: string; qty: number }[];
  heldAt: string;
}

export type ShiftVarianceStatus = 'Matched' | 'Surplus' | 'Shortage';

export interface PosShift {
  id: string;
  branchId: string;
  branchName: string;
  staffId: string;
  staffName: string;
  previousHandoverCash: number;
  openingCash: number;
  cashSales: number;
  nonCashSales: number;
  billsCount: number;
  expectedClosingCash: number;
  countedCash?: number;
  variance?: number;
  varianceStatus?: ShiftVarianceStatus;
  handoverNote?: string;
  status: 'Open' | 'Closed';
  openedAt: string;
  closedAt?: string;
}
