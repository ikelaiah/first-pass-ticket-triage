# Architecture

First Pass is a static site: plain HTML, CSS and vanilla JavaScript ES modules,
with no build step and no runtime dependencies. The only development-time
dependencies are ESLint, Prettier and TypeScript (for JavaScript type checking).

## Context and evidence

The analyser keeps the normalised ticket for evidence quotes. It replaces
recognised historical and hypothetical outage spans with spaces in the
scoring copy so offsets stay aligned. Scope detection records whether a
population is affected, informed, unaffected or providing a workaround
before comparing group sizes. The priority matrix is unchanged.

These rules match specific phrases and clause boundaries. They can miss
unusual wording or link unrelated facts in a long sentence. Review mixed
incidents individually and confirm the current impact with the requester.

Labelled examples, hypothetical failures and recoveries are filtered in
that order. The recovery check compares configured system names, common
equipment terms and nearby references with the positions of symptoms and
possible disclosures. If independent evidence remains, resolved spans stay
in the ledger and are excluded from scoring. Standalone recoveries retain
the existing resolved policy. Pronouns and multiple faults affecting the
same service can still require human review.

## Language checks

The engine normalises spelling before expanding contractions. This lets
“cant conect” become “can not connect” before the symptom and negation
checks. It uses a short list of patterns with word boundaries. Ambiguous
forms such as “cant” require a recognised verb. The engine does not guess
the nearest product name. A misspelt system name can still hide a service
dependency. Evidence positions refer to the normalised text.

