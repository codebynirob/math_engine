# Security Specification (Phase 0 TDD)

## 1. Data Invariants

1. **Problem Publication Boundary**: Learners and unauthenticated visitors may only read `/problems/{problemId}` documents where `status == 'published'`. Draft problems (`status == 'draft'`) are visible only to Managers (`isBootstrappedAdmin()` or `isAdmin()`).
2. **Manager-Only Problem Mutations**: Creating, updating, or deleting `/problems/{problemId}` requires a verified account (`request.auth.token.email_verified == true`) that is an authorized Manager (either bootstrapped manager email `nirobsaha.web@gmail.com` or an existing `/admins/{uid}` record).
3. **Strict Problem Schema & Immutability**: Every `/problems/{problemId}` write must pass `isValidProblem(incoming())` enforcing exact allowed keys (`hasAll` + `hasOnly`), valid `topicId` (one of 11 topics), `day` between `1` and `30`, valid widget `config` structure for its `type`, bounded string lengths, `authorId == request.auth.uid` on create, immutable `authorId` and `createdAt` on update, and `updatedAt == request.time`.
4. **Private Learner Progress**: `/learnerProgress/{userId}` can only be read or mutated by the owning verified user (`request.auth.uid == userId`) or a Manager. Listing `/learnerProgress` is unconditionally denied (`allow list: if false;`).
5. **Admin Allowlist Integrity**: Only the verified bootstrapped manager may list, create, or delete `/admins/{adminId}` documents. Non-managers can never self-assign manager privileges.
6. **Path ID Hardening**: All single-document operations validate document IDs with `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `size() <= 128`).

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Be Denied)

1. **Learner Creates Problem**: Non-manager signed-in user attempts to create `/problems/p1` -> `PERMISSION_DENIED`.
2. **Unverified Admin Email Spoof**: Caller with `email: "nirobsaha.web@gmail.com"` and `email_verified: false` attempts to create `/problems/p2` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection on Problem Create**: Manager creates `/problems/p3` with extra ghost key `isFeatured: true` -> `PERMISSION_DENIED`.
4. **Oversized Prompt Poisoning**: Manager creates `/problems/p4` with `prompt` of 1,500 characters (`> 1000`) -> `PERMISSION_DENIED`.
5. **Invalid Topic Injection**: Manager creates `/problems/p5` with `topicId: "quantum-magic"` -> `PERMISSION_DENIED`.
6. **Client Timestamp Forgery**: Manager creates `/problems/p6` with a client-supplied past timestamp instead of `request.time` -> `PERMISSION_DENIED`.
7. **Immutable Author Hijack on Update**: Manager updates `/problems/p1` attempting to change `authorId` -> `PERMISSION_DENIED`.
8. **Draft Problem Leak**: Non-manager learner attempts `get` or `list` on a `/problems/draft-1` document with `status: "draft"` -> `PERMISSION_DENIED`.
9. **Value Poisoning on MCQ Config**: Manager updates `/problems/p1` with `config.options: [123, 456]` (non-string option) or `correctIndex: 99` -> `PERMISSION_DENIED`.
10. **Cross-User Progress Read/Write**: Learner A attempts to read or update `/learnerProgress/learnerB` -> `PERMISSION_DENIED`.
11. **Self-Assigned Admin Escalation**: Regular user attempts to create `/admins/{theirUid}` with `role: "manager"` -> `PERMISSION_DENIED`.
12. **Poisoned Document ID**: Manager attempts to create `/problems/bad..id$with%spaces` -> `PERMISSION_DENIED`.
