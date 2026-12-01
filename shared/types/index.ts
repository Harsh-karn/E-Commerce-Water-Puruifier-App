export type UserRole = 'customer' | 'dealer' | 'admin';

export type DealerStatus = 'pending' | 'approved' | 'rejected';

export type ProductCategory =
  | 'purifiers'
  | 'dispensers'
  | 'pumps'
  | 'filters'
  | 'spares';

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'test_paid';

export type ServiceType =
  | 'installation'
  | 'ro_service'
  | 'filter_change'
  | 'repair';

export type ServiceStatus =
  | 'pending'
  | 'assigned'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface SavedAddress {
  id: string;
  label: string;
  formattedAddress: string;
  city: string;
  state: string;
  pincode: string;
  lat: number;
  lng: number;
  landmark?: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  dealerStatus?: DealerStatus;
  businessName?: string;
  gstNumber?: string;
  referralCode: string;
  referredBy?: string;
  referralUsed?: boolean;
  walletCredits: number;
  fcmToken?: string;
  addresses: SavedAddress[];
  createdAt: string;
  updatedAt?: string;
}

export interface ProductSpecs {
  technology?: string;
  capacity?: string;
  flowRate?: string;
  tdsRange?: string;
  warranty?: string;
  power?: string;
  dimensions?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  retailPrice: number;
  dealerPrice: number;
  minDealerQty: number;
  stock: number;
  rating: number;
  reviewCount: number;
  description: string;
  highlights: string[];
  specs: ProductSpecs;
  imageUrl: string;
  gallery?: string[];
  isFeatured?: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  sku: string;
  name: string;
  category: ProductCategory;
  imageUrl: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface ShippingAddress {
  recipientName: string;
  phone: string;
  formattedAddress: string;
  city?: string;
  state?: string;
  pincode?: string;
  lat: number;
  lng: number;
  landmark?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  userRole: UserRole;
  items: OrderItem[];
  subtotal: number;
  referralDiscount: number;
  total: number;
  shippingAddress: ShippingAddress;
  paymentMethod: 'razorpay_test' | 'cod_test';
  paymentId?: string;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceBooking {
  id: string;
  bookingNumber: string;
  userId: string;
  customerName: string;
  phone: string;
  email: string;
  purifierModel: string;
  serviceType: ServiceType;
  issueDescription: string;
  preferredDate: string;
  preferredSlot: string;
  address: ShippingAddress;
  status: ServiceStatus;
  technicianName?: string;
  technicianNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'order' | 'dealer' | 'service' | 'promo' | 'referral';
  relatedId?: string;
  read: boolean;
  createdAt: string;
}

export interface AutomationLog {
  id: string;
  productId: string;
  productName: string;
  caption: string;
  hashtags: string[];
  generatedImageUrl: string;
  instagramPostId?: string;
  whatsappStatusSent?: boolean;
  status: 'success' | 'partial' | 'failed';
  error?: string;
  createdAt: string;
}
