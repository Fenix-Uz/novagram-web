// Shared Novagram analytics counters live in a single Firebase Realtime Database
// used by the iOS, Android and web clients together. Leave both values empty to
// disable analytics entirely — every function in `novagramAnalytics` becomes a
// no-op and no network request is ever made.
//
// DATABASE_URL example: 'https://novagram-stats-default-rtdb.firebaseio.com'
// AUTH_TOKEN is the database secret or a signed token; leave empty when the
// database rules allow unauthenticated writes to `/stats`.

export const NOVAGRAM_ANALYTICS_DATABASE_URL: string = '';
export const NOVAGRAM_ANALYTICS_AUTH_TOKEN: string = '';
