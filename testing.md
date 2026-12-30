# Testing: BrightPath

No automated tests yet. Manual testing required before merging changes.

---

## Golden Path: Home → Test → Results

**Setup:** Open `index.html` in browser. Clear localStorage if needed.

### 1. Home Page
- [ ] All test cards visible
- [ ] Test titles, descriptions, durations are correct
- [ ] "Start Test" buttons clickable
- [ ] Progress bar shows (should be empty on first visit)

### 2. Test Selection & Launch
- [ ] Click "Start Test" on any test (e.g., Grade 4 Math Practice)
- [ ] Screen transitions to test view
- [ ] Question 1 displays correctly (text, image if applicable, options)
- [ ] Question counter shows "Question 1 of N"
- [ ] Timer starts (or shows static time if no timer)

### 3. Navigation & Answering
- [ ] Click each option; selection highlights
- [ ] Click "Next Question" button
- [ ] Question advances, counter updates ("Question 2 of N")
- [ ] Can click "Previous Question" to go back
- [ ] Previously selected answer is restored when returning to a question
- [ ] Can jump to any question via question selector (if available)

### 4. Mid-Test Persistence
- [ ] Refresh page (`F5`) mid-test
- [ ] Test resumes at same question with same answers intact
- [ ] Timer continues (doesn't reset)

### 5. Test Completion
- [ ] Answer all questions (or leave some blank)
- [ ] Click "Submit Test"
- [ ] Results page appears with:
  - [ ] Total score (e.g., "24 / 30")
  - [ ] Topic breakdown (e.g., "Fractions: 3/4 correct")
  - [ ] Per-question review:
    - [ ] Correct answers highlighted green
    - [ ] Incorrect answers highlighted red
    - [ ] Explanation visible
    - [ ] User's selected answer shown

### 6. Progress Dashboard
- [ ] Click "Progress" or navigate to progress page
- [ ] Completed test appears in history
- [ ] Topic statistics update
- [ ] Can click on past attempt to review results

### 7. Return to Home
- [ ] Click "Home" or back button
- [ ] Progress card now shows updated statistics
- [ ] Can start a different test

---

## Regression Checklist

Run before every commit:

### Core Features
- [ ] All 8 tests load without errors (console clear)
- [ ] No test has duplicate question IDs
- [ ] No broken image links (check DevTools Network tab)
- [ ] XSS safety: Try entering `<script>` in answer (should be escaped, not execute)

### State Management
- [ ] localStorage persists answers across page refresh
- [ ] New test clears old answers (doesn't carry over)
- [ ] Multiple simultaneous tests can be in progress (Draft 1, Draft 2, etc. in localStorage)

### Timers (if modified)
- [ ] Timer countdown works (60m, 75m, 30m per test)
- [ ] Timer persists across page refresh
- [ ] Audio alert plays at 1 hour, 30 min, 15 min remaining (if configured)
- [ ] Timer stops when test is submitted

### Results & Scoring
- [ ] Scores calculated correctly (count correct answers)
- [ ] Manual-review questions (Practice 1 q10, Week 1 q2, Week 7 q4/7/9) marked as "Needs Review" or excluded from score
- [ ] Results display immediately after submission
- [ ] Can review old results without affecting current draft

### Mobile
- [ ] Layout responsive at:
  - [ ] iPhone 12 (390px wide)
  - [ ] iPad (768px wide)
  - [ ] Desktop (1200px+ wide)
- [ ] Touch targets are large enough (button/option at least 44px)
- [ ] Text is readable (no overflow)
- [ ] Images scale appropriately

---

## Browser Compatibility Matrix

**Target:** Modern browsers (last 2 versions).

| Browser | Version | Status | Notes |
|---------|---------|--------|-------|
| Chrome | Latest | ✓ Primary | Test here first |
| Firefox | Latest | ✓ Supported | |
| Safari | Latest | ✓ Supported | Test on Mac if possible |
| Edge | Latest | ✓ Supported | Chromium-based |
| Safari iOS | Latest | ✓ Supported | Test on iPhone/iPad |
| Chrome Mobile | Latest | ✓ Supported | Test on Android |

**NOT tested:** IE 11, old Safari versions, very old Android browsers.

---

## Manual-Review Questions

These questions are excluded from auto-scoring. Flag for review:

| Test | Question ID | Topic | Reason |
|------|-------------|-------|--------|
| Practice 1 | q10 | (varies) | Requires human judgment |
| Sunshine Week 1 | q2 | (varies) | Requires human judgment |
| Sunshine Week 7 | q4, q7, q9 | (varies) | Requires human judgment |

**How to handle:**
1. In results, mark as "Needs Manual Review" or similar
2. Show user's answer but don't mark correct/incorrect
3. Plan Phase 2: LLM-based grading for free-text answers

---

## Edge Cases to Test

- **Empty localStorage:** Simulate by clearing storage in DevTools. App should load with no errors.
- **Corrupted localStorage:** Manually set `brightpath-draft-staar2019 = "invalid json"`. App should not crash.
- **Very large localStorage:** After ~100 tests, storage approaches 5 MB limit. Monitor performance.
- **Blank answers:** Submit test without answering all questions. Blank answers should score as incorrect.
- **Fast timer expiry:** Complete test just before timer expires. Check if submission succeeds.

---

## Performance Baseline

No strict targets, but watch for regressions:

- **Page load:** < 2 seconds (from blank localStorage)
- **Test start:** < 500ms (screen transitions)
- **Question advance:** < 100ms (smooth UX)
- **Results render:** < 1 second (even for 40-question tests)

If performance degrades, profile in DevTools and check for:
- Unnecessary re-renders
- Large DOM trees
- Blocking scripts

---

## Testing Tools

- **Browser DevTools:** `F12` to open. Check Console tab for errors.
- **localStorage Inspector:** DevTools → Application → Local Storage → `file://` entry.
- **Network tab:** Monitor image loads, check for 404s.
- **Responsive Design Mode:** `Ctrl+Shift+M` in Chrome to test mobile sizes.

---

## Before Submitting a PR

1. Run golden path test (Section 1 above) on latest code.
2. Run regression checklist (Section 2 above).
3. Test on at least 2 browsers (Chrome + 1 other).
4. Confirm no console errors.
5. Verify localStorage is cleaned between test runs.
6. Update this file if you add new tests or change question IDs.
