/** The ONLY network calls, and they do exactly two jobs: name columns, and compile a
 *  stopping condition. THE MODEL NEVER PRODUCES A CELL VALUE — every cell comes from the
 *  DOM. If a naming call fails, deterministic fallback names apply: worse names,
 *  identical data. TECH-SPEC §4, §5. */
export async function nameColumns(_signatures, _samples, _title) {
  throw new Error('not implemented — TECH-SPEC §4');
}
export async function compileCondition(_english, _columns) {
  throw new Error('not implemented — TECH-SPEC §5');
}
