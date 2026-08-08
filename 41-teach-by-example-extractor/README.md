# 41 · Teach-By-Example Extractor

> Highlight one. Get all of them — on this page, the next forty pages, and the twelve
> other tabs.

**Status:** skeleton. **Build order:** after `@cbc/core`, including `expr/`.

## Zero config is the whole adoption story

Every scraper makes you build a workflow: trigger, selector, loop, field map, pagination.
That's a programming task wearing a GUI.

**Instant Data Scraper has ~1M installs and 4.9★ across 7,600 ratings purely because it
requires no setup step.** That rating isn't about features — it's about the absence of
configuration. But it only handles clean lists, and it names your columns `div_3_text`.

So: highlight one item, and give it a stopping condition in English. *"Keep going until
you have fifty that meet this, or results get older than 2024."*

## The self-validating loop is the product

Everything in this category degrades the same way: a site redesigns, and the scraper
silently returns garbage or nothing, and the user finds out downstream in a spreadsheet
they've already acted on.

So every extracted row is checked back against the rendered page. Rows that don't verify
are **marked, not dropped** — a dropped row is invisible, a marked row is a question you
can answer. Drift is measured across runs, and a pattern that degrades past a threshold
**stops and reports** instead of continuing. Repairs are proposed as a diff and never
auto-apply.

Extraction is a commodity. Extraction that tells you when it started lying is not.

## The model names and translates. It never fills a cell

Two jobs only: naming and typing the columns, and compiling an English stopping condition
into a **readable expression the user approves before the run**. Every cell value comes
from the DOM. If the naming call is unavailable, deterministic fallback names apply —
worse names, identical data.

And a model never decides when to stop. It translates; shipped code evaluates, per row,
inside a hard bound the user can see and can't remove.

## Restraint toward other people's sites is a design requirement

1.5-second floor between navigations, 100-page ceiling, `robots.txt` respected for
navigation the extension initiates, stop on 429/503, and it never touches a login form, a
CAPTCHA, or an access control. None of it configurable away.

**No background or scheduled runs**, and no `alarms` permission to invite them — that's
the line between "a person read forty pages quickly" and "a bot ran overnight."

`robots.txt` doesn't apply to the page you're already on. A visitor reading what's in
front of them is not crawling.

## Docs

| | |
|---|---|
| [`docs/PRD.md`](docs/PRD.md) | Zero-config as the wedge, the loop, semantic stopping conditions, what it won't do to a website |
| [`docs/TECH-SPEC.md`](docs/TECH-SPEC.md) | Boundary inference, path signatures, typing, the verification loop and drift thresholds, pagination constraints |
| [`docs/CC-HANDOFF.md`](docs/CC-HANDOFF.md) | Paste-ready Claude Code build brief |
