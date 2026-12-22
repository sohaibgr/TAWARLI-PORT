/**
 * Security Rule Verification Scenarios ("Dirty Dozen")
 *
 * Run against the Firebase Local Emulator Suite when testing locally with
 * `@firebase/rules-unit-testing`:
 *   1. Install dev tool: npm install -D @firebase/rules-unit-testing vitest
 *   2. Start emulator: firebase emulators:start --only firestore,storage
 *   3. Execute test suite against firestore.rules & storage.rules
 *
 * This specification documents all 12 rejected attack vectors and the expected
 * allowed admin/public flows enforced by `firestore.rules`.
 */

export const DIRTY_DOZEN_CASES = [
  {
    id: 1,
    name: 'Unauthenticated project create',
    path: 'projects/hack-1',
    operation: 'create',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified owner email spoof',
    path: 'site_content/homepage',
    operation: 'update',
    auth: { uid: 'spoof', email: 'sohaibgourayi@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Non-admin draft read',
    path: 'site_drafts/homepage',
    operation: 'get',
    auth: { uid: 'visitor', email: 'visitor@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Privilege escalation on /admins',
    path: 'admins/attacker',
    operation: 'create',
    auth: { uid: 'attacker', email: 'attacker@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow ghost field injection',
    path: 'projects/aurora-architectural-platform',
    operation: 'update',
    auth: { uid: 'owner', email: 'sohaibgourayi@gmail.com', email_verified: true },
    payload: { isSuperVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'ID poisoning (>128 chars or special characters)',
    path: `projects/${'a'.repeat(160)}`,
    operation: 'create',
    auth: { uid: 'owner', email: 'sohaibgourayi@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'XSS javascript: liveUrl injection',
    path: 'projects/demo-xss',
    operation: 'create',
    payload: { liveUrl: 'javascript:alert(1)' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Client-forged updatedAt timestamp',
    path: 'services/web',
    operation: 'update',
    payload: { updatedAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Spoofed updatedBy UID',
    path: 'certifications/hp-life-social-media-marketing',
    operation: 'update',
    payload: { updatedBy: 'other-user-uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Oversized description (>2000 chars)',
    path: 'projects/oversized',
    operation: 'create',
    payload: { overview: { en: 'x'.repeat(2500), fr: '', ar: '' } },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Unexpected certificateImage field on academic qualification',
    path: 'qualifications/bachelor-accounting-finance',
    operation: 'update',
    payload: { certificateImage: 'https://example.com/fake.png' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Public visitor storage upload',
    path: 'storage:projects/demo/evil.svg',
    operation: 'create',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
] as const;
