# Security Specification — DEEP TECHNOLOGIES Firestore Rules

## 1. Data Invariants
1. **Strict Owner Isolation (PII Protection)**: Every document lives beneath `/users/{userId}`. Only the authenticated, email-verified user whose `request.auth.uid == userId` may read, create, update, or delete records under their own tree.
2. **Master Gate Sync**: Every subcollection operation (`savedCaseStudies`, `enquiries`) requires the parent `/users/{userId}` document to exist and belong to `request.auth.uid` (`get(.../users/$(userId)).data.uid == request.auth.uid`).
3. **No Self-Assigned Privileges**: `UserProfile.role` is strictly constrained to `'member'` on both create and update. No admin escalation path exists from client SDKs.
4. **Temporal & Immutability Integrity**: `createdAt` and `updatedAt` must strictly equal `request.time` on create; `createdAt`, `uid`, `ownerId`, `caseStudyId`, `referenceId`, and `role` are immutable on update.
5. **Bounded Payloads & Strict Keys**: Every create enforces `hasAll` and `hasOnly` with exact regex/size constraints copied verbatim from `firebase-blueprint.json`. Every update validates via `isValid[Entity]()` and `affectedKeys().hasOnly(...)`.
6. **Terminal Enquiry State**: `UserEnquiry` records are append-only audit summaries (`status == 'submitted'`); updates are denied so submitted enquiry references cannot be tampered with.

## 2. Dirty Dozen Adversarial Payloads
1. **Cross-user profile read**: User B runs `get('/users/userA')` -> `PERMISSION_DENIED`.
2. **Cross-user profile spoof**: User A writes `/users/userA` with `{ uid: 'userB', ... }` -> `PERMISSION_DENIED`.
3. **Self-assigned admin role**: User A creates `/users/userA` with `{ role: 'admin', ... }` -> `PERMISSION_DENIED`.
4. **Shadow ghost field injection**: User A creates `/users/userA` with extra key `{ isVerified: true }` -> `PERMISSION_DENIED`.
5. **Unverified email write**: User with `email_verified: false` writes `/users/userA` -> `PERMISSION_DENIED`.
6. **Client-forged timestamp**: User A writes `/users/userA` with `createdAt: new Date(2020, 0, 1)` -> `PERMISSION_DENIED`.
7. **Orphaned subcollection write**: User A writes `/users/userA/savedCaseStudies/cs-1` when `/users/userA` does not exist -> `PERMISSION_DENIED`.
8. **Cross-user list query**: User B runs `list('/users/userA/savedCaseStudies')` -> `PERMISSION_DENIED`.
9. **ID poisoning attack**: User A writes `/users/userA/savedCaseStudies/` with a 1500-char ID or invalid characters (`$foo/bar`) -> `PERMISSION_DENIED`.
10. **Value poisoning on update**: User A updates `savedCaseStudies/cs-1` with `{ notes: 'x'.repeat(2000) }` -> `PERMISSION_DENIED`.
11. **Immutable owner overwrite**: User A updates `savedCaseStudies/cs-1` with `{ ownerId: 'userB' }` -> `PERMISSION_DENIED`.
12. **Enquiry history tampering**: User A attempts to update `/users/userA/enquiries/enq-1` with `{ status: 'approved' }` -> `PERMISSION_DENIED`.

## 3. Verification Note
Rules are statically verified with `@firebase/eslint-plugin-security-rules` and aligned verbatim with `firebase-blueprint.json` constraints.
