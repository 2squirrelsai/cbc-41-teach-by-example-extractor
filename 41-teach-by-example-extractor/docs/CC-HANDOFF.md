# Claude Code Handoff — Teach-By-Example Extractor

## Context

Build a Chrome extension where the user **highlights one item** and gets all of them — as
a table with named, typed columns, on this page, the following pages, and their other
open tabs.

Every scraper on the market makes you build a workflow: trigger, selector, loop, field
map, pagination. That's a programming task wearing a GUI. The counter-example is
unambiguous: **Instant Data Scraper has ~1M installs and 4.9★ across 7,600 ratings purely
because it requires zero configuration.** That rating is about the absence of a setup
step. But it only handles clean lists, and it names your columns `div_3_text`.

**The differentiator that lasts is not the inference.** That's a weekend and a good
heuristic. It's **the self-validating loop** — verifying every extracted row back against
the page, marking what fails, measuring drift across runs, and stopping when a pattern
degrades. Every scraper on the market silently returns garbage after a redesign, and every
scraper user has been burned by it.

## Tech Stack

- **Platform**: Chrome Extension MV3, `minimum_chrome_version: 138`
- **Language**: JavaScript, ESM. JSDoc types, no TypeScript
- **Shared**: `@cbc/core` (`capture/`, `route/`, `consent/`, `keys/`, `deeplink/`,
  `offscreen/`, `store/`, `panel/`) and **`@cbc/core/expr`**
- **Inference and typing**: deterministic, no model
- **Local/cloud inference**: column naming and stopping-condition compilation **only**
- **Storage**: IndexedDB (offscreen), `unlimitedStorage`
- **Runtime dependencies**: none
- **Backend**: none

> **`expr/` is built once.** Specced in project 30 (`core/expr`), moved to
> `@cbc/core/expr` when project 12 became its second consumer. This is the third. Do not
> write another evaluator.

## Project Location

```
/Users/anthonyturner/projects/claude-browser-extensions/41-teach-by-example-extractor
```

`@cbc/core` must exist first, including `expr/`.

## Requirements

1. Ship the manifest in `docs/TECH-SPEC.md` §1. **No `tabs`, no `alarms`.**
2. Record-boundary inference and field discovery per §3, with path-signature field
   identity.
3. Single-record and semi-structured extraction per §3.3 — JSON-LD **parsed, never
   executed**.
4. Deterministic typing and normalization per §3.4; **ambiguous dates flagged, not
   guessed**.
5. Column naming by model, names only (§4), with deterministic fallback.
6. Stopping conditions compiled to `expr` and **approved in plain form before the run**
   (§5).
7. Hard page and item bounds, visible, not removable.
8. The self-validating loop per §6: verify, **mark never drop**, measure drift, stop at
   0.8/0.25, approval-gated repair.
9. Pagination constraints per §7, none removable by the user.
10. Cross-tab per §8 — already-open tabs only, listed first.
11. Exports carry the `_meta` block (§9).
12. Every failure-mode row in §10.

## Architecture & Design Decisions

Settled. Do not revisit.

- **The self-validating loop is the product.** Extraction is a commodity; extraction that
  tells you when it started lying is not. Build it in phase 2, not as a polish item.
- **Mark, never drop.** A dropped row is invisible. A marked row is a question the user
  can answer.
- **Repairs never auto-apply.** An auto-repaired pattern that's wrong is exactly the
  silent-garbage failure the loop exists to prevent.
- **The model produces names and expressions. Never a cell value.** Every cell comes from
  the DOM. If the naming call is unavailable, fall back to deterministic names — worse
  names, identical data.
- **The compiled stopping expression is shown and approved**, not paraphrased back. The
  user sees `row.date < 2024-01-01`.
- **A model never decides when to stop.** It translates; shipped code evaluates, per row.
- **Fewer than 3 records means single-record, not a forced list.** One row is a valid and
  frequently-wanted answer, especially across forty tabs.
- **Ambiguous dates are the classic silent corruption here.** `03/04/2026` with no locale
  evidence is reported with both readings; the user picks once.
- **Restraint toward other people's sites is a design requirement.** Speed floor, page
  ceiling, `robots.txt` for initiated navigation, stop on 429/503, never touch a login or
  CAPTCHA. A tool that hammers a small site into an outage has harmed a person, and "the
  user asked for it" is not an answer.
- **`robots.txt` does not apply to the page the user is already on.** A visitor reading
  what's in front of them is not crawling.
- **No background or scheduled runs, and no `alarms` permission to invite them.** That's
  the line between "a person read forty pages quickly" and "a bot ran overnight," and it's
  what draws ToS and CFAA-shaped attention.
- **Never add `tabs`.** It reads as "Read your browsing history." Tab `id`, `index` and
  `windowId` need no permission (same rule as 06).

## File Structure

