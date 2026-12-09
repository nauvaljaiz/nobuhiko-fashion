import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCartSummary } from './cartAndOrder';
import {
  claimSakuraVoucher,
  getSakuraVoucherByCode,
  normalizeVoucherCode,
  pickBestEligibleVoucher,
  SAKURA_VOUCHERS,
} from './vouchers';

test('SAKURA_VOUCHERS defines valid Sakura seasonal voucher tiers', () => {
  assert.equal(SAKURA_VOUCHERS.length, 3);
  assert.equal(getSakuraVoucherByCode('sakura10')?.percent, 10);
  assert.equal(getSakuraVoucherByCode('KOHARU15')?.percent, 15);
  assert.equal(getSakuraVoucherByCode('hanami20')?.percent, 20);
  assert.equal(normalizeVoucherCode('  sakura10 '), 'SAKURA10');
});

test('claimSakuraVoucher claims valid codes idempotently and rejects unknown codes', () => {
  const first = claimSakuraVoucher([], 'sakura10');
  assert.equal(first.added, true);
  assert.deepEqual(first.nextClaimed, ['SAKURA10']);

  const duplicate = claimSakuraVoucher(first.nextClaimed, 'SAKURA10');
  assert.equal(duplicate.added, false);
  assert.deepEqual(duplicate.nextClaimed, ['SAKURA10']);

  const invalid = claimSakuraVoucher(first.nextClaimed, 'INVALID99');
  assert.equal(invalid.added, false);
  assert.deepEqual(invalid.nextClaimed, ['SAKURA10']);
});

test('pickBestEligibleVoucher selects highest eligible discount for cart subtotal', () => {
  const claimed = ['SAKURA10', 'KOHARU15', 'HANAMI20'];
  assert.equal(pickBestEligibleVoucher(claimed, 200000), null);
  assert.equal(pickBestEligibleVoucher(claimed, 349000)?.code, 'SAKURA10');
  assert.equal(pickBestEligibleVoucher(claimed, 500000)?.code, 'KOHARU15');
  assert.equal(pickBestEligibleVoucher(claimed, 650000)?.code, 'HANAMI20');
});

test('calculateCartSummary applies claimed HANAMI20 voucher accurately', () => {
  const summary = calculateCartSummary(
    [
      {
        productId: 'koharu-spring-set',
        name: 'Koharu Spring Lookbook Set',
        price: 625000,
        weightGrams: 720,
        size: 'M',
        colorName: 'Sakura & Cream',
        imageUrl: '/test.jpg',
        quantity: 1,
      },
    ],
    'HANAMI20'
  );
  assert.equal(summary.discountAmount, 125000);
  assert.equal(summary.netSubtotal, 500000);
  assert.equal(summary.appliedVoucherLabel, 'Diskon Spesial Hanami 20%');
});
