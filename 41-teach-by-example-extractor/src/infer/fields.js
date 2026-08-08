/** Field discovery. Fields present in >= 80% of records are kept; the rest go to an
 *  "inconsistent fields" list the user can add back — VISIBLE, NEVER SILENTLY DROPPED.
 *
 *  Field identity is a PATH SIGNATURE relative to the record root — tag path plus class
 *  signature plus ordinal — not a brittle absolute selector. Same multi-signal discipline
 *  as 12's targets, and it's what makes verification meaningful. TECH-SPEC §3.2. */
export const PRESENCE_THRESHOLD = 0.8;
export function discoverFields(_root, _records) { throw new Error('not implemented — TECH-SPEC §3.2'); }
