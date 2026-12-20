# BrightPath

## Run the app (Python server)

The app runs on a small Python (Flask) server with user profiles, Google sign-in, and progress sync.

**Quick start on Mac:** double-click `start.command` in Finder. It starts the server and opens `http://127.0.0.1:5050` in Google Chrome. Keep the Terminal window open while you use the app; press Control-C to stop. If Chrome does not open, allow Terminal to run the file in System Settings > Privacy & Security, or run `./start.command` in Terminal.

To start it by hand:

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cp .env.example .env   # add Google keys here to turn on Gmail sign-in
.venv/bin/python server.py
```

Open http://127.0.0.1:5050 in a modern browser. To use another port, set `BRIGHTPATH_PORT`.

- **Accounts:** users can sign in with Google (Gmail) or continue as a guest. The backend is `server.py`, the browser code is `auth.js`, and the visual refresh is `redesign.css`. Data is stored in `brightpath.db` (SQLite).
- **Test profile (Gmail bypass):** when Google keys are missing, the sign-in screen shows **Continue with test profile**. It signs in as `test.student@brightpath.app` with two demo attempts so profile, progress, and review pages can be checked. Set `ALLOW_TEST_LOGIN=1` to force it on, or `ALLOW_TEST_LOGIN=0` to turn it off.
- **Google sign-in setup:** in Google Cloud Console create an OAuth client ID (Web application) with the redirect URI `http://127.0.0.1:5050/auth/google/callback`, then put `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env` and restart the server. Without keys, the sign-in screen explains what is missing and guest mode still works.
- **Progress sync:** answers and submitted attempts are saved in the browser and synced to the signed-in account through `/api/attempts`. Signing out clears the local copy on that browser.

## Sunshine Math coaching

Open **Sunshine Math → Week 2** and select **Check my work** after entering an answer. An incorrect answer opens **Hint and walkthrough**.

- **Guide me with questions** offers two short prompts with retry hints for each of the eight questions.
- **Show me the steps** walks through the solution at the student's pace.
- **Let me try it** opens the coin experiment on question 2. Students can save coins, withdraw coins, and see how their choices affect the balance.
- **Piggy Bank Lab** in the sidebar opens the original Watch, Ask, and Play comparison in a new tab.

These activities run locally in the browser without paid services or AI calls during practice.

Run `node test_grade4.js` to check answer grading and question assets.

## Frontend MVP notes

Opening `index.html` directly still shows the old static app, but accounts require the server.

The four supplied PDFs are available under My tests as source documents and as interactive tests. The Grade 4 and Practice Test 1 PDFs use question images and a 60-minute countdown; Sunshine Math Week 1 and Week 2 use a 30-minute countdown. Their answers were worked independently because the supplied PDFs did not include answer keys. Practice Test 1 question 10 and Sunshine Math Week 1 question 2 require human review; they are excluded from automatic scores and topic statistics.

The 2019 STAAR Grade 4 Math test has 34 questions, uses the Texas Education Agency's 2019 paper answer key, and has a 75-minute practice countdown. For question 19, print page 12 of the source PDF at 100% to measure the pencil lengths; screen images are resized. The question text is image-based and is not fully accessible to screen readers.

The 2021 STAAR Grade 4 Math test has 34 questions, uses the Texas Education Agency's 2021 paper answer key, and has a 75-minute practice countdown. For question 13, print page 15 of the source PDF at 100% to measure the toy boat; screen images are resized. Its question text is image-based and is not fully accessible to screen readers.

The 2022 STAAR Grade 4 Math test has 34 questions, uses the Texas Education Agency's 2022 paper answer key, and has a 75-minute practice countdown. The original question images include diagrams and answer choices; partial text descriptions are provided, but the images are not fully accessible to screen readers.

Sunshine Math Week 7 uses selectable text, route and watch illustrations, and a 30-minute practice countdown. Questions 4, 7, and 9 need human review and are excluded from automatic scoring. The watch answer is entered as descriptions of hand positions rather than a drawing. Question 9 asks for weight; entering it is optional, and data entered into the app is stored on the current browser.

The three included tests contain original sample questions, not official FAST questions. To add a test, edit `questions.js` using the existing test and question objects as a template. IDs must stay unique and stable. Each question currently supports one correct multiple-choice answer; `answer` is the zero-based index in `options`. Add a topic and explanation for results and progress tracking. Additional question formats will require frontend work.

Answers, question flags, and the start time of an unfinished test, as well as submitted attempts, are stored in browser local storage on this device. The two PDF practice tests count down from 60 minutes and Sunshine Math Weeks 1 and 2 from 30 minutes; the sample tests show elapsed time. Timers continue while an unfinished test is closed and do not automatically submit. Clearing browser data removes progress. There are no accounts, server, database, or cross-device synchronization yet. If a question is edited after an attempt, historical review uses the current question text and answer choices; keep published question IDs and content stable or add versioning before replacing them.
