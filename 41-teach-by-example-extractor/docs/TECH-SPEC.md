# Technical Spec — Teach-By-Example Extractor

Depends on `@cbc/core` for `capture/`, `route/`, `consent/`, `keys/`, `deeplink/`,
`offscreen/`, `store/`, `panel/`, and **`expr/`** — the total expression language, built
once in 30 and shared (see 12's tech spec for the same note). This project is its third
consumer.

---

## 1. Manifest

```json
{
  "manifest_version": 3,
  "name": "Teach-By-Example — highlight one, get all of them",
  "version": "0.1.0",
  "description": "Highlight one item and get the rest as a table with named columns — on this page, the next pages, and your other open tabs. Tells you when a site changes and its pattern stops being true, instead of quietly returning the wrong data.",
  "minimum_chrome_version": "138",
  "permissions": ["activeTab", "scripting", "storage", "unlimitedStorage", "sidePanel", "offscreen"],
  "optional_host_permissions": ["https://*/*", "http://*/*", "https://api.anthropic.com/*"],
  "background": { "service_worker": "src/sw/sw.js", "type": "module" },
  "side_panel": { "default_path": "src/panel/panel.html" },
  "options_page": "src/options/options.html",
  "action": { "default_title": "Teach-By-Example" },
  "icons": { "16": "icons/16.png", "32": "icons/32.png", "48": "icons/48.png", "128": "icons/128.png" }
}
```

**Install-time warnings: zero.** No `tabs` permission — cross-tab work uses tab `id`,
`index` and `windowId`, which need no permission, plus per-origin grants for content
(the same discipline as 06). **No `alarms`**, deliberately: `alarms` is warning-free, but
having it invites scheduled runs, and there are none (PRD §7).

---

## 2. Pipeline

```
1  user highlights one example element               ← the entire configuration step
2  infer the record boundary and field set           §3   deterministic
3  name and type the columns                         §4   model, names only
4  extract page 1, verify every row                  §6
5  [optional] compile the stopping condition         §5   model → expression → approval
6  [optional] follow pagination, bounded             §7   human-speed, robots-aware
7  [optional] extract across already-open tabs       §8
8  verify, mark, measure drift                       §6
9  export CSV / JSON / Markdown, or hand to Claude   §9
```

Steps 1, 2, 4, 6 need no key and no network. The model appears in exactly two places —
naming columns and compiling a stopping condition — and in **neither does it produce a
data value**.

---

## 3. Inference — `infer/`

### 3.1 Record boundary

From the highlighted element, walk ancestors computing a **repeat score** per candidate:
the number of siblings sharing its tag and class signature, the structural similarity of
their subtrees (tree-edit distance on tag paths, capped depth), and the variance in their
text lengths.

The record root is the shallowest ancestor whose siblings score above threshold and whose
count is ≥ 3. Below 3, the page is treated as **single-record** (§3.3) rather than forcing
a list.

### 3.2 Field discovery

Within the record root, every leaf carrying text, an `href`, a `src`, or a
`datetime`/`content` attribute becomes a candidate field. Fields present in **≥ 80% of
records** are kept; the rest go to an "inconsistent fields" list the user can add back —
visible, never silently dropped.

Field identity is a **path signature** relative to the record root — tag path plus
class-signature plus ordinal — not a brittle absolute selector. This is the same
multi-signal discipline as 12's targets, and it's what makes §6's verification meaningful.

### 3.3 Single-record and semi-structured pages

The differentiator over Instant Data Scraper. When there's no repeating structure, fields
come from a different set of signals: `<dl>` pairs, label-value table rows, microdata and
JSON-LD (`application/ld+json` — parsed, never executed), Open Graph and meta tags, and
heading-to-paragraph pairs.

Extraction then yields **one row**, which is a legitimate answer and often the one the
user wanted across forty tabs.

### 3.4 Typing and normalization — `infer/types.js`

Deterministic, no model:

| Type | Detection | Normalization |
|---|---|---|
| number | numeric with separators | plain float, separators removed |
| currency | symbol or ISO code | value + `currency` column |
| date | ISO, common locales, `<time datetime>` | ISO-8601; **ambiguous DD/MM vs MM/DD is flagged, not guessed** |
| duration | `2h 15m`, `PT2H15M` | seconds |
| url | `href` | absolute |
| boolean | in stock / out of stock pairs | true/false, with the source text kept |
| text | fallback | trimmed, whitespace collapsed |

Ambiguous dates are the classic silent corruption in this category. A `03/04/2026` with no
locale evidence is reported as ambiguous with both readings, and the user picks once per
extraction.

---

## 4. Column naming — the model's first of two jobs

Input: the field path signatures, three sample values each, and the page title. Output:
a name and a type suggestion per field, schema-constrained.

**The model never produces a value.** Every cell in every row comes from the DOM. If the
naming call fails or is unavailable, columns fall back to a deterministic name derived
from the nearest label, heading, or `aria-label` — worse names, identical data.

This is what fixes `div_3_text` without introducing any way for a model to fabricate
content.

---

## 5. Stopping conditions — the model's second job

The user types English. The model compiles it to an expression in **`@cbc/core/expr`** —
total, bounded, no host access, no `eval` (see 30 §4).

```
"until I have 50 that are in stock"
  → count(rows where row.inStock) >= 50

"until results get older than 2024"
  → row.date < date('2024-01-01')
```

Three rules:

1. **The compiled expression is shown in plain form and must be approved before the run.**
   The user sees `row.date < 2024-01-01`, not a paraphrase of their own sentence
2. **Evaluation is deterministic**, per row, by shipped code. A model never decides when
   to stop
3. **Every run has a hard bound anyway** — pages and items — visible, finite, and not
   removable. The stopping condition can only make a run *shorter*

An expression referencing a column that doesn't exist fails at approval time with the
column list shown, rather than silently never matching.

---

## 6. The self-validating loop — `verify/`

The actual product (PRD §3).

### 6.1 Per-row verification

Immediately after extraction, each row is re-resolved against the live DOM: does the field
path signature still resolve, and does it still yield this value? A row failing any field
is marked:

```js
{ ...row, _verify: { ok: false, fields: ['price'], reason: 'path-resolved-empty' } }
```

**Marked, never dropped.** A dropped row is invisible; a marked row is a question the user
can answer.

### 6.2 Drift

Per pattern, per run, stored locally:

```js
{ patternId, runs: [{ at, rows, verified, fieldMissRate: { price: 0.02 } }] }
```

A run whose verified fraction falls below **0.8**, or whose miss rate on any field rises
above **0.25**, **stops the run and reports**. It does not continue and it does not
silently emit partial data.

### 6.3 Repair

On a stop, the extension re-runs inference on the current page and shows a **diff** of the
pattern — which field paths moved, which vanished, which appeared. The user approves,
edits, or discards. **Repairs never auto-apply**, because an auto-repaired pattern that's
wrong is exactly the silent-garbage failure the loop exists to prevent.

---

## 7. Pagination — `run/paginate.js`

Detection is deterministic: `rel="next"`, numbered pagination, a "next"/"more" control, or
an infinite-scroll sentinel. **The detected mechanism is shown before the run starts**, so
the user knows whether it's clicking a link or scrolling.

Constraints, none of which the user can remove:

| Constraint | Value |
|---|---|
| Minimum interval between navigations | 1,500 ms, floor, non-configurable to zero |
| Maximum pages per run | 100, visible, and the run reports where it stopped |
| `robots.txt` | Fetched once per origin and respected for **initiated navigation**. Not applied to the page the user is already on — a visitor reading what's in front of them is not crawling |
| 429 / 503 | Stop the run. No aggressive retry, no backoff loop dressed as persistence |
| Login form, CAPTCHA, or access control detected | Stop. Never interact |
| Cross-origin navigation | Requires an explicit grant for that origin, requested at the moment it's needed |

A tool that hammers a small site into an outage has harmed a person, and "the user asked
for it" is not an answer (PRD §6).

**There is no scheduling API surface in this codebase.** No `alarms`, no background run,
no queue that survives the panel closing. Every run is person-initiated, visible while it
happens, and stoppable instantly.

---

## 8. Cross-tab — `run/tabs.js`

Only tabs the user **already has open**, only origins they've granted, and the full list
is shown before anything runs. Each tab is extracted with the same pattern; a tab whose
structure doesn't match is reported as a mismatch rather than coerced.

Tab `id`, `index` and `windowId` need no permission; content requires the per-origin
grant. **The `tabs` permission is never added** — it reads as "Read your browsing history"
(same rule as 06).

---

## 9. Export and storage

| Data | Where | Lifetime |
|---|---|---|
| Patterns, drift history | IndexedDB (offscreen), `unlimitedStorage` | Until deleted |
| Extracted rows | IndexedDB, per extraction | Until deleted by the user |
| Page content | Not retained beyond the extraction | — |

Exports: CSV (with a header row of the named columns), JSON (rows plus a `_meta` block
carrying pattern id, run bounds, verification rates, and the stopping expression),
Markdown table, and a deep-link handoff via `@cbc/core` (**PF-1** applies to the fallback).

The `_meta` block matters: an exported table with no record of how complete it is, or
where the run stopped, is the thing people paste into decisions.

---

## 10. Failure modes

| Failure | Behavior |
|---|---|
| No repeating structure | Single-record extraction (§3.3). One row is a valid answer |
| Fewer than 3 candidate records | Treated as single-record, not forced into a list |
| Field inconsistent across records | Listed under "inconsistent fields", addable, never silent |
| Ambiguous date format | Flagged with both readings; the user picks once |
| Naming call unavailable | Deterministic fallback names; identical data |
| Stopping expression references a missing column | Fails at approval with the column list shown |
| Verified fraction below 0.8 | Run stops, reports, offers a pattern diff |
| Pagination mechanism not detected | Says so; single-page extraction still delivered |
| 429 / 503 | Stop, report, no retry storm |
| Login or CAPTCHA encountered | Stop. Never interact |
| `robots.txt` disallows the next path | Stop, and name the rule that stopped it |
| Tab structure differs mid-run | Reported as a mismatch for that tab, not coerced |
| Page uses shadow DOM | Open and closed roots both traversed via `chrome.dom.openOrClosedShadowRoot()` — no permission required. A pattern learned inside a closed root is marked as such, because such components change shape more often than plain markup and the pattern is likelier to go stale |

---

## 11. Definition of done

- [ ] Loads unpacked with **no permission dialog**
- [ ] `node tools/verify.mjs` passes
- [ ] No `tabs` permission, no `alarms` permission
- [ ] One highlighted example yields a correct table on ≥8 of 10 real listing pages
- [ ] Columns are human-readable with correct types on all of them
- [ ] A single-record page extracts correctly
- [ ] JSON-LD is parsed, never executed
- [ ] Ambiguous dates flagged, never guessed
- [ ] Model produces names and expressions only — **no cell value comes from a model**,
      fixture-verified
- [ ] Stopping expression shown in plain form and approved before the run
- [ ] Hard page and item bounds visible and not removable
- [ ] Every row verified against the DOM; failures marked with reasons, never dropped
- [ ] Redesign fixture stops the run and reports rather than emitting garbage
- [ ] Pattern repair requires approval; never auto-applies
- [ ] Navigation interval floor cannot be set to zero
- [ ] `robots.txt` respected for initiated navigation; the blocking rule is named
- [ ] 429/503 stops the run
- [ ] No login, CAPTCHA, or access-control interaction path exists — grep-verified
- [ ] No scheduling or background-run path exists — grep-verified
- [ ] Cross-tab lists the tabs before running; mismatches reported
- [ ] Exports carry a `_meta` block with bounds, verification rates, and the expression
- [ ] Works with no API key, with fallback column names
- [ ] Zero runtime dependencies
