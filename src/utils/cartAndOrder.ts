import type { CartItem, OrderStatus, WhatsAppNotification } from '../types/store';

export const VOUCHER_CODES: Record<string, { percent: number; label: string; minSubtotal: number }> = {
  SAKURA10: { percent: 10, label: 'Diskon Musim Sakura 10%', minSubtotal: 250000 },
  KOHARU15: { percent: 15, label: 'Diskon Pelanggan Baru 15%', minSubtotal: 450000 },
  HANAMI20: { percent: 20, label: 'Diskon Spesial Hanami 20%', minSubtotal: 600000 },
};

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function calculateCartSummary(items: CartItem[], voucherCode?: string) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalWeightGrams = items.reduce((sum, item) => sum + item.weightGrams * item.quantity, 0);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  let discountAmount = 0;
  let appliedVoucherLabel: string | null = null;
  const normalizedCode = (voucherCode || '').trim().toUpperCase();
  const voucher = normalizedCode ? VOUCHER_CODES[normalizedCode] : undefined;

  if (voucher && subtotal >= voucher.minSubtotal) {
    discountAmount = Math.round((subtotal * voucher.percent) / 100);
    appliedVoucherLabel = voucher.label;
  }

  return {
    subtotal,
    totalWeightGrams,
    totalItems,
    discountAmount,
    appliedVoucherLabel,
    netSubtotal: Math.max(0, subtotal - discountAmount),
  };
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; shortLabel: string; stepIndex: number; description: string }
> = {
  pending_payment: {
    label: 'Menunggu Pembayaran',
    shortLabel: 'Menunggu',
    stepIndex: 0,
    description: 'Pesanan dibuat dan menunggu verifikasi pembayaran aman.',
  },
  paid: {
    label: 'Pembayaran Diterima',
    shortLabel: 'Terbayar',
    stepIndex: 1,
    description: 'Pembayaran aman telah diterima, pesanan siap masuk antrean kemas.',
  },
  processing: {
    label: 'Sedang Dikemas di Atelier',
    shortLabel: 'Dikemas',
    stepIndex: 2,
    description: 'Busana diperiksa kualitasnya dan dibungkus kertas tisu sakura.',
  },
  shipped: {
    label: 'Dalam Pengiriman Kurir',
    shortLabel: 'Dikirim',
    stepIndex: 3,
    description: 'Paket telah diserahkan ke ekspedisi dan sedang menuju alamat Anda.',
  },
  delivered: {
    label: 'Pesanan Diterima',
    shortLabel: 'Selesai',
    stepIndex: 4,
    description: 'Paket telah tiba dengan selamat di tangan pelanggan.',
  },
  cancelled: {
    label: 'Pesanan Dibatalkan',
    shortLabel: 'Dibatalkan',
    stepIndex: -1,
    description: 'Pesanan telah dibatalkan.',
  },
};

export const NEXT_ORDER_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending_payment: 'paid',
  paid: 'processing',
  processing: 'shipped',
  shipped: 'delivered',
};

export function sanitizeIndonesianPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('62')) {
    return digits;
  }
  return `62${digits}`;
}

export function maskPhoneNumber(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length < 8) return '08••••••';
  return `${digits.slice(0, 4)}••••${digits.slice(-4)}`;
}

export function buildWhatsAppNotification(params: {
  orderNumber: string;
  customerName: string;
  phone: string;
  status: OrderStatus;
  totalAmount: number;
  courierName: string;
  courierService: string;
  trackingNumber: string;
  paymentMethod: string;
}): WhatsAppNotification {
  const sanitized = sanitizeIndonesianPhone(params.phone);
  const masked = maskPhoneNumber(params.phone);
  const formattedTotal = formatRupiah(params.totalAmount);

  const templates: Record<OrderStatus, string> = {
    pending_payment: `Halo ${params.customerName}, pesanan ${params.orderNumber} di Koharu Atelier sebesar ${formattedTotal} (${params.paymentMethod}) telah tercatat. Silakan selesaikan pembayaran agar segera kami kemas.`,
    paid: `Halo ${params.customerName}, pembayaran ${params.paymentMethod} untuk pesanan ${params.orderNumber} sebesar ${formattedTotal} telah terverifikasi aman. Tim Atelier Bandung segera menyiapkan paket Anda.`,
    processing: `Pesanan ${params.orderNumber} sedang dikemas rapi dengan kertas tisu sakura di Koharu Atelier dan dijadwalkan pickup kurir ${params.courierName}.`,
    shipped: `Kabar baik, ${params.customerName}! Pesanan ${params.orderNumber} telah dikirim via ${params.courierService} dengan nomor resi ${params.trackingNumber || 'menunggu input'}. Pantau pelacakan paket langsung di halaman Pesanan.`,
    delivered: `Pesanan ${params.orderNumber} telah diterima di tujuan. Terima kasih telah memilih karya lokal Koharu Atelier — semoga busana pastelnya membawa kehangatan setiap hari.`,
    cancelled: `Pesanan ${params.orderNumber} telah dibatalkan sesuai permintaan. Hubungi kami lewat Chat Penjual jika butuh bantuan lebih lanjut.`,
  };

  return {
    id: `wa-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    status: params.status,
    recipientMasked: masked,
    recipientRaw: sanitized,
    message: templates[params.status],
    sentAt: new Date().toISOString(),
    channel: 'WhatsApp Cloud Auto',
  };
}

/**
 * Builds a strictly sanitized https://wa.me/ URL blocking any javascript: or non-https injection.
 */
export function buildSafeWhatsAppUrl(rawPhone: string, message: string): string {
  const sanitizedDigits = sanitizeIndonesianPhone(rawPhone);
  if (!/^[0-9]{9,15}$/.test(sanitizedDigits)) {
    return 'https://wa.me/6281224008899';
  }
  const encodedText = encodeURIComponent(message.slice(0, 600));
  return `https://wa.me/${sanitizedDigits}?text=${encodedText}`;
}

export function generateOrderNumber(): string {
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `KHR-2612-${suffix}`;
}
