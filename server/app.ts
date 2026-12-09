import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import type { DecryptedPii } from '../src/types/store';
import { calculateShippingRates } from '../src/utils/shipping';
import { loadServerConfig, type ServerConfig } from './config';
import {
  createAuthMiddleware,
  createSignedSessionToken,
  getSessionCookieName,
  verifyFirebaseIdToken,
  type JwksFetcher,
} from './middleware/auth';
import { createCorsAndCsrfMiddleware, issueCsrfToken } from './middleware/corsAndCsrf';
import { createRateLimiter } from './middleware/rateLimit';
import { createSecurityHeadersMiddleware } from './middleware/securityHeaders';
import { StoreBusinessError, StoreEngine } from './services/storeEngine';
import { SecurityAuditLogger } from './utils/auditLog';
import {
  ALLOWED_ORDER_STATUSES,
  cleanText,
  isValidDocumentId,
  isValidIndonesianPhone,
  isValidPostalCode,
  sanitizePlainObject,
  validateCreateOrderInput,
  validateProductInput,
} from './utils/validation';

export interface AppBundle {
  app: express.Express;
  config: ServerConfig;
  audit: SecurityAuditLogger;
  engine: StoreEngine;
}

export function createApp(overrides?: {
  config?: ServerConfig;
  jwksFetcher?: JwksFetcher;
}): AppBundle {
  const config = overrides?.config || loadServerConfig();
  const audit = new SecurityAuditLogger();
  const engine = new StoreEngine(config, audit);
  const { requireAuth, requireAdmin } = createAuthMiddleware(config, audit, {
    jwksFetcher: overrides?.jwksFetcher,
  });

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Capture rawBody ONLY for signed payment webhook HMAC verification
  app.use(
    express.json({
      limit: '64kb',
      verify: (req, _res, buf) => {
        (req as Request & { rawBody?: string }).rawBody = buf.toString('utf8');
      },
    })
  );

  app.use(createSecurityHeadersMiddleware(config));
  app.use(createCorsAndCsrfMiddleware(config, audit));

  const generalLimiter = createRateLimiter(
    { name: 'api-general', windowMs: 60_000, maxRequests: 120 },
    audit
  );
  const authLimiter = createRateLimiter(
    { name: 'auth-session', windowMs: 15 * 60_000, maxRequests: 25 },
    audit
  );
  const checkoutLimiter = createRateLimiter(
    { name: 'checkout', windowMs: 60_000, maxRequests: 12 },
    audit
  );
  const voucherLimiter = createRateLimiter(
    { name: 'voucher', windowMs: 60_000, maxRequests: 15 },
    audit
  );

  app.use('/api', generalLimiter);

  // Health & CSRF bootstrap
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'koharu-atelier-api',
      paymentMode: config.paymentMode,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/csrf', (req, res) => {
    const csrfToken = issueCsrfToken(res, config);
    res.json({ csrfToken, origin: config.appUrl });
  });

  // Exchange verified Firebase ID token for HttpOnly signed session cookie
  app.post('/api/auth/session', authLimiter, async (req, res, next) => {
    try {
      const body = sanitizePlainObject(req.body);
      const idToken = typeof body?.idToken === 'string' ? body.idToken.trim() : '';
      if (!idToken) {
        res.status(400).json({ error: 'Token autentikasi diperlukan.' });
        return;
      }

      const actor = await verifyFirebaseIdToken(
        idToken,
        config.firebaseProjectId,
        overrides?.jwksFetcher
      );
      if (!actor.emailVerified) {
        audit.record({
          severity: 'WARN',
          eventType: 'AUTH_LOGIN_FAILED',
          actorUid: actor.uid,
          ip: req.ip,
          resource: '/api/auth/session',
          outcome: 'DENIED',
          metadata: { reason: 'EMAIL_NOT_VERIFIED' },
        });
        res.status(403).json({ error: 'Email akun harus terverifikasi.' });
        return;
      }

      const sessionToken = createSignedSessionToken(
        {
          uid: actor.uid,
          email: actor.email,
          emailVerified: actor.emailVerified,
          role: actor.role,
          mfaVerified: actor.mfaVerified,
        },
        config
      );

      res.cookie(getSessionCookieName(config), sessionToken, {
        httpOnly: true,
        sameSite: 'lax',
        secure: config.isProduction,
        path: '/',
        maxAge: 1000 * 60 * 60 * 4,
      });
      const csrfToken = issueCsrfToken(res, config);

      audit.record({
        severity: 'INFO',
        eventType: 'AUTH_LOGIN_SUCCESS',
        actorUid: actor.uid,
        actorRole: actor.role,
        ip: req.ip,
        resource: '/api/auth/session',
        outcome: 'SUCCESS',
      });

      res.json({
        authenticated: true,
        role: actor.role,
        mfaVerified: actor.mfaVerified,
        csrfToken,
      });
    } catch {
      audit.record({
        severity: 'WARN',
        eventType: 'AUTH_LOGIN_FAILED',
        ip: req.ip,
        resource: '/api/auth/session',
        outcome: 'DENIED',
      });
      res.status(401).json({ error: 'Token login tidak valid.' });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    res.clearCookie(getSessionCookieName(config), {
      httpOnly: true,
      sameSite: 'lax',
      secure: config.isProduction,
      path: '/',
    });
    audit.record({
      severity: 'INFO',
      eventType: 'SESSION_REVOKED',
      actorUid: req.actor?.uid,
      ip: req.ip,
      resource: '/api/auth/logout',
      outcome: 'SUCCESS',
    });
    res.json({ ok: true });
  });

  // Public catalog & shipping quote
  app.get('/api/products', (_req, res) => {
    res.json({ products: engine.listProducts() });
  });

  app.get('/api/shipping/rates', (req, res) => {
    const cityId = typeof req.query.cityId === 'string' ? req.query.cityId.trim() : 'jakarta-selatan';
    const weightGrams = Math.min(50_000, Math.max(50, Number(req.query.weightGrams) || 300));
    const subtotal = Math.min(500_000_000, Math.max(0, Number(req.query.subtotal) || 0));
    res.json({ rates: calculateShippingRates(cityId, weightGrams, subtotal) });
  });

  // Authenticated voucher validation
  app.post('/api/vouchers/validate', voucherLimiter, requireAuth, (req, res) => {
    const body = sanitizePlainObject(req.body);
    const code = typeof body?.code === 'string' ? body.code.trim().toUpperCase() : '';
    const subtotal = Number(body?.subtotal);
    if (!/^[A-Z0-9_-]{3,32}$/.test(code) || !Number.isFinite(subtotal) || subtotal < 0) {
      res.status(400).json({ valid: false, error: 'Kode promo atau subtotal tidak valid.' });
      return;
    }
    const check = engine.validateVoucherForUser(req.actor!.uid, code, subtotal);
    if (!check.ok) {
      res.status(400).json({ valid: false, error: check.reason });
      return;
    }
    res.json({
      valid: true,
      code: check.rule.code,
      percent: check.rule.percent,
      label: check.rule.label,
      discountAmount: check.discountAmount,
    });
  });

  // Admin product CRUD
  app.post('/api/products', requireAdmin, async (req, res, next) => {
    try {
      const parsed = validateProductInput(req.body);
      if (!parsed.ok) {
        res.status(400).json({ error: parsed.error });
        return;
      }
      const product = await engine.saveProduct(req.actor!.uid, parsed.data, undefined, req.ip);
      res.status(201).json({ product });
    } catch (err) {
      next(err);
    }
  });

  app.put('/api/products/:productId', requireAdmin, async (req, res, next) => {
    try {
      const productId = String(req.params.productId || '');
      if (!isValidDocumentId(productId)) {
        res.status(400).json({ error: 'ID produk tidak valid.' });
        return;
      }
      const parsed = validateProductInput(req.body);
      if (!parsed.ok) {
        res.status(400).json({ error: parsed.error });
        return;
      }
      const product = await engine.saveProduct(req.actor!.uid, parsed.data, productId, req.ip);
      res.json({ product });
    } catch (err) {
      next(err);
    }
  });

  app.delete('/api/products/:productId', requireAdmin, async (req, res, next) => {
    try {
      const productId = String(req.params.productId || '');
      if (!isValidDocumentId(productId)) {
        res.status(400).json({ error: 'ID produk tidak valid.' });
        return;
      }
      const deleted = await engine.deleteProduct(req.actor!.uid, productId, req.ip);
      if (!deleted) {
        res.status(404).json({ error: 'Produk tidak ditemukan.' });
        return;
      }
      res.json({ deleted: true });
    } catch (err) {
      next(err);
    }
  });

  // Orders & Authoritative Checkout
  app.get('/api/orders', requireAuth, (req, res) => {
    const orders = engine.listOrdersForActor(req.actor!.uid, req.actor!.role === 'owner');
    res.json({ orders });
  });

  app.get('/api/orders/:orderId', requireAuth, (req, res) => {
    const orderId = String(req.params.orderId || '');
    if (!isValidDocumentId(orderId)) {
      res.status(400).json({ error: 'ID pesanan tidak valid.' });
      return;
    }
    const order = engine.getOrderForActor(orderId, req.actor!.uid, req.actor!.role === 'owner');
    if (!order) {
      res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
      return;
    }
    res.json({ order });
  });

  app.post('/api/orders', checkoutLimiter, requireAuth, async (req, res, next) => {
    try {
      const headerIdem =
        typeof req.headers['idempotency-key'] === 'string'
          ? req.headers['idempotency-key']
          : undefined;
      const bodyWithIdem =
        req.body && typeof req.body === 'object'
          ? { ...req.body, idempotencyKey: req.body.idempotencyKey || headerIdem }
          : req.body;

      const parsed = validateCreateOrderInput(bodyWithIdem);
      if (!parsed.ok) {
        res.status(400).json({ error: parsed.error });
        return;
      }

      const result = await engine.createOrder(req.actor!.uid, parsed.data, req.ip);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/orders/:orderId/status', requireAuth, async (req, res, next) => {
    try {
      const orderId = String(req.params.orderId || '');
      if (!isValidDocumentId(orderId)) {
        res.status(400).json({ error: 'ID pesanan tidak valid.' });
        return;
      }
      const body = sanitizePlainObject(req.body);
      const newStatus = body?.orderStatus;
      if (typeof newStatus !== 'string' || !ALLOWED_ORDER_STATUSES.includes(newStatus as never)) {
        res.status(400).json({ error: 'Status pesanan tidak valid.' });
        return;
      }

      const trackingNumber =
        typeof body?.trackingNumber === 'string' ? body.trackingNumber.trim().slice(0, 64) : undefined;

      const updated = await engine.updateOrderStatus({
        orderId,
        actorUid: req.actor!.uid,
        isOwnerAdmin: req.actor!.role === 'owner',
        newStatus: newStatus as never,
        trackingNumber,
        ip: req.ip,
      });
      res.json({ order: updated });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/orders/:orderId/refund', requireAdmin, async (req, res, next) => {
    try {
      const orderId = String(req.params.orderId || '');
      if (!isValidDocumentId(orderId)) {
        res.status(400).json({ error: 'ID pesanan tidak valid.' });
        return;
      }
      const body = sanitizePlainObject(req.body);
      const reason = cleanText(body?.reason, 3, 200);
      if (!reason) {
        res.status(400).json({ error: 'Alasan refund harus diisi (3–200 karakter).' });
        return;
      }

      const refunded = await engine.refundOrder({
        orderId,
        adminUid: req.actor!.uid,
        reason,
        ip: req.ip,
      });
      res.json({ order: refunded });
    } catch (err) {
      next(err);
    }
  });

  // Payment Webhook (HMAC-SHA256 + timestamp freshness + replay protection)
  app.post('/api/payments/webhook', async (req, res, next) => {
    try {
      const rawBody = (req as Request & { rawBody?: string }).rawBody || JSON.stringify(req.body || {});
      const signatureHex =
        typeof req.headers['x-webhook-signature'] === 'string'
          ? req.headers['x-webhook-signature'].trim()
          : '';
      const timestampHeader =
        typeof req.headers['x-webhook-timestamp'] === 'string'
          ? req.headers['x-webhook-timestamp'].trim()
          : '';

      const result = await engine.processPaymentWebhook({
        rawBody,
        signatureHex,
        timestampHeader,
        ip: req.ip,
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  // Sandbox payment confirmation (non-production demo UX only)
  app.post('/api/payments/sandbox-confirm', checkoutLimiter, requireAuth, async (req, res, next) => {
    try {
      const body = sanitizePlainObject(req.body);
      const intentId = typeof body?.intentId === 'string' ? body.intentId.trim() : '';
      if (!intentId || intentId.length > 100) {
        res.status(400).json({ error: 'ID payment intent tidak valid.' });
        return;
      }
      const order = await engine.confirmSandboxPayment(req.actor!.uid, intentId, req.ip);
      res.json({ order });
    } catch (err) {
      next(err);
    }
  });

  // Profile PII Vault & UU No. 27 Tahun 2022 Privacy Rights
  app.put('/api/profile/pii', requireAuth, (req, res) => {
    const body = sanitizePlainObject(req.body);
    if (!body) {
      res.status(400).json({ error: 'Payload profil tidak valid.' });
      return;
    }
    const displayName = cleanText(body.displayName, 2, 80);
    if (!displayName) {
      res.status(400).json({ error: 'Nama tampilan harus 2–80 karakter.' });
      return;
    }
    if (!isValidIndonesianPhone(body.whatsapp)) {
      res.status(400).json({ error: 'Nomor WhatsApp tidak valid.' });
      return;
    }
    const address = cleanText(body.address, 0, 500) ?? '';
    const postalCode =
      typeof body.postalCode === 'string' && body.postalCode.trim()
        ? isValidPostalCode(body.postalCode)
        : '';
    if (postalCode === null) {
      res.status(400).json({ error: 'Kode pos harus 5 digit angka.' });
      return;
    }
    const cityId = cleanText(body.cityId, 2, 64) || 'jakarta-selatan';
    const notes = cleanText(body.notes, 0, 300) || '';

    const pii: DecryptedPii = {
      whatsapp: (body.whatsapp as string).trim(),
      address,
      postalCode,
      cityId,
      notes,
    };
    const stored = engine.upsertUserPii(
      req.actor!.uid,
      req.actor!.email,
      displayName,
      pii,
      req.ip
    );
    res.json({ saved: true, ...stored });
  });

  app.get('/api/privacy/export', requireAuth, (req, res) => {
    const exported = engine.exportUserPersonalData(req.actor!.uid, req.ip);
    res.json(exported);
  });

  app.delete('/api/privacy/erase', requireAuth, (req, res) => {
    const result = engine.eraseUserPersonalData(req.actor!.uid, req.ip);
    res.json({ erased: true, ...result });
  });

  // Admin Security Audit Logs & Payment Ledger
  app.get('/api/admin/audit-logs', requireAdmin, (req, res) => {
    const limitCount = Math.min(200, Math.max(1, Number(req.query.limit) || 50));
    res.json({
      chainValid: audit.verifyChainIntegrity(),
      entries: audit.listRecent(limitCount),
    });
  });

  app.get('/api/admin/payment-ledger', requireAdmin, (_req, res) => {
    res.json({ ledger: engine.getPaymentLedgerForAdmin() });
  });

  // Serve built SPA in production
  const distDir = path.resolve(import.meta.dirname, '..', 'dist');
  if (config.isProduction && fs.existsSync(distDir)) {
    app.use(express.static(distDir, { index: false, maxAge: '1d' }));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // API 404 fallback
  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'Endpoint API tidak ditemukan.' });
  });

  // Sanitized global error handler (never expose internal stack traces)
  app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof StoreBusinessError) {
      res.status(err.statusCode).json({ error: err.message, code: err.code });
      return;
    }
    if (err && typeof err === 'object' && 'type' in err && (err as { type: string }).type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Payload JSON tidak valid.' });
      return;
    }
    if (err && typeof err === 'object' && 'type' in err && (err as { type: string }).type === 'entity.too.large') {
      res.status(413).json({ error: 'Ukuran payload melebihi batas maksimum.' });
      return;
    }
    audit.record({
      severity: 'HIGH',
      eventType: 'ACCESS_DENIED',
      actorUid: req.actor?.uid,
      ip: req.ip,
      resource: req.originalUrl,
      outcome: 'ERROR',
      metadata: { message: err instanceof Error ? err.message : 'Unexpected server error' },
    });
    res.status(500).json({ error: 'Terjadi kesalahan internal server.' });
  });

  return { app, config, audit, engine };
}
