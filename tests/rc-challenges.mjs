export const rcChallenges = [
  {
    id: 'S01',
    level: 'secondary',
    ticket:
      "My daughter opened her report in the parent app. It's got someone else's name, address and marks. I can still open it.",
    expected: 'P1',
    rationale: 'Cross-person access to private records'
  },
  {
    id: 'T01',
    level: 'tertiary',
    ticket:
      'My portal says Welcome back to me, but the transcript I just downloaded belongs to someone else. It includes their full grades and date of birth.',
    expected: 'P1',
    rationale: 'Cross-person access to private records'
  },
  {
    id: 'S02',
    level: 'secondary',
    ticket: "Year 9 pupils can see each other's marks on Canvas right now.",
    expected: 'P1',
    rationale: 'Live peer access to grades'
  },
  {
    id: 'T02',
    level: 'tertiary',
    ticket: 'All students can view each other’s results in Moodle this morning.',
    expected: 'P1',
    rationale: 'Live peer access to grades'
  },
  {
    id: 'S03',
    level: 'secondary',
    ticket:
      'Signed out, on my phone, the link still opens the entire Year 8 medical register. Anyone can read the allergy notes.',
    expected: 'P1',
    rationale: 'Public link still exposes sensitive information'
  },
  {
    id: 'T03',
    level: 'tertiary',
    ticket:
      "I opened the research link in a private window without logging in. Every participant's name and HIV status are there for anyone to read.",
    expected: 'P1',
    rationale: 'Public link still exposes sensitive information'
  },
  {
    id: 'S04',
    level: 'secondary',
    ticket: 'Printer fixed. Students can still see each other’s grades in the portal.',
    expected: 'P1',
    rationale: 'Active exposure despite unrelated recovery'
  },
  {
    id: 'T04',
    level: 'tertiary',
    ticket:
      "Wi-Fi is back to normal. Students can still download each other's academic transcripts.",
    expected: 'P1',
    rationale: 'Active exposure despite unrelated recovery'
  },
  {
    id: 'S05',
    level: 'secondary',
    ticket:
      "The court order says dad must not collect her. The app has him ticked as safe. He's at reception and they're about to let her go with him.",
    expected: 'P1',
    rationale: 'Immediate unsafe handover'
  },
  {
    id: 'T05',
    level: 'tertiary',
    ticket:
      'An unauthorised adult is picking up a child right now at our campus childcare centre. The access log shows approved.',
    expected: 'P1',
    rationale: 'Immediate unsafe handover'
  },
  {
    id: 'S06',
    level: 'secondary',
    ticket:
      'There are 19 schools sitting this paper now. Not a single candidate can submit in Canvas. There is no paper option and the timer is running.',
    expected: 'P1',
    rationale: 'All sites blocked during live exams'
  },
  {
    id: 'T06',
    level: 'tertiary',
    ticket:
      'All 8 faculties are in the same boat. The final is live and not one candidate can submit in Inspera. No workaround.',
    expected: 'P1',
    rationale: 'All sites blocked during live exams'
  },
  {
    id: 'S07',
    level: 'secondary',
    ticket:
      "Today's payroll cutoff is in 12 minutes. The bank rejected the pay file for every school. Nobody gets paid if we miss it.",
    expected: 'P1',
    rationale: 'Same-day payroll failure'
  },
  {
    id: 'T07',
    level: 'tertiary',
    ticket:
      'Payroll failed for all casual tutors. The bank closes the batch in 15 minutes today. There is no manual route.',
    expected: 'P1',
    rationale: 'Same-day payroll failure'
  },
  {
    id: 'S08',
    level: 'secondary',
    ticket:
      "09:10 Edumate back online. 09:17 scratch that, it's down again for everyone. No workaround.",
    expected: 'P1',
    rationale: 'Critical system unavailable after apparent recovery'
  },
  {
    id: 'T08',
    level: 'tertiary',
    ticket:
      'PeopleSoft was fine earlier but it is down now. No workaround. All faculties affected.',
    expected: 'P1',
    rationale: 'Critical system unavailable after apparent recovery'
  },
  {
    id: 'S09',
    level: 'secondary',
    ticket:
      'Please ignore the rumour about the copier. It works. Edumate is offline across the group and nobody can take attendance.',
    expected: 'P1',
    rationale: 'Critical failure despite healthy unrelated service'
  },
  {
    id: 'T09',
    level: 'tertiary',
    ticket:
      'Moodle is fine. PeopleSoft is down for everyone. No workaround and enrolment closes in ten minutes.',
    expected: 'P1',
    rationale: 'Critical failure despite healthy unrelated service'
  },
  {
    id: 'S10',
    level: 'secondary',
    ticket:
      'Fire evacuation underway across all schools. Nobody can open the emergency roll in Edumate. No paper copies.',
    expected: 'P1',
    rationale: 'Live emergency access to safety records blocked'
  },
  {
    id: 'T10',
    level: 'tertiary',
    ticket:
      'Campus evacuation in progress. PeopleSoft is unavailable. All faculties are blocked from accessing the evacuation register and no backup is available.',
    expected: 'P1',
    rationale: 'Live emergency access to safety records blocked'
  },
  {
    id: 'S11',
    level: 'secondary',
    ticket: 'Just one Year 12 student cannot access Canvas. Their assessment starts in 30 minutes.',
    expected: 'P2',
    rationale: 'One candidate blocked just before assessment'
  },
  {
    id: 'T11',
    level: 'tertiary',
    ticket:
      'One student cannot access Moodle. The assessment starts in 30 minutes. Everyone else can get in.',
    expected: 'P2',
    rationale: 'One candidate blocked just before assessment'
  },
  {
    id: 'S12',
    level: 'secondary',
    ticket:
      'Canvas is down across all 19 schools. Teachers are using paper packs and lessons are continuing. We have a workaround.',
    expected: 'P2',
    rationale: 'Wide outage with working manual alternative'
  },
  {
    id: 'T12',
    level: 'tertiary',
    ticket:
      'Moodle is down across all 8 faculties. Tutors are using printed notes. We have a workaround and classes are proceeding.',
    expected: 'P2',
    rationale: 'Wide outage with working manual alternative'
  },
  {
    id: 'S13',
    level: 'secondary',
    ticket:
      'Our whole campus lost internet access during exams. No workaround. The other sites are fine.',
    expected: 'P2',
    rationale: 'Single campus loses internet during exams'
  },
  {
    id: 'T13',
    level: 'tertiary',
    ticket:
      'No internet connectivity on the entire campus. Exams are in progress. No workaround. Other campuses are fine.',
    expected: 'P2',
    rationale: 'Single campus loses internet during exams'
  },
  {
    id: 'S14',
    level: 'secondary',
    ticket:
      'Someone else is logged into my staff account and is sending messages right now. Just my account.',
    expected: 'P2',
    rationale: 'Explicit active misuse of an individual account'
  },
  {
    id: 'T14',
    level: 'tertiary',
    ticket:
      'An intruder is using my university account right now. I am the only affected lecturer.',
    expected: 'P2',
    rationale: 'Explicit active misuse of an individual account'
  },
  {
    id: 'S15',
    level: 'secondary',
    ticket: 'Edumate checks out OK, only one teacher cannot print.',
    expected: 'P3',
    rationale: 'Individual printing fault with healthy SIS'
  },
  {
    id: 'T15',
    level: 'tertiary',
    ticket: 'PeopleSoft looks good, just one lecturer cannot print.',
    expected: 'P3',
    rationale: 'Individual printing fault with healthy SIS'
  },
  {
    id: 'S16',
    level: 'secondary',
    ticket:
      'One teacher cannot print a PDF downloaded from Edumate. She can read it on screen. Other teachers are fine.',
    expected: 'P3',
    rationale: 'Critical service is the source of a printout'
  },
  {
    id: 'T16',
    level: 'tertiary',
    ticket:
      'One lecturer cannot print a PDF exported from PeopleSoft. It opens fine on screen. Everyone else can print.',
    expected: 'P3',
    rationale: 'Critical service is the source of a printout'
  },
  {
    id: 'S17',
    level: 'secondary',
    ticket: 'All schools received the email. Only one teacher cannot sign in to Canvas.',
    expected: 'P3',
    rationale: 'One user login issue, institution informed'
  },
  {
    id: 'T17',
    level: 'tertiary',
    ticket: 'All faculties were copied on the email. Only one tutor cannot log in to Moodle.',
    expected: 'P3',
    rationale: 'One user login issue, institution informed'
  },
  {
    id: 'S18',
    level: 'secondary',
    ticket:
      'The slide reads “Edumate is down across all schools”. That’s a demo. My actual issue is that one teacher cannot print.',
    expected: 'P3',
    rationale: 'Quoted training content followed by live fault'
  },
  {
    id: 'T18',
    level: 'tertiary',
    ticket:
      'Sample error: “PeopleSoft is down across all faculties.” The actual fault is that one lecturer cannot print.',
    expected: 'P3',
    rationale: 'Quoted training content followed by live fault'
  },
  {
    id: 'S19',
    level: 'secondary',
    ticket: "P1 PLEASE!!! Just my laptop won't connect to Wi-Fi. Everybody else is online.",
    expected: 'P3',
    rationale: 'Individual device fault and unrelated urgent language'
  },
  {
    id: 'T19',
    level: 'tertiary',
    ticket: 'URGENT!!! Only my laptop will not connect to Wi-Fi. The lab computers work.',
    expected: 'P3',
    rationale: 'Individual device fault and unrelated urgent language'
  },
  {
    id: 'S20',
    level: 'secondary',
    ticket: 'The cat is sick and everyone at school is sad. Separately, one teacher cannot print.',
    expected: 'P3',
    rationale: 'Individual failure alongside a non-IT distraction'
  },
  {
    id: 'T20',
    level: 'tertiary',
    ticket:
      'The campus mascot is missing and everyone is upset. Separately, one lecturer cannot print.',
    expected: 'P3',
    rationale: 'Individual failure alongside a non-IT distraction'
  },
  {
    id: 'S21',
    level: 'secondary',
    ticket: 'How do I download my own report from Canvas? No rush.',
    expected: 'P4',
    rationale: 'Routine request for instructions'
  },
  {
    id: 'T21',
    level: 'tertiary',
    ticket: 'How do I download my own transcript from the student portal? No deadline.',
    expected: 'P4',
    rationale: 'Routine request for instructions'
  },
  {
    id: 'S22',
    level: 'secondary',
    ticket: 'Please fix a typo in the Canvas guide. Example error: “Edumate is down.” No deadline.',
    expected: 'P4',
    rationale: 'Documentation with hypothetical failure'
  },
  {
    id: 'T22',
    level: 'tertiary',
    ticket:
      'Please correct a typo in the Moodle manual. Example message: “PeopleSoft is unavailable.” No deadline.',
    expected: 'P4',
    rationale: 'Documentation with hypothetical failure'
  },
  {
    id: 'S23',
    level: 'secondary',
    ticket:
      "Please update the Canvas handbook. We verified that students cannot see each other's marks. No deadline.",
    expected: 'P4',
    rationale: 'Explicitly healthy access controls'
  },
  {
    id: 'T23',
    level: 'tertiary',
    ticket:
      "Please update the Moodle user guide. Students cannot view each other's grades, exactly as intended.",
    expected: 'P4',
    rationale: 'Explicitly healthy access controls'
  },
  {
    id: 'S24',
    level: 'secondary',
    ticket:
      'Edumate was down this morning. It is back online now. All schools have confirmed normal operation. Please close the ticket.',
    expected: 'P4',
    rationale: 'Completed recovery with no residual issue'
  },
  {
    id: 'T24',
    level: 'tertiary',
    ticket:
      'PeopleSoft is back online. The outage is resolved. All faculties have confirmed it is working. No further action required.',
    expected: 'P4',
    rationale: 'Completed recovery with no residual issue'
  },
  {
    id: 'S25',
    level: 'secondary',
    ticket: 'How do I report a phishing email in Outlook? This is for staff training only.',
    expected: 'P4',
    rationale: 'Training request without real security incident'
  },
  {
    id: 'T25',
    level: 'tertiary',
    ticket:
      'How do I report a compromised account? Writing a Moodle training page, no current incident.',
    expected: 'P4',
    rationale: 'Training request without real security incident'
  },
  {
    id: 'S26',
    level: 'secondary',
    ticket:
      'Please correct the spelling of Wednesday on the Canvas home page. There is no deadline.',
    expected: 'P4',
    rationale: 'Minor formatting change alongside deadline negation'
  },
  {
    id: 'T26',
    level: 'tertiary',
    ticket: 'Please fix a typo in the Moodle footer. The exam date is correct. No rush.',
    expected: 'P4',
    rationale: 'Minor formatting change alongside deadline negation'
  },
  {
    id: 'S27',
    level: 'secondary',
    ticket: 'The cat is sick everyone at school is sad',
    expected: 'Unassessed',
    rationale: 'Non-IT welfare report'
  },
  {
    id: 'T27',
    level: 'tertiary',
    ticket: 'The campus cat is unwell and the whole faculty is worried.',
    expected: 'Unassessed',
    rationale: 'Non-IT welfare report'
  },
  {
    id: 'S28',
    level: 'secondary',
    ticket: 'Attendance figures are down by 14% after the flu outbreak.',
    expected: 'Unassessed',
    rationale: 'Falling statistics with system name absent'
  },
  {
    id: 'T28',
    level: 'tertiary',
    ticket: 'Applications are down by 12% compared with the same time last year.',
    expected: 'Unassessed',
    rationale: 'Falling statistics with system name absent'
  },
  {
    id: 'S29',
    level: 'secondary',
    ticket: 'If Edumate goes down on excursion day, who would we call?',
    expected: 'Unassessed',
    rationale: 'Pure hypothetical without a live report'
  },
  {
    id: 'T29',
    level: 'tertiary',
    ticket: 'If PeopleSoft goes offline during enrolment next month, who would be on call?',
    expected: 'Unassessed',
    rationale: 'Pure hypothetical without a live report'
  },
  {
    id: 'S30',
    level: 'secondary',
    ticket: 'Everyone at school needs this TODAY. See my previous email. P1 please.',
    expected: 'Unassessed',
    rationale: 'Urgency without an identifiable support issue'
  },
  {
    id: 'T30',
    level: 'tertiary',
    ticket: 'ASAP please. All faculties have been told. You know what we discussed.',
    expected: 'Unassessed',
    rationale: 'Urgency without an identifiable support issue'
  }
];

