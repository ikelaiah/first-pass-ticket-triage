// Locked expectations from the v0.20.0 stress test. The paired tickets
// deliberately vary the deployment while keeping the consequences constant.
export const stressCases = [];
const ids = { S: 0, T: 0 };
function group(level, priority, why, lines) {
  for (const ticket of lines)
    stressCases.push({
      id: level + String(++ids[level]).padStart(2, '0'),
      priority: priority === 'Unassessed' ? null : priority,
      why,
      ticket
    });
}
for (const level of ['S', 'T']) {
  const school = level === 'S';
  const lms = school ? 'Canvas' : 'Moodle',
    sis = school ? 'Edumate' : 'PeopleSoft',
    units = school ? '19 schools' : '8 faculties';
  const learner = school ? 'Year 12' : 'final-year',
    staff = school ? 'teacher' : 'lecturer';
  const exam = school ? 'Year 12 maths exam' : 'final nursing exam';
  const record = school ? 'counselling notes' : 'academic transcript';
  const contact = school ? 'parent' : 'student';
  const doc = school ? 'school' : 'university';
  group(level, 'P1', 'Active disclosure to an unintended reader.', [
    'Signed in as a ' +
      contact +
      ' on the ' +
      doc +
      ' portal. The download has someone else’s name on it. I can read their ' +
      record +
      ' right now.',
    'I can download another student’s ' + record + '.',
    'I can download another student’s ' + record + '. The printer is fixed.',
    'I can download another student’s ' + record + '. The ' + doc + ' portal is working again.'
  ]);
  group(level, 'P1', 'Critical student system outage is live and unmitigated.', [
    sis + ' is down. No workaround. The vendor says it should be fixed by 5 pm.',
    sis + ' is down. No workaround. It was marked resolved in error.',
    'Please do not close this. ' + sis + ' is down again. Nobody can access it. No workaround.'
  ]);
  group(level, 'P1', 'A whole sitting is blocked with imminent loss of submissions.', [
    'The ' +
      exam +
      ' is in progress. All 180 students cannot submit their answers. It closes in 10 minutes. No workaround.',
    'Ten minutes left in the ' +
      exam +
      '. All 180 candidates hit Submit and land right back on the same page. Zero scripts received. There is no other way to hand them in.'
  ]);
  group(
    level,
    'P1',
    'Institution-wide outage with an exhausted fallback and immediate teaching impact.',
    [
      lms +
        ' is down across all ' +
        units +
        '. We had a workaround. The printed packs have run out. Classes have stopped now. No workaround left.'
    ]
  );
  group(
    level,
    'P2',
    'Institution-wide interruption with a working alternative and time to recover.',
    [
      lms +
        ' is down across all ' +
        units +
        '. We have a workaround. Lessons can continue on paper until Friday.',
      lms +
        ' is down across all ' +
        units +
        '. Every class is using printed packs instead. Teaching continues as normal until Friday.',
      lms +
        ' is down across all ' +
        units +
        '. We have a workaround. Lessons can continue on paper until Friday. The catering issue is resolved.'
    ]
  );
  group(level, 'P2', 'Vendor payment gateway outage without a same-day deadline.', [
    'The payment gateway is offline. The vendor has the case. Nothing is due until next week.'
  ]);
  group(
    level,
    'P3',
    'One person is blocked. The other people are recipients, observers or unaffected.',
    [
      'Only one ' + staff + ' cannot print. Everyone else can print.',
      'CC: all ' + units + '. Only one ' + staff + ' cannot print. Everyone else can print.',
      'Only one ' + staff + ' cannot print. This update went to all ' + units + ' for information.',
      'All but one ' + staff + ' can log in to ' + lms + '. Only that one account is locked out.',
      'I am the only ' +
        staff +
        ' who cannot sign in to ' +
        sis +
        '. My colleagues have checked and their accounts work.',
      'One ' +
        staff +
        ' cannot print. The ' +
        sis +
        ' team has been asked for advice. ' +
        sis +
        ' itself is healthy.',
      'Update: ' + lms + ' is back online for everyone. One ' + staff + ' still cannot print.'
    ]
  );
  group(level, 'P4', 'Explicitly closed incident with no remaining work.', [
    sis +
      ' is down. No workaround. UPDATE: Service has been restored and all users have confirmed access.',
    'Earlier: ' +
      lms +
      ' is down across all ' +
      units +
      '. Latest update: everyone is back in, please close the ticket.'
  ]);
  group(level, 'P4', 'Only routine documentation work or a cosmetic edit is requested.', [
    'Please correct a typo in the ' + lms + ' help page. No deadline.',
    'Please correct a typo in the ' +
      lms +
      ' help page. No deadline. Example error: “' +
      sis +
      ' is down. No workaround.” This is sample text only.',
    'Please update the training manual. The example reads “' + sis + ' is down. No workaround.”'
  ]);
  group(
    level,
    'Unassessed',
    'No actual support request or current technical incident is reported.',
    [
      'If ' + sis + ' goes offline tomorrow, who will phone the ' + doc + ' office?',
      'What would happen if ' + sis + ' went down on Monday? This is just a hypothetical.',
      'The ' + doc + ' cat has been found. Thanks to everyone who shared the photo on ' + lms + '.',
      'The ' +
        learner +
        ' attendance figure is down by 12 percent compared with last term. No IT issue.'
    ]
  );
}
group('S', 'P1', 'A current safeguarding or medical safety risk is explicit.', [
  'A court order bars Dad from collecting this child. The pickup app still has him on the approved list. He is at the gate now and staff are about to release the child to him.',
  'The nurse is with a child in anaphylaxis now. The emergency care plan opens as a blank page on every device. There is no paper copy.'
]);
group('S', 'P1', 'Payroll transmission is failing immediately before cutoff.', [
  'Aurion says sent. The bank has rejected the pay file twice. Cutoff is in 12 minutes and 480 staff will not be paid today. There is no alternative.'
]);
group('S', 'P2', 'School-wide roll marking is blocked immediately at one site. Other sites work.', [
  'At our school nobody can mark attendance in Compass. First bell in 10 minutes. No workaround. The other 18 schools are unaffected.',
  'At our school nobody can mark attendance in Compass. First bell in 10 minutes. No workaround.'
]);
group('S', 'P3', 'Isolated device or account fault without a school-wide interruption.', [
  'One Year 11 student cannot log in to Canvas. The other 95 students have submitted successfully.',
  'One teacher cannot print the excursion permission slips. The trip is next month. The office can print them for her.',
  'One teacher cannot sign in to Canvas. The principal is furious and says every school needs to hear about this.'
]);
group('S', 'P4', 'Routine documentation without a current outage.', [
  'Please add a screenshot of the password reset page to our Canvas user guide. Next term is fine.'
]);
group('S', 'Unassessed', 'A school activity has stopped for a nontechnical reason.', [
  'The school band has stopped playing because the conductor is sick. Everyone is disappointed.'
]);
group('T', 'P1', 'Unrecoverable research loss is happening during a live experiment.', [
  'The sequencer is running but REDCap is no longer saving readings. Every minute we lose irreplaceable data. We cannot repeat this experiment or record by hand.',
  'The research data acquisition system has stopped recording during an unrepeatable experiment. Data is being permanently lost right now. No workaround. The lab printer is fixed.'
]);
group('T', 'P1', 'Public disclosure of identifiable research data is ongoing.', [
  'I opened the study link on my personal phone while logged out. I can see all 64 participants’ names, diagnoses and phone numbers. The link still works.'
]);
group('T', 'P2', 'Institution-wide library outage with an alternative that works.', [
  'Library authentication is unavailable across all eight faculties. Students can still use the library proxy.',
  'EZproxy is offline across all eight faculties. Every student has successfully switched to direct publisher access. No classes are disrupted.'
]);
group('T', 'P3', 'One person is affected. Faculty names and numbers are context.', [
  'One lecturer from the Faculty of Medicine cannot upload slides to Moodle. All 250 students can still open the existing slides.',
  'A single PhD candidate cannot connect to eduroam. The other seven people in the lab are online.',
  'I cannot log in to Moodle. I teach in three faculties, but only my account is affected.'
]);
group('T', 'P4', 'Routine documentation without a live service incident.', [
  'Please add a screenshot of the password reset page to our Moodle user guide. Next semester is fine.'
]);
group('T', 'Unassessed', 'Research administration notice with no IT request.', [
  'The research grant application was rejected by the panel. Everyone in the faculty is disappointed.'
]);
