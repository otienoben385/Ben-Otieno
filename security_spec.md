# Firestore Security Rules Specification — Cradle and Trails Tours Ltd

## 1. Data Invariants
1. **Master Source of Truth & Ownership**:
   - `/users/{userId}` and `/users/{userId}/private/{docId}` are strictly owned by `userId == request.auth.uid` (or verified admin). PII (`email`, `phone`) is isolated in `/users/{userId}/private/contact`.
   - `/bookingLeads/{leadId}` stores `ownerUid` matching `request.auth.uid` on creation; non-admin users may only `get`, `list`, `create`, or `update` records where `ownerUid == request.auth.uid`.
   - `/safariDispatches/{dispatchId}` contains operational fleet manifests managed strictly by verified admins (`isAdmin()`).
   - `/admins/{uid}` is server-managed and read-only (`allow write: if false`).
2. **Temporal Integrity**: `createdAt == request.time` on create; `createdAt == existing().createdAt` and `updatedAt == request.time` on update.
3. **Terminal State Locking**: Once `bookingLeads.stage == 'completed'` or `safariDispatches.dispatchStatus == 'completed'`, non-admin updates are blocked.
4. **Bootstrapped Admin**: `otienoben385@gmail.com` or `cradleandtrailstours@gmail.com` with `request.auth.token.email_verified == true`, or existence in `/admins/$(request.auth.uid)`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read or write on `/bookingLeads/CTT-901`.
2. Unverified email (`email_verified: false`) claiming admin email `otienoben385@gmail.com`.
3. Identity spoofing on create: `ownerUid: "victim-uid"` when `request.auth.uid == "attacker-uid"`.
4. Ghost field injection ("Shadow Update"): `{ ..., "isAdmin": true }` on `/users/{uid}` or `/bookingLeads/{leadId}`.
5. Path ID poisoning: creating document ID exceeding 128 chars or containing invalid symbols (`..`, `/`, spaces).
6. Resource exhaustion string > maxLength (e.g. `notes` of 5,000 chars on `/bookingLeads/{leadId}`).
7. Timestamp spoofing: submitting client-backdated `createdAt` or omitting `request.time`.
8. Non-owner reading another traveler's `/users/{otherUid}/private/contact` PII doc.
9. Blanket list scraping: querying `/bookingLeads` without filtering to `ownerUid == request.auth.uid` as a non-admin.
10. Updating immutable `ownerUid` or `ref` on an existing `/bookingLeads/{leadId}`.
11. Modifying a `/bookingLeads/{leadId}` after `stage == 'completed'` as a non-admin.
12. Writing directly to `/admins/{uid}` to self-escalate privileges.
