/** On a stop, re-run inference on the current page and show a DIFF of the pattern — which
 *  field paths moved, which vanished, which appeared. The user approves, edits, or
 *  discards.
 *
 *  REPAIRS NEVER AUTO-APPLY. An auto-repaired pattern that's wrong is exactly the
 *  silent-garbage failure this loop exists to prevent. TECH-SPEC §6.3. */
export function proposeRepair(_pattern, _doc) { throw new Error('not implemented — TECH-SPEC §6.3'); }
