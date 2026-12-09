# Koharu Atelier — Firestore Security Specification

## 1. Data Invariants
1. **Product Integrity**: Only verified admins (`nobuhikokagamihara@gmail.com` with `email_verified == true` or listed in `/admins/{uid}`) may create, update, or delete `/products/{productId}`. Price, stock, and weight must be non-negative numbers.
2. **PII Isolation (Split Collection)**: Sensitive user data (AES-256-GCM encrypted WhatsApp number and shipping address) is isolated under `/users/{userId}/private/{docId}` and strictly restricted to `isOwner(userId)` or `isAdmin()`.
3. **Order Ownership & State Machine**: A customer may only read, list, and create orders where `userId == request.auth.uid`. Customers cannot self-approve shipments or forge admin tracking updates; terminal states (`delivered`, `cancelled`) are locked against non-admin mutations.
4. **Live Chat Master Gate**: Access to `/chatThreads/{threadId}/messages/{messageId}` always checks the parent `/chatThreads/{threadId}` document to verify `userId == request.auth.uid` or `isAdmin()`. Buyers cannot forge `senderRole: 'seller'`.
5. **Temporal & ID Integrity**: All document IDs satisfy `^[a-zA-Z0-9_\-]+$` (<= 128 chars). `createdAt` is immutable after creation and validated against `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: User with `email == 'nobuhikokagamihara@gmail.com'` and `email_verified == false` attempts to create a product.
2. **Shadow Field Injection on Product**: Payload includes valid product fields plus `{ "isAdminBypass": true }`.
3. **Identity Spoofing on Order**: Authenticated buyer `uid_A` creates an order with `userId: "uid_B"`.
4. **Blanket Order List Scraping**: Buyer `uid_A` queries `/orders` without filtering `userId == 'uid_A'`.
5. **PII Cross-User Read**: Buyer `uid_A` attempts `get` on `/users/uid_B/private/pii`.
6. **Privilege Escalation on User Profile**: Buyer updates `/users/uid_A` attempting to change `memberTier` to `"Hanami VIP"` or add `role: "admin"`.
7. **Order Price Tampering on Update**: Buyer attempts to update `totalAmount: 0` or `shippingCost: 0` on their existing order.
8. **Terminal State Violation**: Buyer attempts to modify an order whose `orderStatus` is already `"delivered"`.
9. **Path ID Poisoning**: Attacker writes to `/orders/` with a 200-char ID or special characters (`../admin`).
10. **Forged Seller Message in Chat**: Buyer sends a message to `/chatThreads/{threadId}/messages/{msgId}` with `senderRole: "seller"`.
11. **Orphaned Chat Message**: Buyer writes a message under a non-existent `/chatThreads/nonexistent/messages/m1`.
12. **Client Timestamp Forgery**: Buyer creates an order with backdated `createdAt` not matching `request.time`.