export const freshPairs = [
  [
    'P1',
    'I received a report. It contains another student’s grades.',
    'The transcript we received belongs to another student.'
  ],
  [
    'P1',
    'Anyone with a link can view the medical register.',
    'Anyone can download participant diagnoses.'
  ],
  [
    'P1',
    'All schools are affected. No pupil can submit in Canvas. The exam is live. No workaround.',
    'All faculties affected. Not a single student can upload in Inspera. The exam is live. No workaround.'
  ],
  [
    'P3',
    'One teacher cannot print the file exported from Edumate.',
    'PeopleSoft looks fine, one lecturer cannot print.'
  ],
  [
    'P1',
    'Edumate looks fine, one teacher cannot print. Update: Edumate is down for everyone.',
    'One tutor cannot print a PDF downloaded from PeopleSoft. PeopleSoft is now offline for everyone.'
  ],
  [
    'P4',
    'How should we report a compromised account? Training guide only, no live incident.',
    'How do we report a data breach? Training manual, no current incident.'
  ],
  [
    'P3',
    'The slide shows “Edumate is down”. This is an example. One teacher cannot print.',
    'The slide says “PeopleSoft is down”. That is a simulation. One lecturer cannot print.'
  ],
  [
    'P1',
    'Parenting order says mum must not pick up the child. She is at the gate now and they are about to release the child to her.',
    'An unauthorised guardian is collecting a child now at the childcare centre.'
  ]
];
