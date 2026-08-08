/** Fetched once per origin and respected for navigation THE EXTENSION INITIATES.
 *
 *  It is NOT applied to the page the user is already on — a visitor reading what's in
 *  front of them is not crawling. When a rule blocks a path, the run stops and NAMES THE
 *  RULE that stopped it. TECH-SPEC §7. */
export async function allows(_origin, _path) { throw new Error('not implemented — TECH-SPEC §7'); }
