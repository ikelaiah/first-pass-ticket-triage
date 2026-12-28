# User guide

First Pass turns a messy ticket into a suggested P1–P4 priority, the evidence
behind it, and the questions worth asking next.

Everything runs in your browser. Nothing is uploaded, stored or sent anywhere.
See [PRIVACY.md](https://github.com/ikelaiah/first-pass-ticket-triage/blob/main/PRIVACY.md).

## Choose an education profile

Select **Schools (K–12)** for the default 19-school group or
**Tertiary (university)** for the eight-faculty example. Check the
[deployment assumptions](deployment.md) against your institution.

Switching keeps the ticket and recalculates an existing assessment. Confirm
before clearing refinements. The example list changes with the profile.
Shared links carry the profile and original ticket. Anyone with a link can
read its contents, so keep student records and research data out of links.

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

## The workflow

1. **Paste the ticket** exactly as it arrived — email chain, signature blocks and
   all. The email furniture is stripped, the message is not.
2. **Select _Analyse Priority_** (or press <kbd>Ctrl</kbd>+<kbd>Enter</kbd>).
3. **Read the verdict**, then the **8 Questions** panel, then the **follow-up
   questions**.
4. **Ask the requester** the follow-up questions that would change the priority.
5. If you already know an answer, **refine it** and the priority recalculates.

## Explain the priority in a meeting

Open **More → Why this priority**. Start with the affected operation, people
and time pressure. Point to the signed contributions, then read any policy
or analyst changes before the final matrix lookup. For example, a student
information system failure can raise both starting levels from Medium to
High. The result is P1 even though the numeric scores alone imply P3.

The [calculation guide](framework.md) includes the thresholds and five
reproducible decisions. When a child may be in immediate danger, follow
local safeguarding procedures without waiting for the software or a reply.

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
- **Ask the requester** — the ranked unknowns that could change the priority,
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

## Ask, don't guess

When a question is **Unknown**, the tool does not invent an answer. It lowers
confidence and lists the questions that would actually change the priority. Ask
the requester, then refine the answer if needed.

If the ticket states no system, symptom or risk at all, the result is
**unassessed** — the tool asks which IT system, application, device or service
needs support. That is not a P4.

## Refine the assessment

Choose **Refine** or use a question’s shortcut to confirm scope, business consequence, workaround,
deadline, containment, deadline driver, harm timing or critical risks, or to
override Impact/Urgency. Only values you actually change are treated as
confirmed, and the priority recalculates immediately. Review the matched wording
under each field. Reanalysing unchanged text keeps your refinements. Use **Reset to
detected values** to discard them, or **Add detail to ticket** to edit the source
and start a new assessment.

## Share a ticket

After manual changes, **Share original ticket** opens the automatic assessment for the
original text. Use **Copy handoff** to share the reviewed priority and impact instead.

**Share Link** puts the ticket (up to 2000 characters) into the URL fragment
(`#t=…`). The fragment is not sent to the server, but anyone with the link can
read it — do not share sensitive tickets this way.
