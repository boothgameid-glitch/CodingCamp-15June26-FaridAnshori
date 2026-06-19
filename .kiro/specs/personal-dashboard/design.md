# Design Document: Personal Dashboard

## Overview

A Personal Dashboard is a single-page web application built with vanilla HTML, CSS, and JavaScript that serves as a productivity-focused new-tab replacement or standalone page. It provides a real-time greeting with date/time, a configurable Pomodoro focus timer, a persistent to-do list, and a quick-links launcher — all stored client-side via the browser's Local Storage API.

The app requires no build tools, no backend, and no framework. It is deployed as a static site on GitHub Pages and can also be used as a browser extension start page. The entire feature set lives in a single `index.html`, one `css/style.css`, and one `js/app.js`.

The three optional challenges included are: **Light/Dark mode toggle**, **custom name in greeting**, and **configurable Pomodoro duration**. All user preferences and data persist across page reloads through Local Storage.

---

## Architecture

```mermaid
graph TD
    A[index.html] --> B[css/style.css]
    A --> C[js/app.js]
    C --> D[GreetingModule]
    C --> E[TimerModule]
    C --> F[TodoModule]
    C --> G[QuickLinksModule]
    C --> H[SettingsModule]
    C --> I[ThemeModule]
    D --> J[(Local Storage)]
    E --> J
    F --> J
    G --> J
    H --> J
    I --> J
```

All modules are plain JavaScript objects defined in `app.js`. There is no module bundler — each module exposes an `init()` function called from a single top-level `DOMContentLoaded` listener. Shared state flows through Local Storage reads/writes and DOM events.

### File Structure

```
personal-dashboard/
├── index.html
├── css/
│   └── style.css
└── js/
    └── app.js
```

---

## Sequence Diagrams

### Page Load Flow

```mermaid
sequenceDiagram
    participant Browser
    participant DOM
    participant app.js
    participant LocalStorage

    Browser->>DOM: DOMContentLoaded
    DOM->>app.js: init()
    app.js->>LocalStorage: load all persisted data
    LocalStorage-->>app.js: theme, userName, pomoDuration, todos, links
    app.js->>DOM: ThemeModule.apply()
    app.js->>DOM: GreetingModule.init()
    app.js->>DOM: TimerModule.init()
    app.js->>DOM: TodoModule.init()
    app.js->>DOM: QuickLinksModule.init()
    app.js->>DOM: SettingsModule.init()
    app.js->>app.js: startClockTick() every 1s
```

### To-Do Task Add Flow

```mermaid
sequenceDiagram
    participant User
    participant DOM
    participant TodoModule
    participant LocalStorage

    User->>DOM: types task text, presses Enter or clicks Add
    DOM->>TodoModule: handleAddTask(text)
    TodoModule->>TodoModule: validateTask(text) - trim, non-empty check
    TodoModule->>TodoModule: createTask(id, text, done=false, createdAt)
    TodoModule->>LocalStorage: saveTodos(tasks[])
    TodoModule->>DOM: renderTaskItem(task)
```

### Focus Timer Flow

```mermaid
sequenceDiagram
    participant User
    participant DOM
    participant TimerModule

    User->>DOM: clicks Start
    DOM->>TimerModule: startTimer()
    TimerModule->>TimerModule: setInterval(tick, 1000)
    loop Every second
        TimerModule->>TimerModule: remainingSeconds--
        TimerModule->>DOM: updateDisplay(mm:ss)
    end
    TimerModule->>DOM: showAlert("Session complete!")
    User->>DOM: clicks Reset
    DOM->>TimerModule: resetTimer()
    TimerModule->>TimerModule: clearInterval, restore pomoDuration
    TimerModule->>DOM: updateDisplay(duration)
```

### Theme Toggle Flow

```mermaid
sequenceDiagram
    participant User
    participant DOM
    participant ThemeModule
    participant LocalStorage

    User->>DOM: clicks theme toggle button
    DOM->>ThemeModule: toggleTheme()
    ThemeModule->>ThemeModule: flip current theme value
    ThemeModule->>DOM: set data-theme attribute on body
    ThemeModule->>LocalStorage: saveTheme(newTheme)
```

---
## Components and Interfaces

### GreetingModule

**Purpose**: Displays current time, date, and a personalized greeting based on hour of day.

**Interface**:
```javascript
const GreetingModule = {
  init(),                        // render greeting, start clock tick
  updateClock(),                 // called every second by interval
  getGreetingText(hour),         // returns "Good morning/afternoon/evening/night"
  renderGreeting(name, hour),    // updates DOM with greeting + time + date
  setUserName(name)              // saves name to LocalStorage and re-renders
}
```

