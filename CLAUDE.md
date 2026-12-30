# CLAUDE.md: BrightPath Project Rules

**What this is:** Coding standards, project conventions, and permission defaults for Claude Code working on BrightPath.

---

## Project Summary

Vanilla JS single-page app. No frameworks, no build step. Static files only. All state in `app.js`. Event delegation. localStorage persistence.

See [intent.md](intent.md) for project goals, [architecture.md](architecture.md) for how the code works.

---

## Coding Standards

### JavaScript

- **No frameworks or polyfills.** Use ES6 (arrow functions, const/let, template strings, fetch).
- **Event delegation.** One listener on root; use `data-action` and `data-*` attributes for routing.
- **Stateless rendering.** State changes trigger full `render()` call. Never mutate DOM directly.
- **HTML escaping.** All user input and question text escaped with `escapeHTML()` before inserting to DOM.
- **No inline event handlers.** No `onclick=""` or similar.

### File Organization

- **Test data files:** One file per test (`staar2019.js`, `week1.js`, etc.). IIFE pattern pushing to `window.TESTS`.
- **Script load order matters.** Test files load → `app.js` → `extended.js` → `pdf-test.js`. See `index.html`.
- **Image paths:** `test-images/{testname}/q{##}.png` format. Keep consistent.
- **No dead code.** Delete unused files and functions. If hiding a test, use `HIDDEN_TEST_IDS` check only; don't leave orphaned data.

### CSS

- **Single file `style.css`.** Minified; uses CSS custom properties for colors.
- **Responsive breakpoints:** 900px and 600px.
- **No scoping needed.** Naming conventions prevent collisions (e.g., `.question-panel`, `.result-correct`).

### localStorage

- **Keys:** Defined at top of `app.js`. Use `'brightpath-{feature}-' + test.id` pattern.
- **Never swallow parse errors.** Wrap `JSON.parse()` in try/catch; default to empty array/object.
- **No sensitive data.** Student answers are OK; never store passwords or tokens.

---

## When to Ask (Blockers)

- **Change storage format** (break backwards compatibility) → Ask first.
- **Add backend/server logic** → Out of scope for this project (Phase 2 future work).
- **Refactor app.js into modules** → Ask; prefer small changes now, big refactor later.
- **Add framework (React, Vue)** → Ask; this is a constraint of the MVP.
- **Delete test data files** → Ask; confirm they're not used elsewhere first.

---

## Permissions

**Auto-allow:**
- Read/edit `.js`, `.html`, `.css` files
- Run tests locally (`npm test` if available)
- Commit to `main` with descriptive messages
- Create new test data files following pattern
- Edit localStorage keys/format (non-breaking changes)

**Ask first:**
- Delete files or directories
- Force-push or rewrite git history
- Change script load order in `index.html`
- Modify `index.html` structure beyond adding `<script>` tags

---

## Common Tasks

### Add a new test

1. Create `{testname}.js` with test object pushed to `window.TESTS`.
2. Add images to `test-images/{testname}/q{##}.png`.
3. Add `<script src="{testname}.js"></script>` to `index.html` **before** `app.js`.
4. Test in browser: open `index.html`, verify test appears and can be completed.

### Add a question type (e.g., parts-based, multi-select)

1. Add `type: 'parts'` or similar to question object.
2. In `extended.js`, add case to `answeredQuestion()` and `gradeQuestion()` functions.
3. In `testPage()`, check question type and render accordingly.
4. Test: start test, complete questions of new type, verify scoring.

### Fix a bug

1. Reproduce in browser with DevTools open (`F12`).
2. Check `console.log(screen, test, index, answers)` to inspect state.
3. Find the event handler or renderer causing the issue.
4. Fix and test manually (no automated tests yet).
5. Commit with message: `Fix: {what was broken}`.

### Optimize performance

- **Don't prematurely optimize.** Test size is small (30–40 questions). Current rendering is fast enough.
- **If tests grow beyond 50 questions:** Monitor localStorage size and render time. Plan incremental DOM updates instead of full re-render.

---

## Code Review Checklist

Before committing, verify:

- [ ] No console errors when running the app
- [ ] All navigation works (home → tests → start → results → progress)
- [ ] Answers save and persist (refresh page, resume test)
- [ ] Timers persist (leave test, return, timer continues)
- [ ] Results show correct scores and explanations
- [ ] Mobile layout is readable (iPhone-sized viewport)
- [ ] No XSS vulnerabilities (all data escaped before rendering)
- [ ] New test files follow naming and structure conventions
- [ ] Script load order unchanged or intentionally modified

---

## Ponytail Notes

This project follows ponytail ("lazy senior developer") principles:

- **YAGNI:** No features beyond what's needed for the MVP.
- **Lean code:** Every line must be read, tested, and maintained. Delete dead code.
- **Small, complete fixes:** Solve the problem in the smallest way that works.
- **No over-engineering:** No factories, registries, or config systems. Direct, simple code.

---

## Questions?

Refer to [architecture.md](architecture.md) for system design and state flow, or [intent.md](intent.md) for project goals and roadmap.
