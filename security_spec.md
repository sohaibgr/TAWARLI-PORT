# TAWARLI CMS Security Specification

## 1. Data Invariants
1. **Default-Deny Baseline:** Every Firestore path is denied unless explicitly matched and permitted.
2. **Verified Owner & Admin Authorization:** Only a Firebase-authenticated user with `email_verified == true` matching the owner account (`sohaibgourayi@gmail.com`) or registered in `/admins/{uid}` can create, update, delete, or read draft CMS records.
3. **Draft Isolation:** Public visitors can only read documents whose `status == 'published'`. Draft documents in `/site_drafts/{docId}` are exclusively readable and writable by authorized administrators.
4. **Immutable Audit Trail:** Every content mutation enforces `updatedAt == request.time` and `updatedBy == request.auth.uid`. `id` and `createdAt` remain immutable after creation.
5. **Safe URL & Payload Constraints:** Every string and array enforces explicit length caps. Image and external links allow only `https://`, `http://` (for optional live project URLs only), `/assets/...`, or `/src/assets/...` — blocking `javascript:` and `data:` schemes.
6. **Academic Card Purity:** `/qualifications/{qualificationId}` strictly rejects image or certificate fields so university degrees remain text-only academic cards.
7. **Storage Confinement:** Firebase Storage allows public read only, restricts writes/deletes to verified owner authentication, enforces `image/(jpeg|png|webp|avif)` content types, and caps uploads at 10 MB.

## 2. The "Dirty Dozen" Attack Payloads (Expected: `PERMISSION_DENIED`)
1. **Unauthenticated Project Create:** Anonymous caller writes to `/projects/hack-1`.
2. **Unverified Admin Email Spoof:** Auth token claims `email: "sohaibgourayi@gmail.com"` with `email_verified: false` writing to `/site_content/homepage`.
3. **Non-Admin Draft Read:** Authenticated non-admin visitor calls `get` or `list` on `/site_drafts/homepage` or queries `/projects` without `status == 'published'`.
4. **Privilege Escalation on `/admins`:** Non-owner authenticated user creates `/admins/{theirUid}` with `role: "owner"`.
5. **Shadow / Ghost Field Injection:** Authorized admin sends extra field `isSuperVerified: true` on `/projects/demo-1`.
6. **ID Poisoning:** Write to `/projects/bad$id/../../../x` or a 200-character document ID.
7. **XSS `javascript:` URL Injection:** Project `liveUrl: "javascript:alert(1)"` or certificate `image: "data:text/html,<script>..."`.
8. **Fake Client Timestamp:** Mutation submits `updatedAt: new Date('2020-01-01')` instead of `serverTimestamp()`.
9. **Spoofed `updatedBy` UID:** Authenticated admin submits another user's UID in `updatedBy`.
10. **Oversized Denial-of-Wallet Payload:** Project `overview.en` with 20,000 characters or `technologies` array with 500 entries.
11. **Academic Degree Image Injection:** Write to `/qualifications/degree-1` containing an unexpected `certificateImage` field.
12. **Public Visitor Storage Upload:** Unauthenticated or non-admin visitor uploads a binary or oversized (>10 MB) file to `projects/demo/evil.svg`.