**Responsibilities**:
- Read `userName` from LocalStorage on init; default to `"Friend"` if absent
- Format time as `HH:MM:SS` (24h or 12h based on locale)
- Format date as `Day, Month DD, YYYY`
- Choose greeting based on hour: 5–11 morning, 12–17 afternoon, 18–21 evening, else night

---

### TimerModule

**Purpose**: Pomodoro-style countdown timer with configurable duration.

**Interface**:
```javascript
const TimerModule = {
  init(),                        // render timer display, attach button listeners
  startTimer(),                  // begin countdown interval
  stopTimer(),                   // pause countdown, preserve remaining time
  resetTimer(),                  // clear interval, restore to pomoDuration
  tick(),                        // decrement remainingSeconds, update display
  formatTime(seconds),           // returns "MM:SS" string
  setDuration(minutes),          // update pomoDuration, save to LocalStorage, reset
  updateDisplay(seconds)         // update timer DOM element
}
```

**State**:
```javascript
let remainingSeconds = pomoDuration * 60;
let intervalId = null;
let isRunning = false;
```

**Responsibilities**:
- Load `pomoDuration` from LocalStorage on init; default to `25`
- Prevent starting an already-running timer
- Show browser alert when countdown reaches zero
- Enable/disable Start button based on running state

---

### TodoModule

**Purpose**: Full CRUD to-do list persisted in LocalStorage.

**Interface**:
```javascript
const TodoModule = {
  init(),                        // load tasks, render list, attach listeners
  handleAddTask(text),           // validate, create task, save, render
  handleToggleTask(id),          // flip done flag, save, re-render item
  handleEditTask(id, newText),   // update text, save, re-render item
  handleDeleteTask(id),          // remove task, save, remove from DOM
  validateTask(text),            // returns true if trimmed text is non-empty
  createTask(text),              // returns new task object
  saveTodos(),                   // serialize tasks[] to LocalStorage
  loadTodos(),                   // deserialize from LocalStorage
  renderTask(task),              // create and return DOM element for a task
  renderAll()                    // clear list and render all tasks
}
```

**Responsibilities**:
- Persist tasks array as JSON under key `"todos"`
- Each task has: `id` (timestamp string), `text`, `done` (bool), `createdAt`
- Prevent adding empty or whitespace-only tasks
- Support inline editing via double-click on task text
- Apply strikethrough style to completed tasks

---

### QuickLinksModule

**Purpose**: Configurable grid of bookmark-style buttons that open URLs in a new tab.

**Interface**:
```javascript
const QuickLinksModule = {
  init(),                        // load links, render grid, attach add/remove listeners
  handleAddLink(label, url),     // validate, create link, save, render
  handleRemoveLink(id),          // remove link from array, save, remove from DOM
  validateLink(label, url),      // returns true if label non-empty and url valid
  createLink(label, url),        // returns new link object { id, label, url }
  saveLinks(),                   // serialize links[] to LocalStorage
  loadLinks(),                   // deserialize from LocalStorage
  renderLink(link),              // create and return anchor/button DOM element
  renderAll()                    // clear grid and render all links
}
```

**Responsibilities**:
- Persist links as JSON under key `"quickLinks"`
- Validate URLs using `new URL(url)` constructor; catch TypeError for invalid URLs
- Open links in `target="_blank"` with `rel="noopener noreferrer"`
- Provide a small UI form to add new links (label + URL)

---

### SettingsModule

**Purpose**: Centralized panel for user preferences: name, Pomodoro duration.

**Interface**:
```javascript
const SettingsModule = {
  init(),                        // render settings panel, attach listeners
  openPanel(),                   // show settings modal/panel
  closePanel(),                  // hide settings modal/panel
  handleSaveName(name),          // delegate to GreetingModule.setUserName()
  handleSaveDuration(minutes)    // validate int, delegate to TimerModule.setDuration()
}
```

**Responsibilities**:
- Read current values from LocalStorage to pre-fill fields
- Validate Pomodoro duration: integer between 1 and 120 (minutes)
- Immediately apply changes without page reload

---

### ThemeModule

**Purpose**: Light/Dark theme toggle persisted to LocalStorage.

**Interface**:
```javascript
const ThemeModule = {
  init(),           // read saved theme, apply to DOM
  toggleTheme(),    // flip between 'light' and 'dark'
  applyTheme(theme) // set data-theme="light|dark" on <body>
}
```

