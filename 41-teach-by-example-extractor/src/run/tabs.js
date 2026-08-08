/** Only tabs the user ALREADY HAS OPEN, only origins they've granted, and the full list
 *  is shown before anything runs. A tab whose structure doesn't match the pattern is
 *  REPORTED AS A MISMATCH rather than coerced.
 *
 *  Tab id, index and windowId need no permission; content needs the per-origin grant.
 *  THE `tabs` PERMISSION IS NEVER ADDED — it reads as "Read your browsing history" (same
 *  rule as 06). TECH-SPEC §8. */
export function eligibleTabs() { throw new Error('not implemented — TECH-SPEC §8'); }
