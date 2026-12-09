export type ProductCategory = 'Outerwear' | 'Atasan' | 'Bawahan' | 'Dress' | 'Setelan';

export type SeasonalCollection =
  | 'Sakura Spring'
  | 'Autumn Kimono'
  | 'Summer Linen Look';

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  seasonalCollection: SeasonalCollection;
  price: number;
  stock: number;
  weightGrams: number;
  fabric: string;
  description: string;
  imageUrl: string;
  modelImageUrl?: string;
  sizes: string[];
  colorName: string;
  colorHex: string;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  weightGrams: number;
  size: string;
  colorName: string;
  imageUrl: string;
  quantity: number;
}

export type PaymentMethod =
  | 'QRIS'
  | 'Virtual Account BCA'
  | 'Virtual Account Mandiri'
  | 'Kartu Kredit Terenkripsi';

export type PaymentStatus = 'menunggu' | 'terverifikasi' | 'gagal';

export type OrderStatus =
  | 'pending_payment'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  size: string;
  quantity: number;
  unitPrice: number;
  imageUrl: string;
}

export interface WhatsAppNotification {
  id: string;
  status: OrderStatus;
  recipientMasked: string;
  recipientRaw?: string;
  message: string;
  sentAt: string;
  channel: 'WhatsApp Cloud Auto';
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  encryptedContact: string;
  encryptionIv: string;
  decryptedPreview?: {
    phone: string;
    address: string;
    postalCode: string;
  };
  destinationCity: string;
  courierName: string;
  courierService: string;
  shippingCost: number;
  subtotal: number;
  discountAmount?: number;
  totalAmount: number;
  totalWeightGrams: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  trackingNumber: string;
  items: OrderItemSnapshot[];
  whatsappLogs: WhatsAppNotification[];
  createdAt: string;
  updatedAt: string;
}

export interface IndonesianCity {
  id: string;
  name: string;
  province: string;
  zone: 1 | 2 | 3 | 4 | 5;
  postalPrefix: string;
}

export interface ShippingRate {
  id: string;
  courierCode: 'JNE' | 'JNT' | 'SICEPAT' | 'ANTERAJA' | 'POS' | 'PAXEL';
  courierName: string;
  service: string;
  etd: string;
  cost: number;
  chargeableKg: number;
  note: string;
}

export interface DecryptedPii {
  whatsapp: string;
  address: string;
  postalCode: string;
  cityId: string;
  notes: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoUrl: string;
  memberTier: 'Sakura Member' | 'Hanami VIP';
  isAdmin: boolean;
  isGuestDemo: boolean;
  pii: DecryptedPii;
  encryptedSnapshot?: {
    ciphertext: string;
    iv: string;
    algorithm: 'AES-256-GCM';
    updatedAt: string;
  };
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderRole: 'buyer' | 'seller';
  senderName: string;
  text: string;
  createdAt: string;
}

export interface ChatThread {
  id: string;
  userId: string;
  customerName: string;
  lastMessage: string;
  unreadByAdmin: boolean;
  unreadByUser: boolean;
  updatedAt: string;
  messages: ChatMessage[];
}

export type ActiveView = 'store' | 'catalog' | 'product' | 'shipping' | 'orders' | 'profile' | 'admin';