**Responsibilities**:
- Persist theme under key `"theme"`; default to `"light"` if absent
- Apply theme by setting `document.body.dataset.theme`
- CSS uses `[data-theme="dark"]` selector to override variables

---
## Data Models

### Task

```javascript
/**
 * @typedef {Object} Task
 * @property {string} id         - Unique ID (Date.now().toString())
 * @property {string} text       - Task description
 * @property {boolean} done      - Completion status
 * @property {string} createdAt  - ISO date string
 */
const task = {
  id: "1718500000000",
  text: "Write unit tests",
  done: false,
  createdAt: "2025-06-16T08:00:00.000Z"
};
```

**Validation Rules**:
- `text` must be a non-empty string after trimming whitespace
- `done` defaults to `false` on creation
- `id` is generated as `Date.now().toString()` — unique per session

---

### Link

```javascript
/**
 * @typedef {Object} Link
 * @property {string} id     - Unique ID (Date.now().toString())
 * @property {string} label  - Display name for the button
 * @property {string} url    - Full URL (must be parseable by new URL())
 */
const link = {
  id: "1718500001000",
  label: "GitHub",
  url: "https://github.com"
};
```

**Validation Rules**:
- `label` must be a non-empty string after trimming
- `url` must be parseable by `new URL(url)` — protocols `http:` and `https:` preferred

---

### Settings

```javascript
/**
 * @typedef {Object} Settings
 * @property {string} userName     - User's display name; default "Friend"
 * @property {number} pomoDuration - Timer duration in minutes; default 25; range 1–120
 * @property {string} theme        - "light" or "dark"; default "light"
 */
const settings = {
  userName: "Friend",
  pomoDuration: 25,
  theme: "light"
};
```

---

### LocalStorage Keys

| Key            | Type     | Default   | Description                         |
|----------------|----------|-----------|-------------------------------------|
| `"theme"`      | string   | `"light"` | Active color theme                  |
| `"userName"`   | string   | `"Friend"`| User name for greeting              |
| `"pomoDuration"`| number  | `25`      | Timer duration in minutes           |
| `"todos"`      | JSON string | `"[]"` | Array of Task objects               |
| `"quickLinks"` | JSON string | `"[]"` | Array of Link objects               |

---

## Algorithmic Pseudocode

### Main Initialization

```javascript
// ALGORITHM: init()
// INPUT: none
// OUTPUT: fully rendered dashboard
// PRECONDITIONS: DOM is ready (DOMContentLoaded has fired)
// POSTCONDITIONS: all modules rendered, clock ticking

function init() {
  ThemeModule.init();         // must run first so UI renders in correct theme
  GreetingModule.init();
  TimerModule.init();
  TodoModule.init();
  QuickLinksModule.init();
  SettingsModule.init();
}

document.addEventListener('DOMContentLoaded', init);
```

**Loop Invariant**: Each module's `init()` is idempotent — safe to call once.

---

### Greeting Clock Tick

```javascript
// ALGORITHM: updateClock()
// INPUT: current system time via new Date()
// OUTPUT: updated DOM time/date display
// PRECONDITIONS: clock elements exist in DOM
// POSTCONDITIONS: displayed time matches system clock within ±1 second

function updateClock() {
  const now = new Date();
  const hours = now.getHours();
  const timeStr = formatTime(now);         // "HH:MM:SS"
  const dateStr = formatDate(now);         // "Monday, June 16, 2025"
  const greeting = getGreetingText(hours); // hour-based greeting

  document.getElementById('clock').textContent = timeStr;
  document.getElementById('date').textContent = dateStr;
  document.getElementById('greeting').textContent =
    greeting + ', ' + (loadUserName() || 'Friend') + '!';
}

// Called every 1000ms via setInterval
```

**Preconditions**: DOM elements `#clock`, `#date`, `#greeting` are present.
**Postconditions**: Each call updates display; no state mutation except DOM.

---

### Timer Tick

```javascript
// ALGORITHM: tick()
// INPUT: current remainingSeconds (module-level variable)
// OUTPUT: updated display; alert when done
// PRECONDITIONS: isRunning === true, remainingSeconds > 0
// POSTCONDITIONS: remainingSeconds decremented by 1; or timer stopped at 0

function tick() {
  if (remainingSeconds <= 0) {
    clearInterval(intervalId);
    isRunning = false;
    intervalId = null;
    updateDisplay(0);
    alert("Session complete! Take a break.");
    return;
  }
  remainingSeconds -= 1;
  updateDisplay(remainingSeconds);
}
```

