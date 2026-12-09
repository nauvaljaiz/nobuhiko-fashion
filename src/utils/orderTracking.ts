import type { Order, OrderStatus } from '../types/store';

export type TrackingStageId = 'placed' | 'on_the_way' | 'delivered';

export interface TrackingStageItem {
  id: TrackingStageId;
  stepNumber: 1 | 2 | 3;
  title: string;
  description: string;
  estimateLabel: string;
  completed: boolean;
  isCurrent: boolean;
  /** Whether the dashed connector below this stage should be highlighted pink */
  connectorActive: boolean;
}

function addDays(iso: string, days: number): Date {
  const base = new Date(iso);
  if (Number.isNaN(base.getTime())) {
    return new Date();
  }
  const next = new Date(base.getTime());
  next.setDate(next.getDate() + days);
  return next;
}

function formatEstimateDateId(date: Date): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

function formatDateTimeShortId(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

/**
 * Resolves how many of the 3 visual delivery stages are completed for a given OrderStatus.
 */
export function getCompletedStageCount(status: OrderStatus): 0 | 1 | 2 | 3 {
  switch (status) {
    case 'paid':
    case 'processing':
      return 1;
    case 'shipped':
      return 2;
    case 'delivered':
      return 3;
    case 'pending_payment':
    case 'cancelled':
    default:
      return 0;
  }
}

/**
 * Builds the 3 illustrated vertical tracking stages modeled on the pastel sakura tracking design:
 * 1. PESANAN DIBUAT
 * 2. DALAM PENGIRIMAN
 * 3. PESANAN DITERIMA
 */
export function buildOrderTrackingStages(order: Order): TrackingStageItem[] {
  const completedCount = getCompletedStageCount(order.orderStatus);
  const isExpress = /best|yes|next|express|kilat|paxel/i.test(order.courierService);
  const totalEstimateDays = isExpress ? 2 : 4;
  const transitEstimateDays = isExpress ? 1 : 2;
  const estimatedArrivalDate = formatEstimateDateId(addDays(order.createdAt, totalEstimateDays));

  const stage1Description =
    order.orderStatus === 'pending_payment'
      ? 'Pesanan Anda telah tercatat. Selesaikan pembayaran agar tim Atelier Bandung segera mengemasnya.'
      : order.orderStatus === 'processing'
        ? 'Pesanan Anda berhasil dibuat dan sedang dibungkus rapi dengan kertas tisu sakura di Atelier Bandung.'
        : 'Pesanan Anda berhasil dibuat dan telah selesai dikemas dengan rapi di Atelier Bandung.';

  const stage2Description =
    completedCount >= 2
      ? `Paket telah diserahkan ke kurir ${order.courierName} (${order.courierService}) dan sedang meluncur ke alamat Anda.`
      : `Setelah selesai dikemas, kurir ${order.courierName} (${order.courierService}) akan segera menjemput dan mengantarkan paket Anda.`;

  const stage3Description =
    completedCount === 3
      ? `Paket telah tiba dengan selamat di ${order.destinationCity}. Terima kasih telah memilih Koharu Atelier.`
      : `Kurir ${order.courierName} akan mengantarkan paket ke ${order.destinationCity} sesuai jadwal pengiriman.`;

  return [
    {
      id: 'placed',
      stepNumber: 1,
      title: 'PESANAN DIBUAT',
      description: stage1Description,
      estimateLabel:
        order.orderStatus === 'pending_payment'
          ? 'Status : Menunggu pembayaran'
          : `Estimasi pengiriman : ${totalEstimateDays} Hari`,
      completed: completedCount >= 1,
      isCurrent: order.orderStatus === 'pending_payment' || completedCount === 1,
      connectorActive: completedCount >= 1,
    },
    {
      id: 'on_the_way',
      stepNumber: 2,
      title: 'DALAM PENGIRIMAN',
      description: stage2Description,
      estimateLabel:
        completedCount >= 2
          ? `Estimasi tiba : ${transitEstimateDays} Hari`
          : `Estimasi waktu kirim : ${transitEstimateDays}–${totalEstimateDays} Hari`,
      completed: completedCount >= 2,
      isCurrent: completedCount === 2,
      connectorActive: completedCount >= 2,
    },
    {
      id: 'delivered',
      stepNumber: 3,
      title: 'PESANAN DITERIMA',
      description: stage3Description,
      estimateLabel:
        completedCount === 3
          ? `Diterima pada : ${formatDateTimeShortId(order.updatedAt)}`
          : `Perkiraan tiba : ${estimatedArrivalDate}`,
      completed: completedCount === 3,
      isCurrent: completedCount === 3,
      connectorActive: false,
    },
  ];
}
