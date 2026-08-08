/** Record-boundary inference from ONE highlighted element. TECH-SPEC §3.1.
 *
 *  Walk ancestors computing a repeat score: sibling count sharing tag + class signature,
 *  structural similarity of subtrees (tree-edit distance on tag paths, capped depth), and
 *  variance in text lengths. The record root is the shallowest ancestor scoring above
 *  threshold with >= 3 siblings.
 *
 *  BELOW 3, THE PAGE IS SINGLE-RECORD (see single.js) — not a forced list. One row is a
 *  valid and frequently-wanted answer, especially across forty tabs. */
export const MIN_RECORDS = 3;
export function findRecordRoot(_el) { throw new Error('not implemented — TECH-SPEC §3.1'); }
