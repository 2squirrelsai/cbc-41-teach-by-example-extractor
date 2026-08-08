/** Orchestration. Run state lives in chrome.storage.session, never in a global.
 *  TECH-SPEC §2.
 *
 *  Steps 1, 2, 4 and 6 need no key and no network. The model appears in exactly two
 *  places — naming columns and compiling a stopping condition — and in NEITHER does it
 *  produce a data value. */
export function onAction(tab) {
  chrome.sidePanel.open({ tabId: tab.id });
  throw new Error('not implemented — TECH-SPEC §2');
}
export const handlers = (msg, sender, sendResponse) => {
  if (msg?.v !== 1) return;
  const run = async () => {
    switch (msg.kind) {
      case 'tbe.infer':    throw new Error('not implemented — TECH-SPEC §3');
      case 'tbe.name':     throw new Error('not implemented — TECH-SPEC §4');
      case 'tbe.compile':  throw new Error('not implemented — TECH-SPEC §5');
      case 'tbe.run':      throw new Error('not implemented — TECH-SPEC §7');
      case 'tbe.repair':   throw new Error('not implemented — TECH-SPEC §6.3');
      case 'tbe.export':   throw new Error('not implemented — TECH-SPEC §9');
      default: return null;
    }
  };
  run().then((r) => sendResponse({ ok: true, result: r }),
             (e) => sendResponse({ ok: false, error: String(e?.message ?? e) }));
  return true;
};
