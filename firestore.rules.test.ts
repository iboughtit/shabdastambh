/**
 * Security Rule Verification Payloads ("Dirty Dozen") for SHABDastambh News.
 * Verifies that adversarial payloads violate the invariants enforced in firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expectedResult: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
  reason: string;
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Shadow Field Injection on Article Create',
    collectionPath: '/articles/art_shadow_1',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: {
      title: 'Valid Headline Text',
      excerpt: 'Summary',
      body: 'Valid editorial body text.',
      category: 'National',
      author: 'Desk',
      placement: 'Latest',
      status: 'Published',
      language: 'en',
      imageUrl: '',
      readTime: '3 min',
      publishedLabel: '10m ago',
      authorId: 'admin_uid',
      isVerified: true, // Ghost field
    },
    reason: 'Blocked by isValidArticle() keys().hasOnly() strict schema check.',
  },
  {
    id: 2,
    name: 'Unverified Admin Email Spoof',
    collectionPath: '/articles/art_spoof_1',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    reason: 'Blocked by isVerifiedUser() requiring request.auth.token.email_verified == true.',
  },
  {
    id: 3,
    name: 'Draft Article Leakage via List',
    collectionPath: '/articles',
    operation: 'list',
    expectedResult: 'PERMISSION_DENIED',
    reason: 'Blocked by allow list: if existing().status == "Published" || isAdmin().',
  },
  {
    id: 4,
    name: 'Non-Admin Article Publish',
    collectionPath: '/articles/art_unauth_1',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    reason: 'Blocked by isAdmin() gate on create.',
  },
  {
    id: 5,
    name: 'Path ID Poisoning',
    collectionPath: '/articles/' + 'a'.repeat(300),
    operation: 'get',
    expectedResult: 'PERMISSION_DENIED',
    reason: 'Blocked by isValidId(articleId) enforcing size <= 128 and regex.',
  },
  {
    id: 6,
    name: 'Oversized Title Denial of Wallet',
    collectionPath: '/articles/art_big_1',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { title: 'X'.repeat(5000) },
    reason: 'Blocked by data.title.size() <= 240 boundary.',
  },
  {
    id: 7,
    name: 'Timestamp Forgery',
    collectionPath: '/breaking_alerts/alert_backdated',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    reason: 'Blocked by incoming().createdAt == request.time.',
  },
  {
    id: 8,
    name: 'Immutable AuthorId Tampering',
    collectionPath: '/articles/art_1',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    payload: { authorId: 'other_uid' },
    reason: 'Blocked by incoming().authorId == existing().authorId and affectedKeys().hasOnly().',
  },
  {
    id: 9,
    name: 'Orphaned Reel Like on Nonexistent Reel',
    collectionPath: '/reels/nonexistent/likes/user_1',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { userId: 'user_1' },
    reason: 'Blocked by parent get(/reels/$(reelId)).data.status == "Published".',
  },
  {
    id: 10,
    name: 'Unatomic Likes Inflation',
    collectionPath: '/reels/reel_1',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    payload: { likesCount: 99999 },
    reason: 'Blocked by likesCount == existing().likesCount + 1 and existsAfter() check.',
  },
  {
    id: 11,
    name: 'PII Newsletter Subscriber Scraping',
    collectionPath: '/newsletter_subscribers/victim_uid',
    operation: 'get',
    expectedResult: 'PERMISSION_DENIED',
    reason: 'Blocked by isOwner(subscriberId) || isAdmin() PII isolation.',
  },
  {
    id: 12,
    name: 'Self-Assigned Admin Privilege Escalation',
    collectionPath: '/admins/attacker_uid',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { email: 'attacker@example.com', role: 'Super Admin' },
    reason: 'Blocked by isAdmin() on /admins create.',
  },
];
