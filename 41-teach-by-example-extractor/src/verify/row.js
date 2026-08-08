/** Per-row verification, immediately after extraction: does the field path signature
 *  still resolve, and does it still yield this value?
 *
 *  MARKED, NEVER DROPPED. A dropped row is invisible; a marked row is a question the user
 *  can answer.
 *
 *    { ...row, _verify: { ok: false, fields: ['price'], reason: 'path-resolved-empty' } }
 *
 *  TECH-SPEC §6.1. */
export function verifyRow(_row, _pattern, _doc) { throw new Error('not implemented — TECH-SPEC §6.1'); }
