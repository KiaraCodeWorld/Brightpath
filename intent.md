# BrightPath: Intent & Project Overview

**Last Updated:** December 29, 2025  
**Owner:** Abhijeet Rajput  
**Status:** MVP (Frontend Complete)

---

## Project Intent

**BrightPath** is a browser-based math practice platform for elementary students preparing for STAAR (State of Texas Assessments of Academic Readiness) and supplemental practice (Sunshine Math).

**Philosophy:** "Learn a little every day." Self-paced, timed or self-paced practice with immediate feedback, auto-scoring, and topic-based progress tracking.

**Users:** Students, parents, educators. No server—open in browser, all data local to device.

---

## Available Tests

| Test | Qs | Time | Source |
|------|-----|------|--------|
| Grade 4 Math Practice | 32 | 60m | Custom |
| Grade 4 Math · Fractions Basics | 5 | 15m | Custom |
| Practice Test 1 | 30 | 60m | Custom |
| Sunshine Math Week 1 | 5 | 30m | Custom |
| Sunshine Math Week 2 | Varies | 30m | Custom |
| STAAR 2019 Grade 4 | 34 | 75m | TEA |
| STAAR 2021 Grade 4 | 34 | 75m | TEA |
| STAAR 2022 Grade 4 | 34 | 75m | TEA |
| Sunshine Math Week 7 | 9 | 30m | Custom |

**Hidden (Beta):** `math-1`, `math-2`, `math-3` — available for future restoration.

## Core Features

- Browse & launch tests
- Timed or self-paced mode
- Jump between questions
- Multiple-choice answers (1 correct per question)
- Auto-save to localStorage
- Results: scores, topic breakdown, explanations, full review
- Progress dashboard: attempt history, topic trends
- Image-based questions with text descriptions

## Current Scope

- **Frontend only:** No server, no accounts, no cross-device sync
- **Question types:** Currently multiple-choice only
- **Storage:** Browser localStorage (~5–10 MB limit)
- **Manual review:** Questions in Practice 1 (q10), Week 1 (q2), Week 7 (q4, q7, q9) excluded from auto-scoring

---

## Tech Stack

- **Frontend:** Vanilla JavaScript (ES6+), HTML5, CSS3
- **Storage:** Browser localStorage (5–10 MB limit per origin)
- **Deployment:** Static files only (no server required)

---

## Known Limitations

| Issue | Impact | Plan |
|-------|--------|------|
| No backend | Offline-only; no cross-device sync | Phase 2: add server + auth |
| Full re-render per state | May slow down if test size grows | Monitor; consider component framework |
| Questions 10/2/4/7/9 manual-only | Manual review overhead | Phase 2: add LLM grading |
| localStorage leaks over time | After ~100 tests, storage fills | Implement cleanup/archive |
| Images not screen-reader friendly | Accessibility gap | Add text alt-descriptions |

---

## See Also

- [architecture.md](architecture.md) — How the code works, state flow, extending features
- [README.md](README.md) — User-facing guide
