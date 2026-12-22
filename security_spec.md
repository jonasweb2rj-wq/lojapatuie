# Security Spec — Pantiê Lingerie

## 1. Data Invariants
1. **Catalog Integrity**: Every product written to `/products/{productId}` must have a valid ID (`^[a-zA-Z0-9_\-]+$`), valid category from the 10 store categories, non-negative prices, bounded `images` (<= 10) and `videos` (<= 5), and server timestamps (`createdAt`/`updatedAt == request.time`). Only verified admins can create, update, or delete products.
2. **Order PII Isolation**: `/orders/{orderId}` contains customer PII (`customerName`, `customerPhone`, address). Unauthenticated shoppers can only `create` a validated order starting with `status == 'Pendente'` and `createdAt == request.time`. They can NEVER `get`, `list`, `update`, or `delete` orders. Only verified admins can read, list, update status, or delete orders.
3. **Contact Message Isolation**: `/messages/{messageId}` contains customer contact details. Public visitors can only `create` a validated message with `read == false`. Only verified admins can read, list, mark as read, or delete messages.
4. **Storefront Settings**: `/settings/{settingId}` is publicly readable (`storefront` doc) and only editable by verified admins.
5. **Shadow Fields & Resource Poisoning**: Every write passes a dedicated `isValid*()` helper checking `hasAll` / `hasOnly` keys on create, `affectedKeys().hasOnly(...)` on update, explicit `.size()` limits on every string and array, and `isValidId()` on every single-document path.
6. **Verified Admin Identity**: `isAdmin()` strictly requires `request.auth != null && request.auth.token.email_verified == true` AND either matching the bootstrapped runtime owner email (`jonasweb2rj@gmail.com`) or existing in `/admins/$(request.auth.uid)`.

## 2. Adversarial Scenarios ("Dirty Dozen")
1. Non-admin attempting to create a product -> DENIED.
2. Admin spoofing unverified email token -> DENIED.
3. Product ID with > 128 chars or special characters -> DENIED.
4. Product with > 10 images array -> DENIED.
5. Product with shadow field `isDiscountHacked: true` -> DENIED.
6. Public visitor attempting `list` or `get` on `/orders` -> DENIED.
7. Customer creating order with pre-set `status: 'Entregue'` -> DENIED.
8. Customer creating order with negative `total` -> DENIED.
9. Customer creating order with forged past `createdAt` timestamp -> DENIED.
10. Customer creating contact message with `read: true` -> DENIED.
11. Public visitor attempting to edit `/settings/storefront` -> DENIED.
12. Non-admin attempting to write into `/admins/{uid}` -> DENIED.