**Loop Invariant**: `remainingSeconds` is non-negative at the start of every `tick()` call.
**Precondition**: `intervalId` is set; timer is running.
**Postcondition**: Either `remainingSeconds` is reduced by 1, or timer is halted and user is notified.

---

### Add Task

```javascript
// ALGORITHM: handleAddTask(text)
// INPUT: text - raw string from input field
// OUTPUT: new task in DOM and LocalStorage, or no-op if invalid
// PRECONDITIONS: text is a string
// POSTCONDITIONS: tasks[] has one more item if text valid; LocalStorage updated

function handleAddTask(text) {
  const trimmed = text.trim();

  // Guard: reject empty input
  if (!validateTask(trimmed)) return;

  const task = createTask(trimmed);  // { id, text, done: false, createdAt }
  tasks.push(task);
  saveTodos();
  renderTask(task);

  // Clear the input field
  document.getElementById('todo-input').value = '';
}
```

**Precondition**: `text` is a string (may be empty).
**Postcondition**: If `text.trim()` is non-empty, `tasks.length` increases by exactly 1 and DOM reflects new item. Otherwise no change.

---

### Validate URL

```javascript
// ALGORITHM: validateLink(label, url)
// INPUT: label string, url string
// OUTPUT: boolean
// PRECONDITIONS: both parameters are strings
// POSTCONDITIONS: returns true only if label non-empty AND url is valid

function validateLink(label, url) {
  if (!label.trim()) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch (e) {
    return false;
  }
}
```

**Precondition**: Inputs are strings.
**Postcondition**: Returns `true` iff `label` is non-empty and `url` is a valid HTTP/HTTPS URL.

---

### formatTime(seconds)

```javascript
// ALGORITHM: formatTime(seconds)
// INPUT: seconds - non-negative integer
// OUTPUT: "MM:SS" string
// PRECONDITIONS: seconds >= 0
// POSTCONDITIONS: output is always 5 characters "MM:SS" with zero-padding

function formatTime(seconds) {
  const mm = Math.floor(seconds / 60).toString().padStart(2, '0');
  const ss = (seconds % 60).toString().padStart(2, '0');
  return mm + ':' + ss;
}
// Example: formatTime(90) === "01:30"
// Example: formatTime(0)  === "00:00"
```

---
## Key Functions with Formal Specifications

### getGreetingText(hour)

```javascript
function getGreetingText(hour) // hour: integer 0-23 → string
```

**Preconditions**:
- `hour` is an integer in range [0, 23]

**Postconditions**:
- Returns `"Good morning"` if `hour` in [5, 11]
- Returns `"Good afternoon"` if `hour` in [12, 17]
- Returns `"Good evening"` if `hour` in [18, 21]
- Returns `"Good night"` if `hour` in [0, 4] or [22, 23]
- Return value is always a non-empty string

**Loop Invariants**: N/A (single conditional expression, no loops)

---

### saveTodos() / loadTodos()

```javascript
function saveTodos(tasks)  // tasks: Task[] → void
function loadTodos()       // void → Task[]
```

**saveTodos Preconditions**:
- `tasks` is an array (may be empty)
- Each element conforms to the Task shape

**saveTodos Postconditions**:
- `localStorage.getItem("todos")` equals `JSON.stringify(tasks)`

**loadTodos Preconditions**:
- `localStorage` is available in the browser

**loadTodos Postconditions**:
- Returns a `Task[]`; returns `[]` if key absent or JSON parse fails
- Never throws — errors are caught and result in empty array

---

### setDuration(minutes)

```javascript
function setDuration(minutes) // minutes: number → void
```

**Preconditions**:
- `minutes` is a finite number
- `1 <= minutes <= 120`

**Postconditions**:
- `pomoDuration` module variable is updated to `minutes`
- `localStorage["pomoDuration"]` reflects new value
- Timer is reset: `remainingSeconds = minutes * 60`
- Display shows updated time `formatTime(minutes * 60)`
- If timer was running, it is stopped first

---

### toggleTheme()

```javascript
function toggleTheme() // void → void
```

**Preconditions**: `document.body` is accessible

**Postconditions**:
- If previous theme was `"light"`, body dataset is `"dark"` and LocalStorage updated
- If previous theme was `"dark"`, body dataset is `"light"` and LocalStorage updated
- Visual change is immediate (no reload required)

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system - essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: formatTime output format

