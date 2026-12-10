# FutebolJersey Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Role Integrity**: Regular users registering in `/users/{userId}` can ONLY create documents with `role == 'user'`, `uid == request.auth.uid`, and cannot escalate their own `role` to `'admin'` during update.
2. **Admin Exclusivity**: Only verified admins (`exists(/databases/$(database)/documents/admins/$(request.auth.uid))` or runtime bootstrapped verified admin `dafa718293@gmail.com`) can create, update, or delete `/jerseys/{jerseyId}`, list all `/users`, list all `/orders`, or update order statuses to `Processing`, `Shipped`, or `Completed`.
3. **PII Isolation**: `/users/{userId}` contains `email`, `nomorTelepon`, and `alamat`. Only the owner (`request.auth.uid == userId`) or an Admin can `get` or `list` these documents.
4. **Order Ownership & Initial State**: Any newly created `/orders/{orderId}` MUST have `userId == request.auth.uid`, `status == 'Pending'`, `totalHarga > 0`, `totalItem >= 1`, and `createdAt == request.time`.
5. **Order Detail Atomicity**: `/orders/{orderId}/orderDetails/{detailId}` can only be created when the parent `/orders/{orderId}` exists after the batch (`existsAfter(...)`), belongs to `request.auth.uid`, and `detail.orderId == orderId` and `detail.userId == request.auth.uid`.
6. **Terminal State Locking**: Once an order reaches `Completed` or `Cancelled`, non-admin users cannot modify it.

## 2. The "Dirty Dozen" Attack Payloads (All Must Yield PERMISSION_DENIED)
1. **Self-Admin Escalation on Register**: User writes `/users/uid123` with `{ role: "admin", ... }`.
2. **Self-Admin Escalation on Update**: User updates `/users/uid123` changing `role` from `"user"` to `"admin"`.
3. **Ghost Shadow Field on User**: User writes `/users/uid123` with extra `{ isSuperUser: true }`.
4. **Unverified Admin Email Spoof**: User with `email: "dafa718293@gmail.com"` and `email_verified: false` tries to create a jersey in `/jerseys`.
5. **Non-Admin Jersey Create**: Regular user creates `/jerseys/fake1` with valid schema.
6. **Non-Admin Jersey Update/Delete**: Regular user modifies `harga: 1` or deletes `/jerseys/j1`.
7. **Cross-User PII Read**: Regular user `uidA` calls `get(/users/uidB)` or unscoped `list(/users)`.
8. **Order Status Spoof on Create**: Regular user creates `/orders/ord1` with `status: "Completed"`.
9. **Order Owner Spoof on Create**: Regular user `uidA` creates `/orders/ord1` with `userId: "uidB"`.
10. **Non-Admin Status Advance**: Regular user updates own order `ord1` from `Pending` to `Shipped`.
11. **Orphan OrderDetail Write**: Regular user writes `/orders/nonexistent/orderDetails/d1` without creating parent order atomically.
12. **Oversized Resource Poisoning**: Malicious payload sends a 2,000-char ID or 10,000-char `deskripsi` string.