The paired cases in [tests/language.mjs](https://github.com/ikelaiah/first-pass-ticket-triage/blob/main/tests/language.mjs)
cover 100 reports per deployment. Each checks the priority and a relevant
fact such as scope, service, workaround or disclosure. The 200 reports
share scenarios across profiles. These regression results cannot estimate
accuracy on an independent sample.

## Auditable calculations

The explanation uses the same contribution lists as the engine. Each axis
in `result.chain` includes `drivers`, `rawScore`, `score`, `baseLabel` and
the final `label`. The ordered `modifiers` include policy decisions and
direct analyst changes. [Calculation examples](framework.md) are covered
by the acceptance suite. The tests also sum both lists for every stress case.

The stress fixtures in `tests/stress.mjs` are synthetic. They check both
profiles and include evidence assertions on selected cases. Treat them as
regression coverage. Use independently reviewed tickets for validation.

## Pipeline

```text
ticket text
   ↓  normalise + clause split + negation-aware phrase matching   (negation.js)
   ↓  the eight decision questions                                (scope, symptom, risks,
   ↓                                                              recoverability, containment,
   ↓                                                              deadline, driver, workaround,
   ↓                                                              harm-timing)
Impact + Urgency  (weighted, then a hard-safety calibration)      (impact.js, urgency.js, policy.js)
   ↓
3x3 matrix — the only place a P number is decided                 (priority-matrix.js)
   ↓
P1–P4 + confidence + reasoning + ranked follow-up questions       (analyzer.js, confidence.js)
   ↓  pure projections that cannot change P
Safe Next Action · Triage Handoff · Suggested reply               (next-action.js, ui/handoff.js, ui/reply.js)
```

`analyse(text, overrides)` in `js/engine/analyzer.js` is the single entry point.
It returns a plain object that the UI renders.

## Module map

| Path                                | Responsibility                                                                                                                   |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `js/engine/negation.js`             | Normalisation, contraction/spelling expansion, clause splitting, negation-aware phrase matching (`scan`, `scanPositive`, `has`). |
| `js/engine/evidence.js`             | The evidence ledger: records each fact with authority, temporal state, polarity, context and role.                               |
| `js/engine/scope.js`                | I1 — affected population, parsed counts, comparison guards.                                                                      |
| `js/engine/symptom.js`              | Technical symptom and severity bands.                                                                                            |
| `js/engine/risks.js`                | I3 — payroll, payments, privacy, security, safety, safeguarding, data integrity, plus risk modifiers.                            |
| `js/engine/recoverability.js`       | I3 — explicit recoverable vs unrecoverable loss.                                                                                 |
| `js/engine/containment.js`          | I4 — contained, spreading, recurring, unknown extent.                                                                            |
| `js/engine/deadline.js`             | U5 — now … no deadline, and committed vs bare timing.                                                                            |
| `js/engine/driver.js`               | U6 — statutory, operational or preference.                                                                                       |
| `js/engine/workaround.js`           | U7 — availability and daily cost, honouring negation.                                                                            |
| `js/engine/harm-timing.js`          | U8 — active vs pending harm.                                                                                                     |
| `js/engine/impact.js`, `urgency.js` | Weighted scoring of the two matrix inputs.                                                                                       |
| `js/engine/policy.js`               | The hard-safety calibration applied before the matrix.                                                                           |
| `js/engine/priority-matrix.js`      | The authoritative Impact × Urgency table and `priorityFor`.                                                                      |
| `js/engine/confidence.js`           | Heuristic evidence completeness and conflicts.                                                                                   |
| `js/engine/next-action.js`          | Safe Next Action policy (structured evidence in, advisory out).                                                                  |
| `js/engine/analyzer.js`             | The pipeline: composes the modules below into the result model.                                                                  |
| `js/engine/decision-context.js`     | The one context rule kept: an explicit "resolved" update is not live.                                                            |
| `js/engine/blocked-process.js`      | I2 — the blocked or impaired business process.                                                                                   |
| `js/engine/input-relevance.js`      | The support-signal boundary (system, symptom or risk).                                                                           |
| `js/engine/facets.js`               | I1–I4/U5–U8 projections shown on the result card.                                                                                |
| `js/engine/follow-up-questions.js`  | Ranked missing information (diagnostic → priority → confidence).                                                                 |
| `js/engine/reasoning.js`            | The reasoning list and the one-line justification.                                                                               |
| `js/engine/policy-evidence.js`      | Adapter from detector results to the policy evidence shape.                                                                      |
| `js/engine/next-action-evidence.js` | Adapter from the result to the Safe Next Action evidence shape.                                                                  |
| `js/engine/overrides.js`            | Validation of manual refinement overrides.                                                                                       |
| `js/data/phrases.js`                | The phrase-dictionary barrel; re-exports every facet module.                                                                     |
| `js/data/phrases/*`                 | One module per facet (`scope`, `urgency`, `deadline`, `workaround`, `symptoms`, `risks`, `framework`) plus `shared`.             |
| `js/data/systems.js`                | System detection: deployment profile combined with generic catalogue identity.                                                   |
| `js/data/platform-catalogue.js`     | Generic Pre-K-12 platform identity, categories and metadata (recognition/routing only).                                          |
| `js/data/examples.js`               | The worked examples — also the test oracle.                                                                                      |
| `js/deployment.js`                  | The active deployment profile: one organisation's systems and deployment facts.                                                  |
| `js/ui/render-result.js`            | Composes the result card from `js/ui/render/*`.                                                                                  |
| `js/ui/render/*`                    | `banner`, `ask`, `chain`, `eight-questions`, `projections`, `panel`.                                                             |
| `js/ui/*` (other)                   | The matrix, refinement controls, reply, handoff, share, clipboard, dom.                                                          |

## Invariants

These hold for every result and are asserted in `tests/triage.test.mjs`:

1. **Only the matrix names a priority.** For an assessed result,
   `suggestedPriority === priorityFor(impact, urgency)`.
2. **Projections cannot feed back.** Safe Next Action, the handoff and the reply
   read the analysis and never change Impact, Urgency or the priority.
3. **Unknown is not invented.** A missing scope, deadline, workaround or
   consequence stays unknown, lowers confidence and becomes a question.
4. **Input relevance is required.** Scope, time words and declared urgency are
   not support signals; without a recognised system, symptom or risk the result
   is unassessed.
5. **Negation is honoured.** A negation cue cancels a nearby phrase but never
   crosses a clause boundary.

## Privacy boundary

There is no `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon` or `EventSource`
anywhere in the application, and no external asset. A static source scan in
`tests/run.mjs` fails the build if one is ever introduced.