*For any* non-negative integer s in [0, 7199], formatTime(s) always returns a 5-character string matching the pattern ^\d{2}:\d{2}$ with valid zero-padding.

**Validates: Requirements 11.1, 11.4**

---

### Property 2: Greeting text determinism

*For any* integer hour in [0, 23], getGreetingText(hour) always returns the same non-empty string. Specifically "Good morning" for hours 5-11, "Good afternoon" for 12-17, "Good evening" for 18-21, and "Good night" for all other hours. No randomness or side effects.

**Validates: Requirements 2.4, 2.5, 2.6, 2.7**

---

### Property 3: Greeting format composition

*For any* greeting string and any non-empty userName, renderGreeting produces an output string that contains both the greeting and the userName in the format "<greeting>, <userName>!".

**Validates: Requirements 2.8, 2.9**

---

### Property 4: Tasks serialization round-trip

*For any* valid tasks array (including empty), calling saveTodos(tasks) then loadTodos() returns an array that deep-equals the original - no data is lost or mutated during the JSON encode/decode cycle.

**Validates: Requirements 4.3, 4.9, 8.2, 8.3**

---

### Property 5: Links serialization round-trip

*For any* valid links array (including empty), calling saveLinks(links) then loadLinks() returns an array that deep-equals the original - no data is lost or mutated during the JSON encode/decode cycle.

**Validates: Requirements 5.1, 5.5, 8.2, 8.4**

---

### Property 6: Valid task addition grows the list; whitespace tasks are rejected

*For any* non-empty, non-whitespace-only task text and any starting task list, calling handleAddTask(text) increases the list length by exactly 1. For any string composed entirely of whitespace characters, calling handleAddTask(text) leaves the task list length unchanged.

**Validates: Requirements 4.1, 4.2, 9.1, 9.4**

---

### Property 7: Task completion toggle is a round-trip

*For any* task in the list, toggling its completion status twice returns the task to its original done value - handleToggleTask(id) applied twice is the identity operation on the done flag.

**Validates: Requirements 4.4**

---

### Property 8: Task deletion removes exactly one item

*For any* task in the list, calling handleDeleteTask(id) reduces the list length by exactly 1 and the deleted task id no longer appears in loadTodos().

**Validates: Requirements 4.7**

---

### Property 9: Link validation strictness

*For any* label and URL combination, validateLink(label, url) returns true only when the label is non-empty after trimming AND the URL is parseable by new URL() with an http: or https: protocol. For any URL with a non-http/https protocol (e.g., ftp:, javascript:), validateLink returns false.

**Validates: Requirements 5.2, 5.7, 9.2, 9.4**

---

### Property 10: Timer remainingSeconds is non-negative (invariant)

*For any* sequence of tick() calls on a running timer, remainingSeconds is strictly non-increasing and never falls below 0. At the moment remainingSeconds reaches 0, the timer halts rather than decrementing further.

**Validates: Requirements 3.7, 3.8**

---

### Property 11: Timer reset restores full duration

*For any* valid pomoDuration value in [1, 120], calling resetTimer() sets remainingSeconds to exactly pomoDuration * 60, regardless of how many tick() calls have occurred since the last reset.

**Validates: Requirements 3.5**

---

### Property 12: Theme toggle is a round-trip

*For any* starting theme state (light or dark), calling toggleTheme() twice returns the data-theme attribute on body and the LocalStorage value to their original values.

**Validates: Requirements 7.3, 7.5**

---

### Property 13: applyTheme is idempotent

*For any* theme value t, calling applyTheme(t) twice leaves the DOM and LocalStorage in the same state as calling it once - no additional side effects accumulate from repeated application of the same theme.

**Validates: Requirements 7.4, 7.6**

---

### Property 14: Settings pomoDuration validation bounds

*For any* value that is not a finite integer in [1, 120] (including floats, strings, values below 1, values above 120, NaN, and Infinity), setDuration() / handleSaveDuration() rejects the input - pomoDuration in LocalStorage and in memory remains unchanged.

**Validates: Requirements 6.3, 6.4, 9.3, 9.4**

---
## Error Handling

### LocalStorage Unavailable

**Condition**: `localStorage.getItem()` or `setItem()` throws (e.g., private browsing with full storage, storage quota exceeded).

**Response**: Wrap all LocalStorage calls in try/catch. If read fails, use in-memory defaults. If write fails, log a console warning — do not crash.

**Recovery**: App continues functioning; data will not persist for this session.

---

### Invalid JSON in LocalStorage

