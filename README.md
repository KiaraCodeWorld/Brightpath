# BrightPath frontend MVP

Open `index.html` in a modern browser to use the app. No installation or server is required.

The four supplied PDFs are available under My tests as source documents and as interactive tests. The Grade 4 and Practice Test 1 PDFs use question images and a 60-minute countdown; Sunshine Math Week 1 and Week 2 use a 30-minute countdown. Their answers were worked independently because the supplied PDFs did not include answer keys. Practice Test 1 question 10 and Sunshine Math Week 1 question 2 require human review; they are excluded from automatic scores and topic statistics.

The 2019 STAAR Grade 4 Math test has 34 questions, uses the Texas Education Agency's 2019 paper answer key, and has a 75-minute practice countdown. For question 19, print page 12 of the source PDF at 100% to measure the pencil lengths; screen images are resized. The question text is image-based and is not fully accessible to screen readers.

The 2021 STAAR Grade 4 Math test has 34 questions, uses the Texas Education Agency's 2021 paper answer key, and has a 75-minute practice countdown. For question 13, print page 15 of the source PDF at 100% to measure the toy boat; screen images are resized. Its question text is image-based and is not fully accessible to screen readers.

The 2022 STAAR Grade 4 Math test has 34 questions, uses the Texas Education Agency's 2022 paper answer key, and has a 75-minute practice countdown. The original question images include diagrams and answer choices; partial text descriptions are provided, but the images are not fully accessible to screen readers.

Sunshine Math Week 7 uses selectable text, route and watch illustrations, and a 30-minute practice countdown. Questions 4, 7, and 9 need human review and are excluded from automatic scoring. The watch answer is entered as descriptions of hand positions rather than a drawing. Question 9 asks for weight; entering it is optional, and data entered into the app is stored on the current browser.

The three included tests contain original sample questions, not official FAST questions. To add a test, edit `questions.js` using the existing test and question objects as a template. IDs must stay unique and stable. Each question currently supports one correct multiple-choice answer; `answer` is the zero-based index in `options`. Add a topic and explanation for results and progress tracking. Additional question formats will require frontend work.

Answers, question flags, and the start time of an unfinished test, as well as submitted attempts, are stored in browser local storage on this device. The two PDF practice tests count down from 60 minutes and Sunshine Math Weeks 1 and 2 from 30 minutes; the sample tests show elapsed time. Timers continue while an unfinished test is closed and do not automatically submit. Clearing browser data removes progress. There are no accounts, server, database, or cross-device synchronization yet. If a question is edited after an attempt, historical review uses the current question text and answer choices; keep published question IDs and content stable or add versioning before replacing them.
