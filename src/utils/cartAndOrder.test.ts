import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSafeWhatsAppUrl,
  buildWhatsAppNotification,
  calculateCartSummary,
  NEXT_ORDER_STATUS,
  sanitizeIndonesianPhone,
} from './cartAndOrder';

test('calculateCartSummary computes subtotal, weight, and valid voucher discounts', () => {
  const summary = calculateCartSummary(
    [
      {
        productId: 'p1',
        name: 'Sakura Cardigan',
        price: 349000,
        weightGrams: 380,
        size: 'M',
        colorName: 'Sakura',
        imageUrl: '/img.jpg',
        quantity: 2,
      },
    ],
    'sakura10'
  );
  assert.equal(summary.subtotal, 698000);
  assert.equal(summary.totalWeightGrams, 760);
  assert.equal(summary.totalItems, 2);
  assert.equal(summary.discountAmount, 69800);
  assert.equal(summary.netSubtotal, 628200);
});

test('sanitizeIndonesianPhone and buildSafeWhatsAppUrl normalize numbers and block unsafe URLs', () => {
  assert.equal(sanitizeIndonesianPhone('0812-3456-7890'), '6281234567890');
  assert.equal(sanitizeIndonesianPhone('+62 813 9988 7766'), '6281399887766');

  const safeUrl = buildSafeWhatsAppUrl('081234567890', 'Halo Koharu');
  assert.ok(safeUrl.startsWith('https://wa.me/6281234567890?text='));

  const fallbackUrl = buildSafeWhatsAppUrl('javascript:alert(1)', 'test');
  assert.equal(fallbackUrl, 'https://wa.me/6281224008899');
});

test('buildWhatsAppNotification formats real-time tracking message and masks phone', () => {
  const notif = buildWhatsAppNotification({
    orderNumber: 'KHR-2612-1029',
    customerName: 'Nadia',
    phone: '081299887766',
    status: 'shipped',
    totalAmount: 420000,
    courierName: 'SiCepat',
    courierService: 'SiCepat BEST',
    trackingNumber: 'SCP-2612-5551234',
    paymentMethod: 'QRIS',
  });
  assert.equal(notif.recipientMasked, '0812••••7766');
  assert.ok(notif.message.includes('KHR-2612-1029'));
  assert.ok(notif.message.includes('SCP-2612-5551234'));
  assert.equal(NEXT_ORDER_STATUS.processing, 'shipped');
});
