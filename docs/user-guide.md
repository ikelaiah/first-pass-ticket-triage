# User guide

First Pass helps application support staff and IT specialists in secondary
schools, colleges and universities prioritise IT tickets. It suggests a
P1–P4 priority and explains the evidence behind it.

Analysis runs in your browser. Theme preferences persist locally. Reviews
and custom settings last until reload unless you export them. Anyone with
a share link can read the original ticket.
See [PRIVACY.md](https://github.com/ikelaiah/first-pass-ticket-triage/blob/main/PRIVACY.md).

## Choose an education profile

Select **Schools (K–12)** for the default 19-school group or
**Tertiary (university)** for the eight-faculty example. Check the
[deployment assumptions](deployment.md) against your institution.

Switching keeps the ticket and recalculates an existing assessment. Confirm
before clearing refinements. The example list changes with the profile.
Shared links carry the profile and original ticket. Anyone with a link can
read its contents, so keep student records and research data out of links.

## The workflow

1. **Paste the report** with enough context to identify the service, who is affected
   and what they cannot do. Remove unnecessary personal details and signatures.
2. **Select _Analyse Priority_** (or press <kbd>Ctrl</kbd>+<kbd>Enter</kbd>).
3. **Read the verdict**, then the **8 Questions** panel, then the **follow-up
   questions**.
4. **Ask the requester** the question marked **Ask first** if it is still open.
5. If you already know an answer, **refine it** and the priority recalculates.

## Reading the result

Editing text removes the result and share link. Undo the edit to restore your
refinements before analysing different text. Clearing the form or loading an
example also discards the recovery copy.
Clear and example replacement ask for confirmation when there is text to discard.

Use **Ask**, **Refine**, **Handoff** and **More** to move through a result.
Use **More** to open supporting evidence and the eight checks.

- **Suggested priority** — P1–P4, or _Unassessed_ when nothing recognisable was
  stated.
- **Impact** and **Urgency** — the two inputs the matrix uses.
- **Ask the requester** — questions ranked by next action, priority and context,
  with **Copy all questions**. The handoff includes up to three questions.
- **Safe Next Action** — a suggestion of what to do next (Clarify, Verify,
  Investigate, Contain, Escalate, Plan). It is advisory and never changes the
  priority.
- **Why P#?** — the evidence → Impact/Urgency → matrix chain.
- **8 Questions — Impact vs Urgency** — each question is _Answered_,
  _Inferred_ or _Unknown_, with the quote that decided it.
- **Triage Handoff**, **Suggested reply**, then **Classification**,
  **Assessment confidence**, **Risk flags**, **Reasoning** and
  **Missing information**.

Confidence measures how much evidence supports the classification. Even a high
confidence result can have missing facts. Check the unknown count and follow the
safe next action before intervening. Unassessed requests have no assigned priority.

## Ask, don't guess

Select **How confidence was calculated** for the signed points. Low means
below 50, Medium means 50–74 and High starts at 75. A score of 38/100 on
“Edumate is down.” measures sparse evidence. The school profile still
suggests P1. Follow local incident procedures while gathering details.

**Ask first** highlights the first of up to six questions. A blocker for
the next action takes precedence. Other labels distinguish questions that
could change priority from those that add context. For example, clarify
whether a login problem affects one person, a class or a whole school.
For a university, check the course and faculty affected.

Confirm known answers in **Refine**. The score and questions update together.
The draft reply includes up to two diagnostic or priority questions. The
handoff includes the first three questions, including context if space allows.
Review both before sharing.

If the ticket states no system, symptom or risk at all, the result is
**unassessed** — the tool asks which IT system, application, device or service
needs support. That is not a P4.

## Refine the assessment

Choose **Refine** or use a question’s shortcut to confirm scope, business consequence, workaround,
deadline, containment, deadline driver, harm timing or critical risks, or to
override Impact/Urgency. Only values you actually change are treated as
confirmed, and the priority recalculates immediately. Review the matched wording
under each field. Reanalysing unchanged text keeps your refinements.
If a tab spans midnight, select **Analyse Priority** again to check the
current academic window. The displayed assessment does not refresh itself. Use **Reset to
detected values** to discard them, or **Add detail to ticket** to edit the source
and start a new assessment.

## Explain the priority in a meeting

Open **More → Why this priority**. Start with the affected operation, people
and time pressure. Point to the signed contributions, then read any policy
or analyst changes before the final matrix lookup. For example, a student
information system failure can raise both starting levels from Medium to
High. The result is P1 even though the numeric scores alone imply P3.

The [calculation guide](framework.md) includes the thresholds and five
reproducible decisions. When a child may be in immediate danger, follow
local safeguarding procedures without waiting for the software or a reply.

## The eight questions

| #   | Question                                                              |
| --- | --------------------------------------------------------------------- |
| I1  | Who and how many are affected?                                        |
| I2  | What can they not do that they could do yesterday?                    |
| I3  | Is anything wrong, exposed, lost or unsafe — and can it be recovered? |
| I4  | Is it contained, or spreading, recurring, or of unknown extent?       |
| U5  | When do you need this by?                                             |
| U6  | What creates the deadline — a requirement or a preference?            |
| U7  | Can work continue — and what does the workaround cost per day?        |
| U8  | Is the harm happening now, or waiting to happen?                      |

The full definitions are in [PRIORITY-FRAMEWORK.md](https://github.com/ikelaiah/first-pass-ticket-triage/blob/main/PRIORITY-FRAMEWORK.md).

## Share a ticket

After manual changes, **Share original ticket** opens the automatic assessment for the
original text. Use **Copy handoff** to share the reviewed priority and impact instead.

**Share Link** puts the ticket (up to 2000 characters) into the URL fragment
(`#t=…`). The fragment is not sent to the server, but anyone with the link can
read it — do not share sensitive tickets this way.

## Institution policies

Use **Institution settings** to configure a school group or university without editing code. Compare the current and proposed priority before applying changes. Import or export a JSON file to reuse the settings.

Choose the education profile first. Set the institution name, reporting unit and count. Add a service by name and optional comma-separated aliases. Using a built-in name replaces its critical, shared and minimum settings. Critical services contribute to impact. Shared services can widen the affected population. Standard scoring applies unless you choose a failure minimum of P1 or P2.

For one inclusive examination, enrolment or reporting window per service, enter both dates and a minimum. The stronger minimum applies on the device’s local assessment date. A confirmed failure without a working alternative triggers the rule. Review **Why this priority** for the service and active rule. Preview uses the original ticket without analyst overrides.

Apply clears refinements after confirmation. Settings last until reload, profile switch or **Restore defaults**. Shared links exclude custom rules. Keep a settings export for reuse. Import validates the file and loads a draft for review. It never runs code. Use only public service names and check aliases for ambiguity.

## Local decision reviews

Use **More → Review decision** to record agreement or a corrected P1–P4 decision, including Unassessed. Review counts, corrections and a JSON export stay under the analyst’s control.

Choose a reason for each correction and save. Updating the same review replaces it. Analysing another ticket or changing a refinement starts a new review. The comparison uses the displayed suggestion at the time of review. To change the live priority and handoff, confirm the evidence in **Refine**. Recording feedback never changes the engine or retrains it.

Reviews retain only the education level, suggested and reviewed decisions and a reason category. Individual deletion and **Clear reviews** remove records from this tab. Clearing the ticket keeps the review list. Reloading discards it. Export before reloading if you want a copy. Protect downloaded files under your local policy.

## Historical ticket evaluation

Open **Evaluate historical tickets** above the priority matrix. Replay anonymised tickets locally or compare exported reviews. Download a sample and a report with exact agreement, missed P1 cases, per-level results, a confusion matrix and row numbers for mismatches.

For replay, supply a JSON array of 1–500 objects, up to 2 MB in total. Each row needs a **level** of secondary or tertiary, **ticket** text up to 5,000 characters and an **expected** decision of P1, P2, P3, P4 or Unassessed. An optional **date** in YYYY-MM-DD selects the academic window. Otherwise the current local day applies. The active institution settings apply only to matching rows. Replay uses this version’s rules without refinements. Saved review files compare recorded suggestions with reviewed decisions directly.

Record expected decisions independently before replay. Exact agreement divides matching rows by all rows, counting matching Unassessed decisions. Lower and higher priority counts compare only P1–P4. A missed P1 includes any other suggestion, even Unassessed. Matrix rows are expected decisions, columns are suggestions. Report percentages describe only the selected sample. Review selection bias and missed P1 cases before changing a policy.

Choose **Clear evaluation** to cancel or discard a run. Changing profiles or applying settings also clears results. The downloaded report omits ticket text. Store the source data separately under your institution’s privacy rules.

## Accessibility and keyboard navigation

Use Tab at the top of the page to jump to the ticket, institution settings or historical evaluation. The **More** menu now supports keyboard navigation, Escape and direct access to ticket editing and evaluation. Priority labels have stronger contrast.

Use Ctrl+Enter or Command+Enter in the ticket to analyse it. Focus moves to Result. Open **More** with Enter, move through the choices with Tab and activate one with Enter. Escape closes the list and returns focus to More.

Service rules are numbered, fields have explicit labels and invalid unit counts or required dates receive focus. The preview announces both priorities. Clearing an evaluation returns focus to its file picker. The layout supports forced colours and narrow screens. Automated keyboard and contrast checks cannot establish full accessibility conformance.

## Service attribution

First Pass now separates healthy service mentions from unrelated faults. “Edumate is working. One teacher cannot print.” and “PeopleSoft is online. One lecturer cannot print.” both produce P3 under their respective profiles.

For failure reports, First Pass checks the nearest named service within the relevant clause before applying shared service rules and minimum priorities. Repeated symptoms keep their positions. Direct continuations such as “It is still down” can refer back to the previous clause. Separate active failures retain the strongest applicable minimum.

Review the identified service before acting. Long email chains and ambiguous references can still need clarification. Separate unrelated incidents into distinct tickets when possible.

## Critical education incidents

First Pass recognises campus internet loss, unintended access to other students’ records, active account misuse and urgent unauthorised pickups. Both education profiles now flag peer access to private grades as P1 and a single campus losing internet access during exams without a workaround as P2.

The evidence must describe an actual event. For example, “All students can see each other’s grades in the student portal” indicates exposure. “If students can see each other’s grades, notify IT” describes a conditional situation. The assessor should confirm access and timing without pasting student records into the ticket.

For active disclosures or account misuse, follow the institution’s incident procedure immediately. For immediate danger to a child, contact the designated safeguarding lead and follow emergency procedures without waiting for the assessment. Review unrecognised wording manually.

## Challenge testing and false positives

First Pass now distinguishes service outages from falling metrics, training scenarios and checks about record visibility. Healthy comparisons in the same sentence have less influence on unrelated faults. A later explicit outage can still override an earlier healthy status.

A prewritten set of 40 synthetic tickets covered 20 school and 20 university reports. Both v0.29.0 and v0.30.0 matched all 40 expected decisions, including eight P1s. Further probing found 22 false positives across the two profiles. The new rules corrected all 22. These extra cases were selected because they failed and were used to develop the fixes.

These results describe synthetic regression coverage. They cannot estimate accuracy on an institution’s live tickets. Use **Evaluate historical tickets** with independently classified, de-identified examples before relying on the suggestions in your own setting.

## Reading the context

“The cat is sick everyone at school is sad” stays unassessed. If a support
system has failed and the school cannot operate, include those details.
That report warrants P1. If the only IT problem is that one person cannot
log in to Canvas, the suggested priority is P3.

Check who is actually blocked, whether the fault is happening now and whether
any sensitive records are visible to the wrong people. A message sent to
every school can still describe a single broken printer. One exposed medical
record can be urgent even when everyone can work.

### When a ticket mentions several incidents

“The printer is working again. Edumate is down” still warrants P1. Name the
service when reporting a recovery so the reviewer can tell which fault is
closed. If a parent can download another family's invoice, describe who has
access without pasting any personal details.

For a workaround, explain whether work can continue. “Teachers switched to
printed packs. Lessons are running normally” gives stronger evidence than
“printed packs are available”. Review the result if several faults remain
open. First Pass gives one suggestion for the whole ticket.

## Short, hurried reports

Paste the original message. For example, “i cant login to canvas pls help”
reports an individual login problem and suggests P3 in the school profile.
“Edumate isnt down. One teacher cant print” also suggests P3. The first
sentence rules out a student-system outage.

**More → Why this priority** shows the wording the engine matched. It can
differ from the input because the engine expands contractions and recognises
selected spellings. Check the original for negatives such as “no workaround”
or “not publicly visible”. If the meaning is unclear, ask who is blocked,
what they tried and whether another method works. A vague “help pls!!!”
needs clarification before assigning a priority.
