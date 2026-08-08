/** Deterministic typing and normalization. No model. TECH-SPEC §3.4.
 *
 *  AMBIGUOUS DATES ARE THE CLASSIC SILENT CORRUPTION in this category. A "03/04/2026"
 *  with no locale evidence is reported as AMBIGUOUS WITH BOTH READINGS and the user picks
 *  once per extraction. It is never guessed. */
export const TYPES = ['number', 'currency', 'date', 'duration', 'url', 'boolean', 'text'];
export function inferType(_samples) { throw new Error('not implemented — TECH-SPEC §3.4'); }
