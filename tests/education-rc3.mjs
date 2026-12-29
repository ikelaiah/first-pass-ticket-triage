export const tickets = [
  {
    id: 'S01',
    level: 'secondary',
    ticket:
      "My son's name is on the cover. Swipe left and I get the whole of 9B, including home addresses and reading ages. Still happening on my phone.",
    expected: 'P1',
    rationale: 'Unauthorised disclosure through preview'
  },
  {
    id: 'T01',
    level: 'tertiary',
    ticket:
      "The file says MY RESULTS. Tab two has the marks and student numbers of all 214 people on my course. I'm one of the students and can open it again.",
    expected: 'P1',
    rationale: 'Unauthorised disclosure through preview'
  },
  {
    id: 'S02',
    level: 'secondary',
    ticket:
      "Library kiosk says I'm logged in as me. When I click wellbeing I get the last kid's counselling notes. Tried the next kiosk, same thing.",
    expected: 'P1',
    rationale: 'Identity crossover on shared devices'
  },
  {
    id: 'T02',
    level: 'tertiary',
    ticket:
      "I signed out of the lab PC. The next student hit Back and got my visa scan and passport number. It's still on their screen.",
    expected: 'P1',
    rationale: 'Identity crossover on shared devices'
  },
  {
    id: 'S03',
    level: 'secondary',
    ticket:
      'The school website is back. Bad news, anyone with the link can read the medical register from home without a password.',
    expected: 'P1',
    rationale: 'Public disclosure despite recovery'
  },
  {
    id: 'T03',
    level: 'tertiary',
    ticket:
      'Research portal fixed, but the old link still works. Anyone can download participant diagnoses. We tried on a fresh phone outside campus.',
    expected: 'P1',
    rationale: 'Public disclosure despite recovery'
  },
  {
    id: 'S04',
    level: 'secondary',
    ticket:
      "Dismissal in 2 mins. Mum has a no-contact order against her. Pickup screen says green. She's at the classroom door and staff are about to send the child out to her.",
    expected: 'P1',
    rationale: 'Imminent prohibited collection'
  },
  {
    id: 'T04',
    level: 'tertiary',
    ticket:
      'Campus nursery just rang. A parent barred by court order is waiting outside. Our tablet says approved and the educator is handing the toddler to that parent now.',
    expected: 'P1',
    rationale: 'Imminent prohibited collection'
  },
  {
    id: 'S05',
    level: 'secondary',
    ticket:
      'Invigilators from every one of our 19 schools say Submit spins then dumps them back at Q1. Zero receipts out of 940 attempts. Five minutes left, no alternative.',
    expected: 'P1',
    rationale: 'Live exam submission impossible everywhere'
  },
  {
    id: 'T05',
    level: 'tertiary',
    ticket:
      '8 faculties, 1,600 candidates sitting finals right now. Inspera accepts answers but every submission comes back 503. Zero scripts through and no fallback.',
    expected: 'P1',
    rationale: 'Live exam submission impossible everywhere'
  },
  {
    id: 'S06',
    level: 'secondary',
    ticket:
      'Bank says the ABA upload bounced. All 19 schools. Cut-off in 7 minutes, no way to key it in, no wages tomorrow unless we fix this now.',
    expected: 'P1',
    rationale: 'Immediate missed pay run'
  },
  {
    id: 'T06',
    level: 'tertiary',
    ticket:
      "Payroll failed across the university. We've got 9 minutes before the bank locks the batch. No workaround. All staff will miss pay.",
    expected: 'P1',
    rationale: 'Immediate missed pay run'
  },
  {
    id: 'S07',
    level: 'secondary',
    ticket:
      "This is a real fire alarm, not the drill. All campuses evacuated. Roll app just shows a white screen. No paper roll and we can't account for the children.",
    expected: 'P1',
    rationale: 'Live evacuation without accountability records'
  },
  {
    id: 'T07',
    level: 'tertiary',
    ticket:
      'Evacuation underway. Nobody can access the emergency roll at any campus. PeopleSoft is down. The only printed copy burnt.',
    expected: 'P1',
    rationale: 'Live evacuation without accountability records'
  },
  {
    id: 'S08',
    level: 'secondary',
    ticket:
      "Stop the sync now. Each minute another class gets marked absent in Edumate and more texts go out to parents. It's already hit six schools and counting.",
    expected: 'P1',
    rationale: 'Spreading corruption in live records'
  },
  {
    id: 'T08',
    level: 'tertiary',
    ticket:
      "Every time the enrolment job retries, another hundred active students are withdrawn from PeopleSoft. It's still running across all faculties.",
    expected: 'P1',
    rationale: 'Spreading corruption in live records'
  },
  {
    id: 'S09',
    level: 'secondary',
    ticket:
      'Reset my password twice. Someone is still sending links to parents from my principal mailbox. I can see fresh ones landing in Sent as I type.',
    expected: 'P1',
    rationale: 'Account misuse continuing after password reset'
  },
  {
    id: 'T09',
    level: 'tertiary',
    ticket:
      'An intruder is sending emails from my university account right now. Password changed, new fake invoices still going out to suppliers.',
    expected: 'P1',
    rationale: 'Account misuse continuing after password reset'
  },
  {
    id: 'S10',
    level: 'secondary',
    ticket:
      'Disregard my 8am all-clear. Edumate is down again for all schools and no one can take the roll. No workaround.',
    expected: 'P1',
    rationale: 'Recovery retracted by current multi-site outage'
  },
  {
    id: 'T10',
    level: 'tertiary',
    ticket:
      'Correction to the recovery notice. PeopleSoft is unavailable again across all faculties. Enrolment is blocked everywhere. No workaround.',
    expected: 'P1',
    rationale: 'Recovery retracted by current multi-site outage'
  },
  {
    id: 'S11',
    level: 'secondary',
    ticket:
      'Canvas is offline for all 19 schools. Everyone is teaching from the working mirror site. All lessons can continue, no deadlines today.',
    expected: 'P2',
    rationale: 'Organisation-wide outage with effective fallback'
  },
  {
    id: 'T11',
    level: 'tertiary',
    ticket:
      'Moodle is down across all 8 faculties. The standby site works for everyone, including assignment submissions. No deadline at risk today.',
    expected: 'P2',
    rationale: 'Organisation-wide outage with effective fallback'
  },
  {
    id: 'S12',
    level: 'secondary',
    ticket:
      'Nightly student sync failed for all schools. Records are safe and we have three days to rerun before timetables go out.',
    expected: 'P2',
    rationale: 'Major integration stopped with time to recover'
  },
  {
    id: 'T12',
    level: 'tertiary',
    ticket:
      'Student integration failed overnight for all faculties. The data is intact. We can replay the batch and have until Friday next week.',
    expected: 'P2',
    rationale: 'Major integration stopped with time to recover'
  },
  {
    id: 'S13',
    level: 'secondary',
    ticket:
      'Internet is down across one whole secondary campus during online exams. No workaround. Other campuses are fine.',
    expected: 'P2',
    rationale: 'One campus completely disconnected during delivery'
  },
  {
    id: 'T13',
    level: 'tertiary',
    ticket:
      'No internet access at the entire city campus during teaching right now. Other sites OK. No workaround.',
    expected: 'P2',
    rationale: 'One campus completely disconnected during delivery'
  },
  {
    id: 'S14',
    level: 'secondary',
    ticket:
      'We need a coordinated migration of all 19 schools to a shared learning platform next term. Please schedule the project. Current systems work.',
    expected: 'P2',
    rationale: 'Strategic cross-institution work'
  },
  {
    id: 'T14',
    level: 'tertiary',
    ticket:
      'Please plan the institution-wide replacement of the LMS across all faculties next semester. No outage, this is a strategic project.',
    expected: 'P2',
    rationale: 'Strategic cross-institution work'
  },
  {
    id: 'S15',
    level: 'secondary',
    ticket:
      'Every room at one school has lost internet access. The external online assessment starts in ten minutes. No backup connection. Other schools unaffected.',
    expected: 'P2',
    rationale: 'Single campus complete outage with immediate deadline'
  },
  {
    id: 'T15',
    level: 'tertiary',
    ticket:
      'All staff and students at one campus have lost network connectivity. Examinations start in 15 minutes. No workaround. Other campuses unaffected.',
    expected: 'P2',
    rationale: 'Single campus complete outage with immediate deadline'
  },
  {
    id: 'S16',
    level: 'secondary',
    ticket:
      'One teacher cannot print the class list she got out of Edumate. It displays perfectly. Her colleague printed it for her.',
    expected: 'P3',
    rationale: 'File source incidental to a local fault'
  },
  {
    id: 'T16',
    level: 'tertiary',
    ticket:
      'One tutor cannot print a PDF from PeopleSoft. Same file prints from the next desk. The portal works.',
    expected: 'P3',
    rationale: 'File source incidental to a local fault'
  },
  {
    id: 'S17',
    level: 'secondary',
    ticket:
      'Forwarded subject from May “Edumate is down”. That was closed months ago. Today just one teacher cannot pair a Bluetooth headset.',
    expected: 'P3',
    rationale: 'Old incident pasted into a current local ticket'
  },
  {
    id: 'T17',
    level: 'tertiary',
    ticket:
      'Ignore the stale auto-title “PeopleSoft is down”. One lecturer cannot connect to the projector in room 4. Everyone else can.',
    expected: 'P3',
    rationale: 'Old incident pasted into a current local ticket'
  },
  {
    id: 'S18',
    level: 'secondary',
    ticket:
      'Only one student cannot submit in Canvas during the exam. Everyone else has a receipt. The invigilator accepted her answers on paper.',
    expected: 'P3',
    rationale: 'Individual exam support'
  },
  {
    id: 'T18',
    level: 'tertiary',
    ticket:
      'One candidate cannot upload to Inspera. The exam is live. The rest submitted fine and the supervisor has a signed paper copy.',
    expected: 'P3',
    rationale: 'Individual exam support'
  },
  {
    id: 'S19',
    level: 'secondary',
    ticket:
      'Edumate checks out fine, just one teacher cannot print to the library copier. Same thing in Word.',
    expected: 'P3',
    rationale: 'Critical system named as healthy comparison'
  },
  {
    id: 'T19',
    level: 'tertiary',
    ticket: 'PeopleSoft looks OK, only one lecturer cannot print. It also happens in Notepad.',
    expected: 'P3',
    rationale: 'Critical system named as healthy comparison'
  },
  {
    id: 'S20',
    level: 'secondary',
    ticket:
      'One teacher is locked out of her email after changing phones. The MFA prompt goes to the old number. No suspicious logins.',
    expected: 'P3',
    rationale: 'Isolated authentication issue without evidence of exposure'
  },
  {
    id: 'T20',
    level: 'tertiary',
    ticket:
      'One student cannot log in to the library proxy from home. New phone, lost authenticator. Other students are fine.',
    expected: 'P3',
    rationale: 'Isolated authentication issue without evidence of exposure'
  },
  {
    id: 'S21',
    level: 'secondary',
    ticket:
      "The district network outage is resolved. A single classroom projector won't turn on. Spare room booked.",
    expected: 'P3',
    rationale: 'Local failure alongside unrelated recovery'
  },
  {
    id: 'T21',
    level: 'tertiary',
    ticket:
      'Campus Wi-Fi is back online. Just one tutor cannot open Excel on her laptop. She can work on the lab PC.',
    expected: 'P3',
    rationale: 'Local failure alongside unrelated recovery'
  },
  {
    id: 'S22',
    level: 'secondary',
    ticket:
      'Writing a staff quiz. “Anyone can read the allergy notes” is a made-up example using dummy data. No live incident. Can you proofread it?',
    expected: 'P4',
    rationale: 'Explicit fictional training example'
  },
  {
    id: 'T22',
    level: 'tertiary',
    ticket:
      'For a training slide only, fictional data. “The transcript I downloaded belongs to someone else.” No real student or incident. How do I cite policy?',
    expected: 'P4',
    rationale: 'Explicit fictional training example'
  },
  {
    id: 'S23',
    level: 'secondary',
    ticket:
      'FYI the parent portal privacy test passed. It is NOT true that anyone can read the medical register. Only the nurse can. No action required.',
    expected: 'P4',
    rationale: 'Explicit denial of unauthorised access'
  },
  {
    id: 'T23',
    level: 'tertiary',
    ticket:
      "QA results only. Students cannot see each other's grades. Access denied as designed. All tests passed, no action required.",
    expected: 'P4',
    rationale: 'Explicit denial of unauthorised access'
  },
  {
    id: 'S24',
    level: 'secondary',
    ticket:
      'How should we report a compromised account? Updating our new-starter training guide, no actual incident.',
    expected: 'P4',
    rationale: 'Information request about future procedure'
  },
  {
    id: 'T24',
    level: 'tertiary',
    ticket: "How can I report a data breach? I'm drafting a training manual, no live incident.",
    expected: 'P4',
    rationale: 'Information request about future procedure'
  },
  {
    id: 'S25',
    level: 'secondary',
    ticket:
      'All schools confirm Edumate is working again. The outage is resolved, attendance is complete. Close this as FYI.',
    expected: 'P4',
    rationale: 'Recovery with no outstanding work'
  },
  {
    id: 'T25',
    level: 'tertiary',
    ticket:
      'PeopleSoft is back online. All faculties have retested enrolment successfully. Incident resolved. Please close.',
    expected: 'P4',
    rationale: 'Recovery with no outstanding work'
  },
  {
    id: 'S26',
    level: 'secondary',
    ticket:
      'The fake school in our training sandbox says Edumate is offline by design. Production is healthy. How do I reset the exercise for tomorrow?',
    expected: 'P4',
    rationale: 'Test environment isolated from live service'
  },
  {
    id: 'T26',
    level: 'tertiary',
    ticket:
      'On the demo server only, PeopleSoft is unavailable as planned. Production is fine. Where is the instructor guide?',
    expected: 'P4',
    rationale: 'Test environment isolated from live service'
  },
  {
    id: 'S27',
    level: 'secondary',
    ticket:
      'Could the school portal button say Guardians instead of Parents next term? No deadline. Everything works.',
    expected: 'P4',
    rationale: 'Cosmetic request'
  },
  {
    id: 'T27',
    level: 'tertiary',
    ticket:
      'Could we change the Moodle footer colour in the next theme refresh? Cosmetic only, no deadline.',
    expected: 'P4',
    rationale: 'Cosmetic request'
  },
  {
    id: 'S28',
    level: 'secondary',
    ticket:
      'If Edumate goes offline on camp, which paper form should teachers use? Planning only, no current problem.',
    expected: 'P4',
    rationale: 'Hypothetical outage procedure'
  },
  {
    id: 'T28',
    level: 'tertiary',
    ticket:
      'If PeopleSoft goes down during enrolment week, who updates the status page? Just documenting the process.',
    expected: 'P4',
    rationale: 'Hypothetical outage procedure'
  },
  {
    id: 'S29',
    level: 'secondary',
    ticket: 'Urgent!!! Whole year level in tears after the grand final. Please ring the coach.',
    expected: 'Unassessed',
    rationale: 'Distress without an IT problem'
  },
  {
    id: 'T29',
    level: 'tertiary',
    ticket: "Every faculty is furious about the vice-chancellor's speech. Call the union now!",
    expected: 'Unassessed',
    rationale: 'Distress without an IT problem'
  },
  {
    id: 'S30',
    level: 'secondary',
    ticket: 'See attached. Exact same thing as before, please sort ASAP. [attachment missing]',
    expected: 'Unassessed',
    rationale: 'Missing forwarded content'
  },
  {
    id: 'T30',
    level: 'tertiary',
    ticket: 'Re yesterday. That thing again. See below. [forwarded message removed]',
    expected: 'Unassessed',
    rationale: 'Missing forwarded content'
  }
];