```
41-teach-by-example-extractor/
├── manifest.json
├── icons/{16,32,48,128}.png     # node tools/icons.mjs 41-teach-by-example-extractor "#87b07a"
└── src/
    ├── sw/
    │   ├── sw.js                # entry — static top-level listeners ONLY
    │   ├── run.js               # orchestration; state in chrome.storage.session
    │   └── cloud.js             # the ONLY network calls: names + expressions
    ├── infer/
    │   ├── boundary.js          # repeat score, record root, >=3 rule
    │   ├── fields.js            # path signatures, 80% rule, inconsistent list
    │   ├── single.js            # dl / label-value / JSON-LD / OG / heading pairs
    │   └── types.js             # deterministic typing. Ambiguous dates flagged
    ├── name/
    │   ├── columns.js           # model names ONLY. Never a value
    │   └── fallback.js          # deterministic names from labels and headings
    ├── stop/
    │   ├── compile.js           # English → @cbc/core/expr
    │   └── bounds.js            # hard page/item ceilings. Not removable
    ├── verify/
    │   ├── row.js               # re-resolve each row against the live DOM
    │   ├── drift.js             # per-pattern history, 0.8 / 0.25 thresholds
    │   └── repair.js            # pattern diff. Approval-gated
    ├── run/
    │   ├── paginate.js          # detection + the §7 constraints
    │   ├── robots.js            # per-origin, initiated navigation only
    │   └── tabs.js              # already-open tabs, listed first
    ├── export/{csv.js,json.js,markdown.js,meta.js}
    ├── offscreen/{offscreen.html,offscreen.js,db.js}
    ├── panel/{panel.html,panel.js,panel.css}
    └── options/{options.html,options.js}
```

## What NOT to Do

- Do NOT let a model produce a cell value, fill a gap, or infer a missing field.
- Do NOT let a model decide when a run stops.
- Do NOT run a stopping condition the user hasn't seen compiled and approved.
- Do NOT allow a run without a visible, finite bound.
- Do NOT drop an unverified row. Mark it.
- Do NOT auto-apply a pattern repair.
- Do NOT continue a run whose verified fraction has collapsed.
- Do NOT guess an ambiguous date format.
- Do NOT execute JSON-LD or any page script. Parse it.
- Do NOT force a list out of fewer than 3 candidate records.
- Do NOT silently drop inconsistent fields.
- Do NOT let the navigation interval be set to zero.
- Do NOT ignore `robots.txt` for navigation the extension initiates.
- Do NOT retry through a 429 or 503.
- Do NOT interact with a login form, CAPTCHA, paywall, or access control.
- Do NOT add scheduling, background runs, or a queue that survives the panel closing.
- Do NOT add the `tabs` or `alarms` permission.
- Do NOT touch a tab the user doesn't already have open.
- Do NOT export a table without its `_meta` block.
- Do NOT use `setTimeout`/`setInterval` in the service worker, or hold run state in
  service-worker globals — use `chrome.storage.session`.
- Do NOT make the `onMessage` listener `async`.
- Do NOT add runtime npm dependencies.

## Environment Variables

None. Optional Anthropic key supplied at runtime via `@cbc/core` `keys/vault`.

## Dependencies to Install

```bash
pnpm install
node tools/icons.mjs 41-teach-by-example-extractor "#87b07a"
```

## Phasing

### Phase 1 — One example, one page, no model
- `boundary.js`, `fields.js`, `single.js`, `types.js`, panel table, CSV export
- Fixture set: 10 real listing pages, 3 single-record pages, 2 semi-structured
- **Verify**: ≥8 of 10 listing fixtures produce a correct table from one highlight;
  single-record pages yield one correct row; ambiguous dates flagged

### Phase 2 — The loop, before anything else gets built
- `row.js`, `drift.js`, `repair.js`, plus **redesign fixtures**: the same pages with
  classes renamed, an element moved, and a field removed
- **Verify**: every redesign fixture stops the run and reports; rows are marked not
  dropped; repair diffs are accurate and require approval

### Phase 3 — Naming and stopping
- `columns.js` + `fallback.js`, `compile.js` + `bounds.js`
- **Verify**: no cell value can originate from a model (fixture-asserted); expressions
  render in plain form; a missing-column expression fails at approval

### Phase 4 — Pagination and cross-tab
- `paginate.js`, `robots.js`, `tabs.js`
- **Verify**: interval floor enforced; page ceiling reported at stop; `robots.txt`
  blocking names its rule; 429 stops; no login/CAPTCHA path exists; cross-tab lists tabs
  before running

## Deliverable Checklist

- [ ] Loads unpacked with **no permission dialog**
- [ ] `pnpm verify 41` passes
- [ ] No `tabs`, no `alarms`
- [ ] ≥8 of 10 listing fixtures correct from one highlight
- [ ] Columns human-readable and correctly typed
- [ ] Single-record extraction works
- [ ] JSON-LD parsed, never executed
- [ ] Ambiguous dates flagged with both readings
- [ ] No cell value originates from a model — fixture-asserted
- [ ] Stopping expression shown in plain form and approved before the run
- [ ] Hard bounds visible and not removable
- [ ] Every row verified; failures marked with reasons
- [ ] Redesign fixtures stop the run and report
- [ ] Repair requires approval
- [ ] Navigation interval floor enforced
- [ ] `robots.txt` respected for initiated navigation; blocking rule named
- [ ] 429/503 stops the run
- [ ] No login, CAPTCHA, or access-control path — grep-verified
- [ ] No scheduling or background-run path — grep-verified
- [ ] Cross-tab lists tabs first; mismatches reported
- [ ] Exports carry `_meta`
- [ ] Works with no API key
- [ ] No `setTimeout`/`setInterval` in `src/sw/**`; no service-worker globals
- [ ] Zero runtime dependencies
