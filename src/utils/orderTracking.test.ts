import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { Order } from '../types/store.ts';
import { buildOrderTrackingStages, getCompletedStageCount } from './orderTracking.ts';

function makeOrder(status: Order['orderStatus'], courierService = 'SiCepat BEST (Besok Sampai)'): Order {
  return {
    id: 'ord-test-1',
    orderNumber: 'KHR-2612-9001',
    userId: 'u-1',
    customerName: 'Ayu',
    encryptedContact: 'enc',
    encryptionIv: 'iv',
    destinationCity: 'Jakarta Selatan, DKI Jakarta',
    courierName: 'SiCepat',
    courierService,
    shippingCost: 18000,
    subtotal: 349000,
    totalAmount: 367000,
    totalWeightGrams: 380,
    paymentMethod: 'QRIS',
    paymentStatus: 'terverifikasi',
    orderStatus: status,
    trackingNumber: status === 'shipped' || status === 'delivered' ? 'SCP-2612-112233' : '',
    items: [],
    whatsappLogs: [],
    createdAt: '2026-12-07T09:00:00.000Z',
    updatedAt: '2026-12-08T11:00:00.000Z',
  };
}

describe('orderTracking', () => {
  it('maps each OrderStatus to the exact number of completed visual stages', () => {
    assert.equal(getCompletedStageCount('pending_payment'), 0);
    assert.equal(getCompletedStageCount('paid'), 1);
    assert.equal(getCompletedStageCount('processing'), 1);
    assert.equal(getCompletedStageCount('shipped'), 2);
    assert.equal(getCompletedStageCount('delivered'), 3);
    assert.equal(getCompletedStageCount('cancelled'), 0);
  });

  it('highlights stage 1 and its connector when order is paid or processing', () => {
    const stages = buildOrderTrackingStages(makeOrder('processing', 'JNE REG'));
    assert.equal(stages.length, 3);
    assert.equal(stages[0].completed, true);
    assert.equal(stages[0].connectorActive, true);
    assert.equal(stages[1].completed, false);
    assert.equal(stages[1].connectorActive, false);
    assert.equal(stages[2].completed, false);
    assert.match(stages[0].estimateLabel, /4 Hari/);
  });

  it('highlights stages 1 and 2 when order is shipped and all 3 when delivered', () => {
    const shippedStages = buildOrderTrackingStages(makeOrder('shipped'));
    assert.equal(shippedStages[0].completed, true);
    assert.equal(shippedStages[1].completed, true);
    assert.equal(shippedStages[1].connectorActive, true);
    assert.equal(shippedStages[2].completed, false);

    const deliveredStages = buildOrderTrackingStages(makeOrder('delivered'));
    assert.equal(deliveredStages.every((s) => s.completed), true);
    assert.match(deliveredStages[2].estimateLabel, /Diterima pada/);
  });
});
