// Each row supplies the expected decision, secondary ticket and tertiary ticket.
export const paired = [
  [
    'P1',
    'At roll call Edumate stopped working across all schools. No workaround.',
    'PeopleSoft is unavailable across all faculties during enrolment. No workaround.'
  ],
  [
    'P1',
    'Year 10 students can view one another’s medical records in the portal.',
    'Students can read other students’ disability records in the student portal.'
  ],
  [
    'P1',
    'The attendance spreadsheet with student medical records is publicly visible.',
    'Student financial records are publicly visible on our faculty website.'
  ],
  [
    'P1',
    'The copier is fine. Edumate is down across all 19 schools.',
    'The library proxy is working. PeopleSoft is down across all 8 faculties.'
  ],
  [
    'P2',
    'The whole campus has lost internet access during final exams. No workaround.',
    'The entire campus has no internet access. Exams are in progress. No workaround.'
  ],
  [
    'P2',
    'Internet is down across the entire campus. Exams are in progress. No workaround.',
    'Our entire campus lost internet connectivity. Exams are in progress. No workaround.'
  ],
  [
    'P3',
    'Edumate works fine but one teacher cannot print.',
    'PeopleSoft works normally but one lecturer cannot print.'
  ],
  [
    'P3',
    'The office confirmed Edumate is available. One teacher cannot print.',
    'PeopleSoft is running normally. One tutor cannot print.'
  ],
  [
    'P3',
    'Just me: I cannot log in to Canvas from home.',
    'I cannot sign in to Moodle from the library. Just me.'
  ],
  [
    'P3',
    'One teacher cannot print. Edumate was checked and is fine.',
    'One lecturer cannot print. PeopleSoft was checked and is fine.'
  ],
  [
    'P3',
    'One teacher cannot print. No issues with Edumate.',
    'One lecturer cannot print. No problems with PeopleSoft.'
  ],
  [
    'P3',
    'One teacher cannot print. Canvas is operational.',
    'One lecturer cannot print. Moodle is operational.'
  ],
  ['P4', 'How do I change my display name in Canvas?', 'How do I edit my Moodle profile picture?'],
  [
    'P4',
    'Please fix a typo on the Canvas help page. No deadline.',
    'Please correct a typo on the Moodle help page. No deadline.'
  ],
  [
    'P4',
    'Please update the Edumate training guide. No deadline.',
    'Please update the PeopleSoft user manual. No deadline.'
  ],
  ['P4', 'How do I check my own grades in Canvas?', 'How do I check my own marks in Moodle?'],
  [
    'Unassessed',
    'The school mascot is sick. Everyone is upset.',
    'Our campus cat is asleep in the library.'
  ],
  [
    'Unassessed',
    'Thank you for organising the staff morning tea.',
    'Thanks for arranging the faculty lunch.'
  ],
  [
    'Unassessed',
    'If Edumate goes down next term, who should we contact?',
    'If PeopleSoft goes down during orientation, who should we call?'
  ],
  [
    'Unassessed',
    'The year 12 picnic has been cancelled because of rain.',
    'The faculty picnic has been cancelled because of rain.'
  ]
];

// Exploratory controls added after observing v0.29.0. Keep separate from the first run.
export function controls(service, person) {
  const fault = 'one ' + person + ' cannot print';
  return [
    ['P3', service + ' is available, ' + fault + '.'],
    ['P3', service + ' is operational and ' + fault + '.'],
    ['P3', 'One ' + person + ' cannot print, ' + service + ' works fine.'],
    ['P3', 'No issues with ' + service + ', ' + fault + '.'],
    ['P3', service + ' was checked and is fine, ' + fault + '.'],
    ['Unassessed', 'Can you confirm students can see each other’s grades?'],
    ['Unassessed', 'Staff training example: students can see each other’s grades.'],
    ['Unassessed', 'Students can see each other’s grades?'],
    ['Unassessed', 'People are down to their last few paper forms.'],
    ['Unassessed', 'Exam results are down by 10% compared with last year.'],
    ['Unassessed', 'We have no internet access policy document.']
  ];
}

export const challenge = paired.flatMap(([expected, school, university]) => [
  { level: 'secondary', ticket: school, expected },
  { level: 'tertiary', ticket: university, expected }
]);
export const exploratory = [
  ...controls('Edumate', 'teacher').map(([expected, ticket]) => ({
    level: 'secondary',
    ticket,
    expected
  })),
  ...controls('PeopleSoft', 'lecturer').map(([expected, ticket]) => ({
    level: 'tertiary',
    ticket,
    expected
  }))
];
