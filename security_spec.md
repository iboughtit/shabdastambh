# SHABDastambh News — Firestore Security Specification

## 1. Data Invariants
1. **Master Source of Truth**:
   - Newsroom editors/admins are verified strictly via `admins/{uid}` document existence OR the verified bootstrap admin email (`khansohail23671@gmail.com` with `email_verified == true`).
   - Only `Published` articles, `Published` reels, and `active == true` breaking alerts are publicly readable; drafts, scheduled articles, and inactive alerts are readable strictly by verified admins.
   - `reels/{reelId}/likes/{userId}` requires parent `reels/{reelId}` to exist and be `Published`, and atomic updates to `likesCount` (+1/-1) via `getAfter` / `existsAfter`.
   - `newsletter_subscribers/{subscriberId}` contains PII (`email`) and is readable strictly by the owning authenticated user (`subscriberId == request.auth.uid`) or verified admin.
   - All document IDs are validated against `^[a-zA-Z0-9_\-]+$` with max length 128 on single-doc operations.
   - All string fields enforce explicit `.size()` bounds synchronized verbatim with `firebase-blueprint.json`.
   - `createdAt` is immutable after creation and validated against `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Article Create**: Admin sends extra `isVerified: true` field -> rejected by `hasOnly()`.
2. **Unverified Admin Email Spoof**: User claims admin email with `email_verified: false` -> rejected by `isVerifiedAdmin()`.
3. **Draft Article Leakage via List**: Anonymous or non-admin user lists `/articles` without `status == 'Published'` -> rejected by `resource.data.status == 'Published'`.
4. **Non-Admin Article Publish**: Authenticated non-admin attempts to create/update `/articles/{id}` -> rejected by `isAdmin()`.
5. **ID Poisoning**: Attacker targets `/articles/../../../evil` or 500-char ID -> rejected by `isValidId()`.
6. **Denial of Wallet Oversized Body**: Admin sends 50KB `title` (> 240 chars) -> rejected by `size()` check.
7. **Timestamp Forgery**: Create payload sets `createdAt` in the past instead of `request.time` -> rejected by `incoming().createdAt == request.time`.
8. **Immutable Field Tampering**: Update attempts to alter `createdAt` or `authorId` -> rejected by `incoming().createdAt == existing().createdAt` & `affectedKeys().hasOnly(...)`.
9. **Orphaned Reel Like**: User creates `/reels/nonexistent/likes/{uid}` without existing Published parent reel -> rejected by parent `get()` check.
10. **Unatomic Likes Inflation**: Non-admin increments `likesCount` by +500 without creating their own `/likes/{uid}` doc -> rejected by `incoming().likesCount == existing().likesCount + 1` and `existsAfter(...)`.
11. **PII Subscriber Scraping**: Authenticated non-admin attempts `get` or `list` on `/newsletter_subscribers/{otherUid}` -> rejected by owner/admin gate.
12. **Self-Assigned Admin Escalation**: Regular user attempts to create `/admins/{myUid}` -> rejected by `isAdmin()`.
