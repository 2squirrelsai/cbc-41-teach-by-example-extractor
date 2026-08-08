/** Per-pattern, per-run drift history, stored locally.
 *
 *  A run whose verified fraction falls below 0.8, or whose miss rate on any field rises
 *  above 0.25, STOPS THE RUN AND REPORTS. It does not continue, and it does not silently
 *  emit partial data. TECH-SPEC §6.2. */
export const MIN_VERIFIED_FRACTION = 0.8;
export const MAX_FIELD_MISS_RATE = 0.25;
export function record(_patternId, _runStats) { throw new Error('not implemented — TECH-SPEC §6.2'); }
