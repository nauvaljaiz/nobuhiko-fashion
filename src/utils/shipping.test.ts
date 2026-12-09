import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateChargeableKg,
  calculateShippingRates,
  FREE_SHIPPING_THRESHOLD,
  generateTrackingNumber,
} from './shipping';

test('calculateChargeableKg applies Indonesian courier +300g tolerance rule', () => {
  assert.equal(calculateChargeableKg(250), 1);
  assert.equal(calculateChargeableKg(1300), 1);
  assert.equal(calculateChargeableKg(1301), 2);
  assert.equal(calculateChargeableKg(2300), 2);
  assert.equal(calculateChargeableKg(2301), 3);
});

test('calculateShippingRates returns sorted multi-courier rates with Paxel only in Java', () => {
  const jakartaRates = calculateShippingRates('jakarta-selatan', 600, 300000);
  assert.ok(jakartaRates.length >= 7);
  assert.ok(jakartaRates.some((r) => r.courierCode === 'PAXEL'));
  for (let i = 1; i < jakartaRates.length; i += 1) {
    assert.ok(jakartaRates[i].cost >= jakartaRates[i - 1].cost);
  }

  const jayapuraRates = calculateShippingRates('jayapura', 600, 300000);
  assert.equal(
    jayapuraRates.some((r) => r.courierCode === 'PAXEL'),
    false
  );
  assert.ok(jayapuraRates[0].cost > jakartaRates[0].cost);
});

test('calculateShippingRates grants free regular shipping above threshold in Java zones', () => {
  const freeRates = calculateShippingRates('surabaya', 800, FREE_SHIPPING_THRESHOLD);
  const jneReg = freeRates.find((r) => r.service.includes('JNE REG'));
  assert.ok(jneReg);
  assert.equal(jneReg.cost, 0);
});

test('generateTrackingNumber produces valid formatted tracking code', () => {
  const resi = generateTrackingNumber('SICEPAT');
  assert.match(resi, /^SCP-2612-\d{7}$/);
});
