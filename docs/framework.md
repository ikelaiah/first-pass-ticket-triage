# How First Pass calculates P1–P4

## The short answer for a service desk review

First Pass asks **how serious the consequences are** (Impact) and **what
happens if we wait** (Urgency). It adds evidence points separately for
each question. Rules for verified risks and service dependencies can change
the resulting levels. The matrix below turns those two final levels into a
priority. The same wording, profile and analyst inputs give the same result.

For example, a teacher unable to print is normally P3. One person able to
download another student's counselling notes warrants P1. The difference
is the ongoing disclosure, even though both reports involve one requester.

| Final urgency | Low impact | Medium impact | High impact |
| ------------- | ---------- | ------------- | ----------- |
| High          | P3         | P2            | P1          |
| Medium        | P3         | P3            | P2          |
| Low           | P4         | P3            | P2          |

P1 requires High on both axes. P4 requires Low on both. An unassessed
ticket has no suggested priority. Ask for the missing support context.

## How wording changes a decision

- **P1** — “The transcript I downloaded belongs to someone else.” Access
  to another person's record establishes an active privacy incident. Escalate
  promptly and keep the exposed details out of the ticket.
- **P1** — “All faculties affected. Not a single student can upload in
  Inspera. The exam is live. No workaround.” The failure affects all faculties
  and the deadline is immediate. Begin investigating while confirming details.
- **P3** — “One teacher cannot print a PDF downloaded from Edumate.”
  The PDF's origin alone cannot trigger the student information system
  failure rule. A separate live outage can still trigger that rule.
- **P4** — “How do we report a data breach? Training manual, no current
  incident.” The question asks for guidance. An explicitly labelled example
  is excluded from the incident evidence.

An imminent handover that conflicts with a court order needs immediate
safeguarding escalation. Follow local procedures even when wording is
ambiguous or the software misses the risk. Confidence measures evidence
completeness. Next actions and confidence do not change the matrix.

## Reproduce a decision

1. Select the same education profile and use the original ticket. A shared
   link retains the profile and text. It omits analyst refinements.
2. Open **More → Why this priority**. Check the quoted evidence, then add
   the signed contributions in each column. The first total shows the result
   before policy and direct level overrides.
3. Read the listed adjustments in order. Compare the final levels with the
   matrix. If an assumption is wrong, use **Refine** and record the reason
   for the change in the service desk ticket.

The engine matches phrases, numbers and context locally in the browser.
It checks who is affected, what is blocked, what is at risk and whether
the problem is contained. It also checks deadlines, their business driver,
workarounds and harm timing. These eight questions organise the evidence.
One question can supply several contributions or none.

## The calculation

For each axis, start at zero, add signed weights, then limit the total to
the allowed range. A negative amount offsets positive points on that axis.
The scores are separate. There is no combined score or percentage cutoff.

| Axis    | Allowed range | Low        | Medium             | High         |
| ------- | ------------- | ---------- | ------------------ | ------------ |
| Impact  | 0 to 6        | below 1.75 | 1.75 to below 3.50 | 3.50 or more |
| Urgency | −4 to 6       | below 0.75 | 0.75 to below 2.50 | 2.50 or more |

These are common contributions. A row applies only when the engine accepts
the supporting evidence. Scope uses one selected group and technical
severity uses the primary symptom. Repeating the same word does not give a
new vote for every occurrence.

| Evidence                                     | Impact |                   Urgency |
| -------------------------------------------- | -----: | ------------------------: |
| Individual                                   |      0 |                         0 |
| Unknown scope or a few users                 |     +1 |                         0 |
| Team                                         |     +2 |                         0 |
| Cohort or one school or faculty              |  +2.25 |                         0 |
| Multiple schools or faculties                |   +3.5 |                         0 |
| All schools or faculties                     |     +4 |                         0 |
| Organisation-wide                            |  +4.25 |                         0 |
| Outage or failed action                      |  +0.75 |                        +1 |
| Cosmetic symptom                             |   −0.5 |                         0 |
| Confirmed failure of a critical service      |  +0.25 |                         0 |
| Failure affecting multiple units             |      0 |                        +1 |
| Full / partial / absent / unknown workaround |      0 | −1.25 / −0.25 / +1.75 / 0 |
| Now / today / tomorrow                       |      0 |         +3.5 / +3 / +1.75 |
| Two to five days / one to two weeks or later |      0 |             +1.25 / +0.25 |
| Explicitly no deadline / unknown deadline    |      0 |                    −1 / 0 |
| Active information exposure                  |   +1.5 |           0 before policy |

