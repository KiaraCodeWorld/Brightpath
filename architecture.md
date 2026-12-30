# BrightPath: Architecture

**How the code works, not what it does.** See `intent.md` for project goals.

---

## State Management

All app state lives in `app.js` as module-level variables:

```javascript
let history = [];           // completed attempts (from localStorage)
let screen = 'home';        // current view: 'home', 'tests', 'progress', 'test', 'results'
let test = null;            // current test object (from TESTS array)
let index = 0;              // current question index
let answers = [];           // answers to current test questions
let reviewAttempt = null;   // attempt being reviewed
```

**No frameworks.** No getters/setters. Direct assignment triggers re-render at the end of event handlers.

---

## Data Flow

1. **Load:** Test data pushed to `window.TESTS` by `questions.js`, `grade4.js`, `staar*.js` etc.
2. **User clicks:** Single event listener on root element routes to action handlers.
3. **State changes:** Handler modifies `screen`, `test`, `index`, `answers`, etc.
4. **Render:** `render()` function selects page renderer based on `screen` and writes to `root.innerHTML`.
5. **Persist:** Auto-save writes `answers` and `history` to localStorage.

---

## Rendering

```
render()
├─ if screen === 'home'     → home()
├─ if screen === 'tests'    → testsPage()
├─ if screen === 'progress' → progressPage()
├─ if screen === 'test'     → testPage()
└─ if screen === 'results'  → resultsPage()
```

Each renderer returns an HTML string. Full `#app` innerHTML replaces on every render.

**No virtual DOM.** For 30–40 questions per test, this is fast enough. If you later need 500+ questions, add incremental updates.

---

## Event Delegation

Single click/input listener on root. Each action is a `data-action` attribute:

```html
<button data-action="start-test" data-id="staar2019">Start</button>
<button data-action="submit-answer">Next Question</button>
```

Listener extracts action name and data attributes, routes to handler.

---

## Extensions: `extended.js` and `pdf-test.js`

These files **wrap** core rendering functions to add features:

```javascript
// extended.js wraps testPage()
const originalTestPage = testPage;
testPage = function() {
  const html = originalTestPage();
  return html + timerMarkup() + flagMarkup() + thinkingMarkup();
};
```

**Problem:** Script load order matters. If `extended.js` loads before `app.js`, the wrap fails.

**Load order (required):**
1. All `*.js` test data files
2. `app.js` — defines core renderers
3. `extended.js` — wraps core renderers
4. `pdf-test.js` — wraps wrapped renderers

See `index.html` `<script>` tags.

---

## Adding Features

### New test data:

1. Create `mynewtest.js`:
   ```javascript
   (function() {
     const test = {
       id: 'mynewtest',
       name: 'My Test',
       time: 60,
       questions: [ /* questions here */ ]
     };
     window.TESTS.push(test);
   })();
   ```
2. Add `<script src="mynewtest.js"></script>` to `index.html` **before** `app.js`.

### New question type (e.g., `type: 'parts'`):

1. In `extended.js`, add case to `answeredQuestion()` and `gradeQuestion()`.
2. In `testPage()`, check question type and render accordingly.

### New feature (e.g., bookmarks, hints):

1. Add state variables to `app.js` (e.g., `let bookmarks = [];`).
2. Persist to localStorage in `app.js`.
3. Add markup in relevant renderer.
4. Add event handlers in root listener.

---

## localStorage Keys

- `'brightpath-progress-v1'` — history array
- `'brightpath-draft-' + test.id` — in-progress answers for test X
- `'brightpath-timer-' + test.id` — timer state for test X
- `'brightpath-thinking-' + test.id` — "Show your thinking" notes
- `'brightpath-flags-' + test.id` — flagged question IDs

---

## Questions Object Structure

```javascript
{
  id: 'q1',                    // unique within test
  topic: 'number-sense',       // for progress tracking
  text: 'What is 2+2?',       // question prompt (HTML escaped)
  options: ['3', '4', '5'],   // answer choices
  answer: 1,                   // correct index (zero-based)
  explanation: 'Because...',  // shown after submission
  type: 'standard',           // optional; 'parts', 'pdf-*', etc.
  image: 'path/to/img.png',   // optional
}
```

---

## Security

- **XSS:** All user data and question text escaped with `escapeHTML()` before inserting to DOM.
- **No server:** No auth, no API keys. Data is local only.

---

## Performance Notes

- **DOM regeneration:** Every render replaces full `#app` innerHTML. Fast for small tests; consider incremental updates if test size grows.
- **localStorage:** Max ~5–10 MB. Attempts accumulate. Plan for cleanup after ~100 tests per device.
- **Script load:** All test data loaded at startup. For 100+ tests, consider lazy loading.

---

## To Debug

1. `console.log(screen, test, index, answers)` — check state.
2. `console.log(localStorage)` — check persistence.
3. `window.TESTS` — inspect loaded tests.
4. DevTools → Sources → event handlers on `#app` root element.