**Condition**: Stored value is corrupted (e.g., `JSON.parse` throws `SyntaxError`).

**Response**: Return empty array/default value from `loadTodos()` / `loadLinks()`.

**Recovery**: User starts with a clean state; old corrupted data is overwritten on next save.

---

### Invalid URL Submitted

**Condition**: User submits a quick link with malformed URL.

**Response**: `validateLink()` returns `false`; show inline validation message near the form.

**Recovery**: Link is not added; form stays open with user input preserved.

---

### Timer Already Running

**Condition**: User clicks Start when timer is already active.

**Response**: `startTimer()` checks `isRunning`; if `true`, returns immediately with no effect.

**Recovery**: No duplicate intervals created; existing timer continues undisturbed.

---

### Empty Task Submission

**Condition**: User submits empty or whitespace-only text in the to-do input.

**Response**: `validateTask()` returns `false`; `handleAddTask()` returns early.

**Recovery**: No task created; input field is not cleared — user can correct their input.

---

## Testing Strategy

### Unit Testing Approach

Test pure functions in isolation:
- `formatTime(seconds)` — verify "MM:SS" output for boundary values (0, 59, 60, 3599, 3600)
- `getGreetingText(hour)` — verify all four branches (0, 5, 12, 18, 22)
- `validateTask(text)` — verify empty string, whitespace, valid string
- `validateLink(label, url)` — verify empty label, invalid URL, valid HTTP, valid HTTPS, FTP URL (should fail)
- `createTask(text)` — verify shape of returned object

### Property-Based Testing Approach

**Property Test Library**: fast-check

Key properties to verify:

```javascript
// Property 1: formatTime round-trip
// For any non-negative integer seconds in [0, 7199]:
// formatTime(s) always produces a 5-character string matching /^\d{2}:\d{2}$/
fc.assert(fc.property(fc.integer({ min: 0, max: 7199 }), (s) => {
  const result = formatTime(s);
  return result.length === 5 && /^\d{2}:\d{2}$/.test(result);
}));

// Property 2: Task creation integrity
// For any non-empty string text, createTask(text).text === text.trim()
fc.assert(fc.property(fc.string({ minLength: 1 }), (text) => {
  const task = createTask(text);
  return task.text === text && task.done === false && typeof task.id === 'string';
}));

// Property 3: loadTodos after saveTodos is identity
// For any valid tasks array, loadTodos(saveTodos(tasks)) deep-equals tasks
fc.assert(fc.property(fc.array(validTaskArbitrary), (tasks) => {
  saveTodos(tasks);
  const loaded = loadTodos();
  return JSON.stringify(loaded) === JSON.stringify(tasks);
}));
```

### Integration Testing Approach

Manual browser tests for each user flow:
- Add a task → reload page → task persists
- Mark task done → reload → status persists
- Toggle dark mode → reload → dark mode is active
- Set custom name → reload → greeting shows correct name
- Change Pomodoro duration → verify timer resets to new value
- Add quick link → click it → opens correct URL in new tab

---

## Performance Considerations

- **Clock rendering**: `updateClock()` updates only text nodes, not full re-renders — O(1) DOM mutations per tick.
- **Task list rendering**: On bulk operations (e.g., page load), `renderAll()` builds a `DocumentFragment` before appending to the DOM — one reflow instead of N.
- **LocalStorage writes**: Writes occur only on user action (not every clock tick) — minimal I/O.
- **No blocking scripts**: `<script>` tag placed at end of `<body>` to avoid render-blocking.
- **CSS variables for theming**: Theme switch changes only CSS custom properties — no class churn, instant visual update.

---

## Security Considerations

- **XSS via task text**: Task text and link labels are set via `textContent` (not `innerHTML`) — no HTML injection risk.
- **Link injection**: URLs are validated with `new URL()` before storage; `target="_blank"` links include `rel="noopener noreferrer"` to prevent tab-napping.
- **LocalStorage**: Contains no sensitive data (no passwords, no tokens) — only UI preferences and task text. No encryption required.
- **No external requests**: The entire app runs client-side with no fetch/XHR calls — no CSRF or data exfiltration surface.

---

## Dependencies

| Dependency | Version | Purpose |
|------------|---------|---------|
| None — Vanilla JS | — | No runtime dependencies |
| GitHub Pages | — | Static hosting |
| fast-check (dev only) | latest | Property-based testing |

The app has **zero runtime dependencies**. `fast-check` is listed only as an optional dev tool for running property-based tests locally — it is not bundled into the deployed app.
