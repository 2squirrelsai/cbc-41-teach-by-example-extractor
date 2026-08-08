/** Deterministic detection: rel="next", numbered pagination, a next/more control, or an
 *  infinite-scroll sentinel. THE DETECTED MECHANISM IS SHOWN BEFORE THE RUN STARTS, so the
 *  user knows whether it's clicking a link or scrolling.
 *
 *  Constraints, none removable by the user (TECH-SPEC §7):
 *    - >= 1500ms between navigations, floor, not configurable to zero
 *    - <= 100 pages per run, visible, and the run reports where it stopped
 *    - robots.txt respected for INITIATED navigation
 *    - 429/503 stops the run. No aggressive retry, no backoff loop dressed as persistence
 *    - a login form, CAPTCHA, or access control STOPS the run. Never interact
 *    - cross-origin navigation requires an explicit grant, requested when needed
 *
 *  A tool that hammers a small site into an outage has harmed a person, and "the user
 *  asked for it" is not an answer.
 *
 *  THERE IS NO SCHEDULING SURFACE IN THIS CODEBASE. No alarms, no background run, no
 *  queue that survives the panel closing. Every run is person-initiated, visible while it
 *  happens, and stoppable instantly. */
export function detect(_doc) { throw new Error('not implemented — TECH-SPEC §7'); }
