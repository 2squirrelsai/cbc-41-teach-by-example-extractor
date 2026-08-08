/** The model's second job: compile English into an @cbc/core/expr expression.
 *
 *    "until I have 50 that are in stock"  → count(rows where row.inStock) >= 50
 *    "until results get older than 2024"  → row.date < date('2024-01-01')
 *
 *  1. THE COMPILED EXPRESSION IS SHOWN IN PLAIN FORM AND MUST BE APPROVED before the run.
 *     The user sees `row.date < 2024-01-01`, not a paraphrase of their own sentence.
 *  2. Evaluation is DETERMINISTIC, per row, by shipped code. A model never decides when
 *     to stop.
 *  3. Every run has a hard bound anyway — the condition can only make a run SHORTER.
 *
 *  An expression referencing a column that doesn't exist fails AT APPROVAL TIME with the
 *  column list shown, rather than silently never matching. TECH-SPEC §5. */
export function compile(_english, _columns) { throw new Error('not implemented — TECH-SPEC §5'); }
