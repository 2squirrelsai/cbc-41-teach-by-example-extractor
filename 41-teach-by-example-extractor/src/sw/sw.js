/**
 * Teach-By-Example — service worker entry.
 * Static top-level listeners only. No globals. No timers.
 *
 * ZERO CONFIG IS THE ADOPTION STORY. Instant Data Scraper has ~1M installs and 4.9 stars
 * across 7,600 ratings purely because it requires no setup step. But it only handles
 * clean lists and names your columns div_3_text.
 *
 * THE SELF-VALIDATING LOOP IS THE PRODUCT. Extraction is a commodity; extraction that
 * tells you when it started lying is not. Every scraper on the market silently returns
 * garbage after a redesign, and every scraper user has been burned by it.
 *
 * NO `tabs` PERMISSION (reads as "Read your browsing history") and NO `alarms` — alarms
 * is warning-free, but having it invites scheduled runs, and there are none.
 */
import { onAction, handlers } from './run.js';

chrome.action.onClicked.addListener(onAction);
chrome.runtime.onMessage.addListener(handlers);
