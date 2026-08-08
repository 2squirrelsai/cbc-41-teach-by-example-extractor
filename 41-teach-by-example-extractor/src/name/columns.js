/** The model's first job: a name and a type suggestion per field, from path signatures,
 *  three sample values each, and the page title. Schema-constrained.
 *
 *  THE MODEL NEVER PRODUCES A VALUE. This is what fixes `div_3_text` without introducing
 *  any way for a model to fabricate content. TECH-SPEC §4. */
export async function nameColumns(_fields) { throw new Error('not implemented — TECH-SPEC §4'); }
