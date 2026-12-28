// Synthetic reports written in pairs to compare the two deployments.
// Each pair tests the same policy with different people, platforms or phrasing.
export const languageCases = [];
function cases(priority, evidence, pairs) {
  for (const [secondary, tertiary] of pairs) {
    languageCases.push(
      { profile: 'secondary', ticket: secondary, priority, evidence },
      { profile: 'tertiary', ticket: tertiary, priority, evidence }
    );
  }
}

// Critical service failure, with shorthand, misspellings and informal updates.
cases('P1', 'outage', [
  [
    'edumate is ofline again. no workaround',
    'PeopleSoft is off-line. Census day enrolments have stopped.'
  ],
  [
    'SIS IS DOWN!!! Front office just rang.',
    'SIS is down at the registrar’s office, can somebody look?'
  ],
  ['Edumate is unavaliable at reception.', 'Peoplesoft is unavailble. Admissions are stuck.'],
  ['Edumate is dwn since recess.', 'Campus Solutions is dwn, no fallback.'],
  [
    'The bell is fixed. Edumate is offline now.',
    'The projector is working again. PeopleSoft is offline now.'
  ]
]);
cases('P1', 'exposure', [
  [
    'I can see another student’s medical records in the app.',
    'I can download another student’s academic transcript in the portal.'
  ],
  [
    'Anyone with the link can read confidential files. Still happening.',
    'Anyone with the link can download confidential research participant records. Please restrict it.'
  ],
  [
    'Student medical records are publically accessible.',
    'Student financial records are publicly visable.'
  ],
  [
    'School wifi is back online. Parents can see other families’ financial records.',
    'Printing is restored. I can see another student’s grades.'
  ],
  [
    'I can view another pupil’s counseling notes.',
    'I can read another student’s counseling notes in my account.'
  ]
]);
cases('P1', 'exam', [
  [
    'Year 12 HSC exam in progress. All 160 students cant submit their answers. 5 minutes left. No workaround.',
    'Final examination underway. All 400 candidates cant submit their papers. 15 minutes remaining. No workaround.'
  ],
  [
    'VCE exam is live. 220 students cannot submit answers. No other way.',
    'Assessment is in progress. 130 students cannot upload their assessments. No alternative.'
  ],
  [
    '5 minutes left in the maths exam. All 140 candidates click Submit and nothing happens. Zero scripts received. No workaround.',
    'Ten minutes remaining in the law exam. 360 candidates press submit and land on the same page. No submissions received. No workaround.'
  ],
  [
    'GCSE exam is in progress. All 180 candidates can’t submit their papers. No workaround.',
    'Midterm exam is in progress. 220 students cannot submit answers. No workaround.'
  ],
  [
    'NAPLAN assessment is live. 400 students cant submit answers. No alternative.',
    'Nursing exam underway. 310 candidates cannot submit their exams. No workaround.'
  ]
]);
cases('P1', 'no', [
  [
    'Canvas is down across all 19 schools. No work around. Classes stopped.',
    'Moodle is down across all 8 faculties. No work-around.'
  ],
  [
    'All schools report Canvas is offline. No workaround.',
    'All faculties report Moodle is offline. No workaround.'
  ],
  [
    'We had printed packs. They ran out. Canvas is down across all schools. No fallback.',
    'Moodle is down across all faculties. The workaround failed.'
  ],
  [
    'The LMS is down. Nobody can teach. No alternative.',
    'The LMS is down. Lectures cancelled. No workaround.'
  ],
  [
    'Canvas is unavailable at every school. No workarond.',
    'Moodle is unavailable across all faculties. No workaroud.'
  ]
]);
cases('P2', 'yes', [
  [
    'Canvas is down across all schools. We have a work around.',
    'Moodle is down across all faculties. We have a work-around.'
  ],
  [
    'The LMS is offline across all schools. We can continue on paper.',
    'LMS is offline across all faculties. Lecturers can continue with printouts.'
  ],
  [
    'Canvas is down across all 19 schools. Teachers switched to paper forms. Classes are running normally.',
    'Moodle is down across all eight faculties. Tutors switched to printed materials. Teaching is continuing normally.'
  ],
  [
    'Library catalogue unavailable across all schools. We have a workaround.',
    'EZproxy is offline across all faculties. Students can still use direct publisher access.'
  ],
  [
    'All schools lost access to the student portal. We have a workaround.',
    'All faculties lost access to the learning platform. We have a workaround.'
  ]
]);
cases('P2', 'yes', [
  [
    'All schools say Canvas is dwn. Workaround available.',
    'All faculties say Moodle is dwn. Workaround available.'
  ],
  [
    'Canvas is offline across all schools. Manual process in place.',
    'Moodle is offline across all faculties. Manual process in place.'
  ],
  [
    'Canvas is down for all schools. We can still use printed packs.',
    'Moodle is down for all faculties. We can still use emailed notes.'
  ],
  [
    'The photocopier is fixed. Canvas is down across all schools. We have a workaround.',
    'The lecture theatre projector is fixed. Moodle is down across all faculties. We have a workaround.'
  ],
  [
    'All 19 schools affected. Canvas is ofline. We have a workaround.',
    'All 8 faculties affected. Moodle is ofline. We have a workaround.'
  ]
]);
cases('P2', 'gateway', [
  [
    'The payment gateway is down. Fete payments can wait until next week.',
    'Payment gateway is down. Tuition instalments due next month.'
  ],
  [
    'Payment gateway is offline at one campus. Vendor notified.',
    'The payment gateway is offline at the bookshop. Vendor ticket logged.'
  ],
  [
    'Payment gateway is unavaliable. School fees due next term.',
    'Payment gateway is unavailble. Graduation fees due next month.'
  ],
  [
    'Camp deposits: payment gateway is dwn. No deadline yet.',
    'Student union payment gateway is dwn. Nothing due this week.'
  ],
  [
    'Payment gateway is offline. The school printer is working again.',
    'Library printer is working again. Payment gateway is offline.'
  ]
]);
// A single blocked user, even when the audience is large.
cases('P3', 'individual', [
  ['i cant login to canvas pls help', 'hi i cant login to moodle thx'],
  [
    'One teacher cant log in to Canvas. Staffroom is fine.',
    'One lecturer cant log in to Moodle. Just her.'
  ],
  [
    'I cant sign into Edumate. Just my account.',
    'I cant sign into PeopleSoft. My classmates are fine.'
  ],
  ['I cannnot print from the library PC.', 'I cannnot print from my lab computer.'],
  ['One student cant connect to wifi.', 'One student cant connect to eduroam.']
]);
cases('P3', 'individual', [
  ['Me only. Cant log in to Canvas.', 'Just me. Cant sign in to Moodle.'],
  ['One Year 7 student can’t log into Canvas.', 'One PhD candidate can’t log into Moodle.'],
  ['One relief teacher cannot print the roll.', 'One tutor cannot print the reading list.'],
  [
    'One teacher cannot log in to the LMS. Help please!!',
    'One professor cannot log in to the LMS. Getting really frustrated.'
  ],
  [
    'Only my account is affected. I cannot sign in to Canvas.',
    'Only my account is affected. I cannot sign in to Moodle.'
  ]
]);
cases('P3', 'individual', [
  [
    'CC: every school. One teacher cannot print attendance sheets.',
    'BCC: all faculties. One lecturer cannot print.'
  ],
  [
    'One student cannot log in to Canvas. The update went to all schools for information.',
    'One researcher cannot sign in to Moodle. This notice went to all eight faculties for information.'
  ],
  [
    'All schools were informed that one teacher cannot print.',
    'All faculties were told one lecturer cannot print.'
  ],
  [
    'One student cannot access Canvas. Everyone else can log in.',
    'One lecturer cannot access Moodle. Everyone else can sign in.'
  ],
  [
    'All 19 schools were copied on the email. One teacher cannot log in to Canvas.',
    'All 8 faculties were copied on the message. One tutor cannot log in to Moodle.'
  ]
]);
cases('P3', 'individual', [
  [
    'One teacher cannot print. Edumate itself is fine.',
    'One lecturer cannot print. PeopleSoft is healthy.'
  ],
  [
    'Edumate was offline yesterday. I cannot print my class list.',
    'PeopleSoft was down last night. I cannot print a transcript.'
  ],
  [
    'One student cannot sign in to Canvas. The library printer is fixed.',
    'One lecturer cannot sign in to Moodle. The lab projector is back online.'
  ],
  [
    'If Canvas goes down tomorrow, call us. One teacher cannot print today.',
    'Suppose Moodle goes offline tomorrow, what then? One tutor cannot print today.'
  ],
  [
    'The school cat is ill. I cant log in to Canvas.',
    'The campus cat is missing. I cant sign in to Moodle.'
  ]
]);
cases('P3', 'individual', [
  ['I cannot print my homeroom list.', 'I cannot print my seminar notes.'],
  [
    'One teacher cannot upload the marking rubric to Canvas.',
    'One lecturer cannot upload slides to Moodle.'
  ],
  ['One librarian cannot print overdue notices.', 'One researcher cannot print a grant proposal.'],
  [
    'One parent cannot log in to the portal. Others are fine.',
    'One student cannot log in to the student portal. Others are fine.'
  ],
  ['One casual teacher cannot print from a Chromebook.', 'One academic cannot print from a laptop.']
]);
cases('P3', 'individual', [
  ['i cant conect to wifi in the staffroom', 'i cant conect to eduroam in the lab'],
  ['I cant acess Canvas on my laptop.', 'I cant acess Moodle on my phone.'],
  ['One teacher cant uplod slides to Canvas.', 'One lecturer cant uplod slides to Moodle.'],
  ['One user canot log in to Canvas.', 'One student canot sign in to Moodle.'],
  ['I cannot logon to Canvas. Just my account.', 'I cannot logon to Moodle. Just my account.']
]);
// A low-impact request, or a completed recovery.
cases('P4', 'cosmetic', [
  [
    'URGENT!!! Please change my email signature. No deadline.',
    'Dean says urgent. Please change my email signature. No deadline.'
  ],
  [
    'Please correct a typo on the Canvas home page.',
    'Please correct a typo in the Moodle unit outline.'
  ],
  [
    'Please fix a spelling mistake on the parent portal. No rush.',
    'Please fix a spelling mistake on the student portal. No rush.'
  ],
  ['Pls update my email signature next term.', 'Pls update my email signature next semester.'],
  ['One teacher spotted a typo on Canvas. No rush.', 'One tutor spotted a typo on Moodle. No rush.']
]);
cases('P4', 'resolved', [
  ['Edumate was down yesterday. All good now.', 'PeopleSoft was offline yesterday. All good now.'],
  [
    'Canvas is down. Update: we are back online. Please close.',
    'Moodle is down. Update: back online. Close please.'
  ],
  ['SIS is offline. Update: service has been restored.', 'SIS is down. Service restored now.'],
  [
    'Canvas was offline last night. It is working again.',
    'Moodle was offline last week. It is working again.'
  ],
  ['Edumate is down. UPDATE: fixed now thanks.', 'PeopleSoft is down. Update: fixed now cheers.']
]);
cases('P4', 'cosmetic', [
  [
    'Please update the training guide. Example error: “Edumate is down.”',
    'Please update the training manual. Sample error: “PeopleSoft is down.”'
  ],
  [
    'Correct a typo in the staff handbook. The scenario reads "Canvas is down."',
    'Correct a typo in the student handbook. The scenario reads "Moodle is down."'
  ],
  [
    'Please edit the training guide. The sample says "Edumate is offline."',
    'Please edit the training manual. The example says "PeopleSoft is offline."'
  ],
  [
    'Please change my email signature. My title is now Year Coordinator.',
    'Please change my email signature. New title is Lecturer.'
  ],
  [
    'Fix a typo on Canvas please. The principal wants it perfect.',
    'Fix a typo on Moodle please. The dean spotted it.'
  ]
]);
// No actionable service fault. Vague messages should prompt clarification.
cases(null, 'clarify', [
  ['help pls!!!', 'help needed asap!!!'],
  ['Everything is awful. Call the principal.', 'The dean wants a call. Very upset.'],
  ['P1 P1 P1!!! everyone at school is worried', 'P1 NOW!!! everyone in the faculty is upset'],
  ['Same as yesterday, can someone ring me?', 'Same thing as last week. Please call me.'],
  [
    'The head teacher says this is extremely urgent.',
    'The deputy vice-chancellor says this is extremely urgent.'
  ]
]);
cases(null, 'clarify', [
  [
    'What would happen if Canvas went down tomorrow?',
    'What happens if Moodle goes offline on Monday?'
  ],
  [
    'If Edumate is down next week, who gets a call?',
    'If PeopleSoft is down next week, who gets notified?'
  ],
  ['Imagine Canvas stops working during NAPLAN.', 'Imagine Moodle stops working during finals.'],
  [
    'Suppose the SIS were to go offline during roll call?',
    'Suppose the SIS were to go offline on census day?'
  ],
  [
    'What if Canvas becomes unavailable during class?',
    'What if Moodle becomes unavailable during enrolment?'
  ]
]);
cases(null, 'clarify', [
  ['The school cat is sick and the staff are sad.', 'The campus cat is sick. Everyone misses her.'],
  [
    'Our missing school cat came back at recess. Thanks to everyone who shared the photo on Canvas.',
    'Found the campus cat! Thanks to everyone who shared the picture on Moodle.'
  ],
  [
    'The cat is missing. The principal posted a notice on Canvas.',
    'The cat is missing. The dean put a notice on Moodle.'
  ],
  [
    'Cat update: she is home. All schools were notified.',
    'Cat update: he is home. All faculties were notified.'
  ],
  [
    'Our cat wont eat. Everyone at school is upset.',
    'The library cat wont eat. Everyone on campus is worried.'
  ]
]);
cases(null, 'clarify', [
  [
    'Attendance is down by 6 percent due to flu.',
    'Attendance is down by 8 percent compared with last semester.'
  ],
  [
    'The school orchestra has stopped playing for lunch.',
    'The campus choir has stopped singing for the holidays.'
  ],
  ['The Year 9 camp bus is running late.', 'The campus shuttle bus is running late.'],
  [
    'The school choir is down to one singer this term.',
    'The university team is down to one player.'
  ],
  [
    'The principal shared a notice on Canvas about the sports carnival.',
    'The dean shared an announcement on Moodle about the graduation reception.'
  ]
]);