Additional evidence can change these totals. A blocked business process can
add points, with a guard against counting the same action twice. A live exam
blocked for a cohort adds 1 Impact point. A confirmed sole-instance failure
can add 1.5 Urgency points when it is not confined to an individual and no
alternative is holding. A preference can discount a deadline. An unsupported
claim of immediacy earns only 0.5 deadline points. Requester seniority adds zero.

## Why an adjustment can change a verdict

- **Status and scope.** An explicit recovery for the same incident can
  return Low/Low. A printer recovery cannot establish that a disclosure
  stopped. Copied recipients and unaffected users do not establish reach.
- **Service commitments.** A confirmed student-system or payroll-platform
  failure can set both levels to High. A configured payment gateway failure
  sets minimum levels of High Impact and Medium Urgency. A working
  alternative can prevent those rules. A single failed login alone does
  not prove an institutional outage.
- **Active harm.** An active privacy exposure or immediate safeguarding
  breach sets both levels to High. Having a backup does not revoke access.
  Unrecoverable data loss sets High Impact. The time consequence still matters.
- **Time commitments.** A committed future statutory or operational deadline
  or a costly manual workaround can set a Medium Urgency minimum.
- **Analyst input.** Refining evidence recalculates scores. Direct Impact
  and Urgency selections take precedence over the automatic levels, including
  safety adjustments. The matrix still assigns the priority.

## Five calculations checked by the test suite

The examples use **Schools (K–12)** with no refinements.

| Ticket                                                      | Impact calculation                                                               | Urgency calculation                                         | Final decision                                                     |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------ |
| Edumate is offline.                                         | 1 unknown scope + 0.75 outage + 0.25 critical system = 2, Medium                 | 1 outage = 1, Medium                                        | The configured student system failure raises both to High → **P1** |
| I can download another student’s counselling notes.         | 1 unknown scope + 1.5 exposure = 2.5, Medium                                     | No weighted time signal = 0, Low                            | Active exposure raises both to High → **P1**                       |
| Canvas is down across all 19 schools. We have a workaround. | 4 scope + 0.75 outage + 0.25 critical system = 5, High                           | 1 outage + 1 broad failure − 1.25 workaround = 0.75, Medium | High Impact and Medium Urgency → **P2**                            |
| One teacher cannot print.                                   | 0 individual + 0.75 failed action = 0.75, Low                                    | 1 failed action = 1, Medium                                 | Low Impact and Medium Urgency → **P3**                             |
| Please correct a typo in the Canvas help page. No deadline. | 1 unknown scope − 0.5 cosmetic − 1 limited consequence = −0.5, limited to 0, Low | −1 no deadline − 1.75 can wait = −2.75, Low                 | Low Impact and Low Urgency → **P4**                                |

## Worked example for a school network fault

> Every room at one school has lost internet access. The external online
> assessment starts in ten minutes. No backup connection. Other schools unaffected.

- Impact is 2.25 for one school plus 0.75 for the outage, totalling **3.00 (Medium)**.
- Urgency is 3.50 for the immediate deadline, 1.75 for no workaround and 1.00
  for the outage. The raw 6.25 is capped at **6.00 (High)**.
- The matrix gives **P2**. Investigate immediately. The missing backup is
  a network connection, so the permanent data loss rule does not apply.

For a university enrolment job that withdraws additional students on every
retry across all faculties, active uncontained damage raises both axes to
High. The result is **P1**. Contact the system owner to contain further changes.

## What the result means

The weights are judgement-based rules. They have not been statistically
calibrated on either institution's incident history. Confidence describes
evidence quality. Neither confidence nor the suggested next action changes
the priority. A P number does not set a response time. Apply local service
agreements, privacy procedures and safeguarding duties immediately when relevant.

See the [full framework](https://github.com/ikelaiah/first-pass-ticket-triage/blob/main/PRIORITY-FRAMEWORK.md)
and the implementation of [Impact](https://github.com/ikelaiah/first-pass-ticket-triage/blob/main/js/engine/impact.js),
[Urgency](https://github.com/ikelaiah/first-pass-ticket-triage/blob/main/js/engine/urgency.js),
[policy adjustments](https://github.com/ikelaiah/first-pass-ticket-triage/blob/main/js/engine/policy.js)
and the [matrix](https://github.com/ikelaiah/first-pass-ticket-triage/blob/main/js/engine/priority-matrix.js).
