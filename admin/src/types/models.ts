export type UserRole = 'customer' | 'dealer' | 'admin';
export type DealerStatus = 'pending' | 'approved' | 'rejected';
export type ProductCategory = 'purifiers' | 'dispensers' | 'pumps' | 'filters' | 'spares';
export type OrderStatus = 'placed' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'test_paid';
export type ServiceType = 'installation' | 'ro_service' | 'filter_change' | 'repair';
export type ServiceStatus = 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';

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
  walletCredits: number;
  fcmToken?: string;
  createdAt: string;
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
  imageUrl: string;
  isFeatured?: boolean;
  isActive: boolean;
}

export interface OrderItem {
  productId: string;
  sku: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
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
  shippingAddress: {
    recipientName: string;
    phone: string;
    formattedAddress: string;
    lat: number;
    lng: number;
  };
  paymentId?: string;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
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
  address: {
    formattedAddress: string;
    lat: number;
    lng: number;
  };
  status: ServiceStatus;
  technicianName?: string;
  technicianNote?: string;
  createdAt: string;
  updatedAt: string;
}
