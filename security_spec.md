# Divya Drusti Opticals — Security Specification & Dirty Dozen TDD

## 1. Data Invariants
1. **Identity & Email Verification**: All Firestore writes require `request.auth != null && request.auth.token.email_verified == true`.
2. **PII Isolation**: Patient demographic records (`patients/{patientDocId}`), user private email (`users/{userId}/private/{docId}`), and clinic audit logs are readable/listable strictly by the workspace `ownerId` (`resource.data.ownerId == request.auth.uid`) or verified clinic `isAdmin()`.
3. **Master Gate on Treatments**: A `TreatmentRecord` in `/patients/{patientDocId}/treatments/{treatmentId}` requires the parent `/patients/{patientDocId}` document to exist via `get()` and match `ownerId == request.auth.uid` (or `isAdmin()`), and must preserve `patientDocId == patientDocId`.
4. **Consistency & Terminal State Locking on Slots**: Creating an `OpdSlotBooking` requires `exists(/databases/$(database)/documents/patients/$(incoming().patientDocId))`. Once a slot's status reaches `'Completed'` or `'Cancelled'`, non-admin updates are blocked.
5. **Immutable Audit Trail**: `auditLogs` and `patients/{patientDocId}/treatments` are append-only (`allow update, delete: if false` for logs and non-admin treatment records).
6. **Temporal & Ownership Integrity**: Every `create` checks `incoming().createdAt == request.time` and `incoming().ownerId == request.auth.uid`. Every `update` checks `incoming().ownerId == existing().ownerId`, `incoming().createdAt == existing().createdAt`, and `incoming().updatedAt == request.time`.
7. **Privilege Escalation Prevention**: Users cannot create `/users/{userId}` with `role == 'admin'` unless `isAdmin()`, and cannot self-modify `role` via update.

## 2. The "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Patient Read**: `GET /patients/user1_DD001` with `auth = null`.
2. **Cross-Tenant PII Read**: `GET /patients/userA_DD001` signed in as `userB` (non-admin).
3. **Blanket Unfiltered Patient List**: `LIST /patients` without `where('ownerId', '==', uid)` signed in as `userB`.
4. **Unverified Email Write**: `CREATE /patients/userB_DD001` with `auth.token.email_verified = false`.
5. **Ghost Field ("Shadow Update") on Patient**: `CREATE /patients/userB_DD001` including `{ ..., isVerifiedAdmin: true }`.
6. **ID Poisoning (1.5KB Oversized Document ID)**: `CREATE /patients/${'A'.repeat(1500)}`.
7. **Self-Assigned Admin Escalation**: `CREATE /users/userB` with `{ uid: 'userB', role: 'admin', ... }`.
8. **Spoofed Owner ID on Create**: `CREATE /patients/userB_DD009` with `{ ownerId: 'userA', ... }` signed in as `userB`.
9. **Spoofed Client Timestamp**: `CREATE /patients/userB_DD009` with `createdAt: '2020-01-01T00:00:00Z'` instead of `serverTimestamp()`.
10. **Orphaned Treatment Write**: `CREATE /patients/nonexistent_doc/treatments/TRT-999` without an existing parent patient.
11. **Terminal Slot Tampering**: `UPDATE /slots/SLT-101` changing status from `'Completed'` back to `'Scheduled'` by non-admin.
12. **Audit Log Tampering**: `UPDATE` or `DELETE` on `/auditLogs/AUD-1` by any user.
