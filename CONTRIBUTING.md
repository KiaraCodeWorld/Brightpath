# Contributing to BrightPath

Steps to set up, make changes, and submit a PR.

---

## Setup

### Prerequisites
- Git
- A code editor (VS Code, Sublime, etc.)
- A modern web browser (Chrome, Firefox, Safari, Edge)

### Local Development

1. **Clone the repo**
   ```bash
   git clone <repo-url>
   cd Brightpath
   ```

2. **Open in browser**
   ```bash
   # Option 1: Direct file (simplest for development)
   open index.html
   # or
   start index.html
   ```
   
   The app works as a static site—no build step or server needed.

3. **Enable Developer Tools**
   - `F12` in browser to open DevTools
   - Console tab: watch for errors
   - Application tab: inspect localStorage

---

## Making Changes

### Code Standards

See [CLAUDE.md](CLAUDE.md) for detailed standards. Quick summary:

- **Vanilla JS only.** No frameworks or transpilers.
- **Event delegation.** One listener on root; use `data-action` attributes.
- **Stateless rendering.** State changes trigger full `render()` call.
- **HTML escaping.** All user input escaped with `escapeHTML()`.
- **No dead code.** Delete unused files and functions.

### File Organization

- **JavaScript:** `.js` files, organized by responsibility (test data vs. app logic)
- **CSS:** Single `style.css` file (minified)
- **HTML:** Minimal `index.html` with script loading order
- **Images:** `test-images/{testname}/q{##}.png`

### Common Tasks

#### Add a new test
1. Create `{testname}.js` with test object pushed to `window.TESTS`
2. Add images to `test-images/{testname}/` following `q##.png` naming
3. Add `<script src="{testname}.js"></script>` to `index.html` **before** `app.js`
4. Test: open `index.html`, verify test appears and can be completed

#### Fix a bug
1. Reproduce in browser with DevTools open (`F12`)
2. Check state: `console.log(screen, test, index, answers)`
3. Find the event handler or renderer causing the issue
4. Fix and test manually
5. Commit with message: `Fix: {what was broken}`

#### Add a question type (e.g., parts-based)
1. Add `type: 'parts'` to question object
2. In `extended.js`, add case to `answeredQuestion()` and `gradeQuestion()`
3. In `testPage()`, check question type and render accordingly
4. Test: start test, complete questions of new type, verify scoring

---

## Testing

**No automated tests yet.** Manual browser testing is required before submitting a PR.

### Before Submitting

Run [testing.md](testing.md) checklist:

1. **Golden Path** (home → test → results)
   - Start test, answer questions, submit, review results
   - Check progress dashboard

2. **Regression Tests**
   - All tests load without errors
   - localStorage persists answers
   - Timers work (if modified)
   - Results calculate correctly
   - Mobile layout is responsive

3. **Browsers**
   - Chrome (latest)
   - One other browser (Firefox, Safari, or Edge)

4. **DevTools**
   - No console errors
   - No broken image links (Network tab)

---

## Workflow

### Create a Branch

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/bug-description
```

**Branch naming:**
- `feature/` for new tests or features
- `fix/` for bugs
- `docs/` for documentation

### Make Commits

```bash
# Edit files
# Test manually in browser

git add .
git commit -m "Add new test: {test-name}"
# or
git commit -m "Fix: {bug description}"
```

**Commit message format:**
- Start with verb: "Add", "Fix", "Update", "Remove"
- Capitalize first letter
- Keep it concise (< 60 chars if possible)
- Reference issue/PR if applicable

### Push & Open a PR

```bash
git push origin feature/your-feature-name
```

Then open a PR on GitHub. In the PR description:

1. **What changed:** One-line summary
2. **Why:** Briefly explain the reason
3. **How to test:** Reference testing.md checklist items you verified
4. **Screenshots** (if applicable): Show before/after for UI changes

**Example:**
```
Add Grade 4 Geometry Practice test

New 15-question test covering perimeter, area, and 3D shapes.
Images extracted from PDF and optimized.

Testing: Completed golden path, verified on Chrome and Firefox.
```

---

## Code Review

Before merging, verify:

- [ ] No console errors
- [ ] All navigation works
- [ ] Answers persist (refresh page)
- [ ] Results display correctly
- [ ] Mobile layout is responsive
- [ ] New files follow naming conventions
- [ ] Commit messages are descriptive

---

## Deployment

BrightPath is a static site. Deployment depends on hosting:

- **GitHub Pages:** Push to `main` branch; site auto-publishes
- **Other hosts:** Copy files to static hosting directory (no build step)

No environment variables or secrets—everything is client-side.

---

## Questions?

Refer to:
- [intent.md](intent.md) — Project goals and feature list
- [architecture.md](architecture.md) — System design and state flow
- [CLAUDE.md](CLAUDE.md) — Coding standards and conventions
- [testing.md](testing.md) — Manual test cases and regression checklist

---

## Code of Conduct

- Be respectful in issues and PRs
- Test thoroughly before submitting
- Follow the coding standards in CLAUDE.md
- Refer to architecture.md for system design questions
- Keep commits atomic and descriptive
