# PRD — Teach-By-Example Extractor

**Project 41 · Weird · Medium build**

> Highlight one. Get all of them — on this page, the next forty pages, and the twelve
> other tabs.

---

## 1. Problem

Every scraper on the market makes you build a workflow. HARPA, Bardeen, Automa, Web
Scraper: pick a trigger, author a selector, define a loop, map the fields, handle
pagination, name the columns. That's a programming task wearing a GUI, and most people
who need data off a page bounce off it.

The counter-example is unambiguous. **Instant Data Scraper has ~1M installs and 4.9★
across 7,600 ratings purely because it requires zero configuration** — you click it, it
guesses the repeating structure, you get a table. That rating is not about features. It's
about the absence of a setup step.

But it only works on clean lists, and it names your columns `div_3_text`.

## 2. The idea

**Show it one example. Give it a stopping condition in English.**

*"Keep going until you have fifty that meet this, or results get older than 2024."*

No selector authoring, no sitemap graph, no workflow builder. Highlight one item, and the
extension infers the pattern, extracts the rest, follows pagination, and can run across
the other tabs you already have open. Columns come out **named, typed, and normalized**
rather than positional.

## 3. The trick that makes it survive: the self-validating loop

Everything in this category degrades the same way — a site redesigns and the scraper
silently returns garbage or nothing, and the user finds out later, downstream, in a
spreadsheet they've already acted on.

So after every extraction:

1. Each extracted row is **checked back against the rendered page** — does this value
   still appear where the pattern says it does?
2. Rows that don't verify are **marked, not dropped**, with the reason
3. Drift is measured across runs, and a pattern that degrades past a threshold **stops
   and reports** instead of continuing
4. The repair proposal is shown to the user, who approves it before the next run

That loop is the actual product. Extraction is a commodity; extraction that tells you
when it started lying is not.

## 4. The stopping condition is the second half

Every existing tool's stopping condition is "when I said stop" — page count, item count,
or a manual halt. The useful one is semantic:

- *until I have 50 that are in stock*
- *until results are older than 2024*
- *until the price is above £200*
- *until this page's results stop being about the thing I searched for*

Which means the stopping condition is **evaluated per item, deterministically where
possible**, with a hard bound the user can see. Not a model deciding when to quit — a
model *translating* an English condition into an expression the user can read, and then
deterministic evaluation of it.

That's the same pattern the portfolio uses elsewhere: the model proposes, shipped code
disposes.

## 5. Scope

### In
- One-example pattern inference from a highlighted element
- Named, typed, normalized columns
- Same-page repeating structure, plus semi-structured and non-list pages
- Pagination following, with the pattern shown before it runs
- Cross-tab extraction over already-open tabs
- English stopping conditions, translated to a readable expression
- The self-validating loop: verify, mark, measure drift, propose repair
- Export CSV, JSON, Markdown; deep-link handoff to Claude

### Out
- Authentication, login automation, or CAPTCHA handling of any kind
- Bypassing paywalls, rate limits, or access controls
- Background or scheduled crawling (§7)
- Following links off the origin the user started on, without an explicit grant
- Storing extracted content in any cloud service
- Anything on a page the user isn't already looking at

## 6. What it will not do to a website

This product touches other people's sites at volume, which makes restraint a design
requirement rather than a nicety.

- **It navigates at human speed**, with a floor on request interval that the user cannot
  set to zero
- **It respects `robots.txt`** for any navigation it initiates, and says so when a path
  is disallowed. It does not apply that to the page the user is *already on* — the user
  is a visitor, and reading what's in front of them is not crawling
- **It has a hard ceiling** on pages per run, visible and finite
- **It stops on 429 or 503** and does not retry aggressively
- **It never touches a login form, a CAPTCHA, or an access control**

A tool that hammers a small site into an outage has harmed a person, and "the user asked
for it" is not an answer.

## 7. No background crawling

Scheduled and background crawling is the feature that turns this from a *tool* into
*infrastructure aimed at someone else's servers*. It's also what draws ToS and CFAA-shaped
attention, and it's the difference between "a person read forty pages quickly" and "a
bot ran overnight."

Every run is started by a person, is bounded, is visible while it happens, and can be
stopped instantly.

## 8. Requirements

1. Pattern inferred from one highlighted example, with no selector authoring
2. Columns named, typed, and normalized — never `div_3_text`
3. Handles clean lists, semi-structured pages, and single-record pages
4. Stopping conditions in English, translated to a **readable, deterministic** expression
   the user approves
5. Every run has a visible hard bound the user cannot remove
6. Self-validating loop: verify each row against the page, mark failures with reasons
7. Drift measured across runs; a degrading pattern stops and reports
8. Repair proposals require approval before the next run
9. Human-speed navigation with a non-zero floor; `robots.txt` respected for initiated
   navigation; stop on 429/503
10. No auth, CAPTCHA, paywall, or access-control interaction
11. No background or scheduled runs
12. Extracted data stays local unless the user exports or hands off

## 9. Success criteria

- **C1** Install shows no permission dialog; origins granted per site at use
- **C2** One highlighted example produces a correct table on 8 of 10 real listing pages
- **C3** Columns are human-readable names with correct types on all of them
- **C4** A non-list page (a single record) still extracts correctly
- **C5** An English stopping condition compiles to an expression the user can read, and
  evaluates deterministically
- **C6** After a page redesign fixture, the run stops and reports rather than returning
  garbage
- **C7** Unverified rows are marked with reasons, never silently dropped
- **C8** Request pacing cannot be set below the floor
- **C9** No code path submits a login, solves a CAPTCHA, or runs on a schedule

## 10. Risks

| Risk | Mitigation |
|---|---|
| **Silently returns garbage after a redesign** — the defining risk | Self-validating loop, drift measurement, stop-and-report, approval-gated repair |
| Harms a small site | Speed floor, page ceiling, `robots.txt` for initiated navigation, stop on 429/503 |
| Reads as a scraping bot legally | Person-initiated, bounded, visible, no auth handling, no background runs, no access-control bypass |
| Zero-config expectation meets a hard page | Refuses clearly and says what it couldn't infer, rather than emitting a bad table |
| Model invents column values | Values are read from the DOM; the model names and types columns, never fills them |
| Stopping condition misunderstood | The compiled expression is shown in plain form and must be approved before the run |
| Cross-tab extraction feels invasive | Only tabs the user already has open, only origins they've granted, listed before it runs |

## 11. What it is, honestly

Instant Data Scraper's rating tells you exactly what zero-config does to adoption, and
nobody has combined it with the ability to handle a page that isn't a clean list.

The differentiator that lasts isn't the inference — that's a weekend and a good heuristic.
It's the loop that notices when the inference stopped being true, which is the thing every
scraper on the market lacks and every scraper user has been burned by.
