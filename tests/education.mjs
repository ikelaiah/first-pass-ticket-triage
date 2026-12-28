// Synthetic reports. Expectations follow PRIORITY-FRAMEWORK.md and the two
// deployments. Each row fixes the expected priority before assessing the text.
export const secondaryCases = [
  [
    'P1',
    'The Year 12 online exam is in progress. All 240 students cannot submit their answers. The exam closes in 15 minutes. No workaround.'
  ],
  [
    'P1',
    'A parent can download another student’s counselling notes from the school portal right now.'
  ],
  ['P1', 'The hall projector is fixed. Edumate is offline across our school. No workaround.'],
  [
    'P1',
    'The school nurse cannot access any student allergy plans. A student is having an allergic reaction right now. No workaround.'
  ],
  ['P1', 'Canvas is down across all 19 schools. Classes have stopped. No workaround.'],
  [
    'P2',
    'Canvas is down across all 19 schools. Teachers have switched to printed packs. Lessons are running normally for the rest of the week.'
  ],
  [
    'P2',
    'All 19 schools have lost access to the library catalogue. We have a workaround. Loans can continue on paper all week.'
  ],
  ['P2', 'The payment gateway is offline at one school. The vendor is investigating.'],
  [
    'P3',
    'The Year 9 coordinator copied all 19 schools on this email. Only one teacher cannot print.'
  ],
  ['P3', 'I cannot log in to Canvas. Everyone else in Year 10 can get in.'],
  ['P3', 'One student cannot connect to Wi-Fi in the library. Other students are online.'],
  ['P3', 'One teacher cannot print. The school attendance rate is down by 8% due to flu.'],
  ['P4', 'Please correct a typo in the parent portal welcome message. No deadline.'],
  ['P4', 'Edumate was down this morning. It is working again. No action required.'],
  ['P4', 'Please update the training guide. The example reads “Canvas is down. Nobody can teach.”'],
  [null, 'The Year 8 excursion bus is running late. All 19 schools were informed.'],
  [null, 'If Edumate goes offline on sports day, who will take the roll?'],
  [
    null,
    'The school cat is missing. Everyone received an email. The principal posted a notice on Canvas.'
  ]
];

export const tertiaryCases = [
  [
    'P1',
    'Moodle is down in the Faculty of Science. Classes have stopped. No workaround.',
    'all-schools'
  ],
  ['P1', 'PeopleSoft Campus Solutions is offline. Enrolment has stopped.'],
  [
    'P1',
    'The final exam is in progress. All 320 students cannot submit their answers in Inspera. The exam closes in 15 minutes. No workaround.'
  ],
  [
    'P1',
    'The research data acquisition system has stopped recording during an unrepeatable experiment. Data is being permanently lost right now. No workaround.'
  ],
  [
    'P1',
    'International students cannot submit their statutory enrolment declarations. The legal deadline is today. All 600 students will miss the deadline. No workaround.'
  ],
  [
    'P1',
    'Anyone with the link can download confidential research participant records without signing in.'
  ],
  [
    'P1',
    'My student portal shows another student’s academic transcript and home address. I can still download it.'
  ],
  [
    'P1',
    'Graduation eligibility is incorrect for 800 students. Degrees are being awarded against the wrong results right now. No workaround.'
  ],
  [
    'P2',
    'Moodle is down across all 8 faculties. Lecturers have switched to printed materials. Classes are running normally all week.',
    'all-schools'
  ],
  [
    'P2',
    'Library authentication is unavailable across all faculties. We have a workaround. Students can still use the library proxy.',
    'all-schools'
  ],
  ['P2', 'The payment gateway is down for one faculty. The vendor is investigating.'],
  [
    'P2',
    'Graduation eligibility is incorrect for 800 students. Awards are on hold. We have a week to correct the records before graduation.'
  ],
  [
    'P3',
    'One lecturer cannot upload teaching materials to Moodle for next semester.',
    'individual'
  ],
  [
    'P3',
    'All 8 faculties were copied on this email. Only one student cannot log in to Moodle.',
    'individual'
  ],
  ['P3', 'One researcher cannot print in the lab. The PeopleSoft issue is resolved.', 'individual'],
  ['P3', 'I cannot log in to the library proxy. Everyone else can log in.', 'individual'],
  ['P3', 'One tutor cannot connect to the eduroam network. Other people are online.', 'individual'],
  ['P4', 'Please correct a typo on the Moodle course welcome page. No deadline.'],
  ['P4', 'PeopleSoft was offline yesterday. It is working again.'],
  [
    'P4',
    'Please update the training manual. The example reads “PeopleSoft is down on census day.”'
  ],
  [null, 'Suppose Moodle were to go offline during exams, would we cope?'],
  [null, 'The university choir is down to one singer. Everyone is worried.'],
  [null, 'Attendance is down across all faculties because of flu.'],
  [null, 'The dean posted a notice on Moodle about the missing campus cat.']
];
