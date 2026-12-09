import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isHiddenAdminLocation,
  isOwnerAdminUser,
  OWNER_ADMIN_EMAIL,
  resolveAccountRole,
} from './accessControl';

test('isOwnerAdminUser grants access strictly to verified owner email only', () => {
  assert.equal(isOwnerAdminUser(null), false);
  assert.equal(isOwnerAdminUser({ email: OWNER_ADMIN_EMAIL, emailVerified: false }), false);
  assert.equal(isOwnerAdminUser({ email: 'customer@gmail.com', emailVerified: true }), false);
  assert.equal(isOwnerAdminUser({ email: 'admin@koharu.id', emailVerified: true }), false);
  assert.equal(isOwnerAdminUser({ email: OWNER_ADMIN_EMAIL, emailVerified: true }), true);
  assert.equal(
    isOwnerAdminUser({ email: '  NOBUHIKOKAGAMIHARA@GMAIL.COM  ', emailVerified: true }),
    true
  );
});

test('resolveAccountRole maps non-owner signed-in users strictly to customer', () => {
  assert.equal(resolveAccountRole(null), 'guest');
  assert.equal(resolveAccountRole({ email: 'pembeli@gmail.com', emailVerified: true }), 'customer');
  assert.equal(resolveAccountRole({ email: OWNER_ADMIN_EMAIL, emailVerified: false }), 'customer');
  assert.equal(resolveAccountRole({ email: OWNER_ADMIN_EMAIL, emailVerified: true }), 'owner');
});

test('isHiddenAdminLocation recognizes hidden admin hash and path only', () => {
  assert.equal(isHiddenAdminLocation('/', ''), false);
  assert.equal(isHiddenAdminLocation('/profil', ''), false);
  assert.equal(isHiddenAdminLocation('/', '#atelier-admin'), true);
  assert.equal(isHiddenAdminLocation('/atelier-admin', ''), true);
  assert.equal(isHiddenAdminLocation('/atelier-admin/', ''), true);
});
