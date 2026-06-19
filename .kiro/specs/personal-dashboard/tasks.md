# Implementation Plan: Personal Dashboard

## Overview

Implement a single-page personal dashboard using vanilla HTML, CSS, and JavaScript. The app consists of exactly three files (`index.html`, `css/style.css`, `js/app.js`), requires no build tools or framework, and persists all data via the browser's Local Storage API.

## Tasks

- [x] 1. Set up project structure and HTML skeleton
  - Create `index.html` with semantic markup for all module sections: greeting/clock, timer, to-do list, quick-links grid, settings panel, and theme toggle button
  - Add `<link>` to `css/style.css` and `<script src="js/app.js">` at end of `<body>`
  - Include DOM element IDs referenced in design: `#clock`, `#date`, `#greeting`, `#todo-input`, and container elements for each module
  - Create `css/style.css` as an empty placeholder file
  - Create `js/app.js` as an empty placeholder file
  - _Requirements: 1.4_

- [x] 2. Implement ThemeModule and CSS theming
  - [x] 2.1 Implement ThemeModule in `js/app.js`
    - Write `ThemeModule` object with `init()`, `toggleTheme()`, and `applyTheme(theme)` methods
    - `init()` reads `"theme"` from LocalStorage; defaults to `"light"` if absent or unrecognized
    - `applyTheme(theme)` sets `document.body.dataset.theme` to `"light"` or `"dark"`
    - `toggleTheme()` flips the current theme and calls `applyTheme()` then persists to LocalStorage key `"theme"`
    - Wrap all LocalStorage calls in try/catch; on write failure display a warning
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 8.1_

  - [ ]* 2.2 Write property tests for ThemeModule
    - **Property 12: Theme toggle is a round-trip** - toggleTheme() twice restores original data-theme and LocalStorage value
    - **Property 13: applyTheme is idempotent** - calling applyTheme(t) twice leaves DOM and LocalStorage identical to calling it once
    - **Validates: Requirements 7.3, 7.5, 7.4, 7.6**
    - Use fast-check; mock `document.body.dataset` and `localStorage` for isolation

  - [x] 2.3 Add CSS variables and theme styles to `css/style.css`
    - Define CSS custom properties under `:root` for light theme (background, text, accent colors)
    - Override variables under `[data-theme="dark"]` selector on `body`
    - Style all module sections using the CSS variables so theme switching applies instantly
    - _Requirements: 7.4_

- [x] 3. Implement GreetingModule
  - [x] 3.1 Implement GreetingModule in `js/app.js`
    - Write `GreetingModule` object with `init()`, `updateClock()`, `getGreetingText(hour)`, `renderGreeting(name, hour)`, and `setUserName(name)` methods
    - `init()` reads `userName` from LocalStorage (default `"Friend"`), calls `renderGreeting()`, and starts a `setInterval` calling `updateClock()` every 1000 ms; store the interval ID for cleanup
    - `getGreetingText(hour)`: return `"Good morning"` for hours 5-11, `"Good afternoon"` for 12-17, `"Good evening"` for 18-21, `"Good night"` for all other hours
    - `updateClock()` formats time as `HH:MM:SS` and date as `Day, Month DD, YYYY`, then updates `#clock`, `#date`, and `#greeting` via `textContent`
    - `setUserName(name)` saves to LocalStorage key `"userName"` and re-renders greeting
    - Expose a `destroy()` method that clears the interval to prevent memory leaks
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 2.11_

  - [ ]* 3.2 Write property tests for GreetingModule
    - **Property 2: Greeting text determinism** - for any integer hour in [0, 23], `getGreetingText(hour)` always returns the same non-empty string with correct mapping
    - **Property 3: Greeting format composition** - for any greeting string and non-empty userName, the rendered output contains both in the format `"<greeting>, <userName>!"`
    - **Validates: Requirements 2.4, 2.5, 2.6, 2.7, 2.8, 2.9**
    - Use fast-check with `fc.integer({ min: 0, max: 23 })` for hours and `fc.string({ minLength: 1 })` for names

- [x] 4. Implement TimerModule and formatTime utility
  - [x] 4.1 Implement `formatTime(seconds)` utility in `js/app.js`
    - Write pure function `formatTime(seconds)` that accepts a non-negative integer and returns a `"MM:SS"` string
    - Clamp input: values below 0 map to 0; values above 7199 map to 7199
    - For non-integer or non-numeric input, return `"00:00"` as safe default
    - Use `Math.floor(seconds / 60).toString().padStart(2, '0')` for minutes and `(seconds % 60).toString().padStart(2, '0')` for seconds
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5_

  - [ ]* 4.2 Write property test for formatTime
    - **Property 1: formatTime output format** - for any integer s in [0, 7199], `formatTime(s)` returns a 5-character string matching `^\d{2}:\d{2}$`
    - **Validates: Requirements 11.1, 11.4**
    - Use `fc.integer({ min: 0, max: 7199 })`; assert `result.length === 5 && /^\d{2}:\d{2}$/.test(result)`

  - [x] 4.3 Implement TimerModule in `js/app.js`
    - Write `TimerModule` object with `init()`, `startTimer()`, `stopTimer()`, `resetTimer()`, `tick()`, `setDuration(minutes)`, and `updateDisplay(seconds)` methods
    - Module-level state: `let remainingSeconds`, `let intervalId = null`, `let isRunning = false`
    - `init()` loads `pomoDuration` from LocalStorage (default 25), sets `remainingSeconds = pomoDuration * 60`, calls `updateDisplay()`; attaches click listeners to Start, Stop, and Reset buttons
    - `startTimer()`: if `isRunning`, return early; otherwise set `isRunning = true`, create `setInterval(tick, 1000)`
    - `stopTimer()`: if not running, return early; clear interval, set `isRunning = false`, preserve `remainingSeconds`
    - `resetTimer()`: call `stopTimer()`, restore `remainingSeconds = pomoDuration * 60`, call `updateDisplay()`
    - `tick()`: if `remainingSeconds <= 0`, halt and alert; otherwise decrement and update display; ensure `remainingSeconds` never goes negative
    - `setDuration(minutes)`: validate finite integer in [1, 60], update `pomoDuration`, save to LocalStorage, call `resetTimer()`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 3.10_

  - [ ]* 4.4 Write property tests for TimerModule
    - **Property 10: Timer remainingSeconds is non-negative** - for any sequence of tick() calls, remainingSeconds never falls below 0
    - **Property 11: Timer reset restores full duration** - for any valid pomoDuration in [1, 60], resetTimer() sets remainingSeconds to exactly pomoDuration * 60
    - **Property 14: Settings pomoDuration validation bounds** - any value not a finite integer in [1, 60] (including floats, values below 1, values above 60, NaN, and Infinity) is rejected by setDuration()
    - **Validates: Requirements 3.5, 3.7, 3.10, 6.3, 6.4, 9.3**

- [-] 5. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. Implement TodoModule
  - [ ] 6.1 Implement TodoModule data layer in `js/app.js`
    - Write `saveTodos(tasks)` and `loadTodos()` functions
    - `saveTodos(tasks)`: wrap `localStorage.setItem("todos", JSON.stringify(tasks))` in try/catch; on failure display user-visible warning and do not crash
    - `loadTodos()`: wrap `localStorage.getItem("todos")` + `JSON.parse` in try/catch; return `[]` on missing key or parse error
    - Write `createTask(text)`: returns `{ id: Date.now().toString(), text, done: false, createdAt: new Date().toISOString() }`
    - Write `validateTask(text)`: returns true if trimmed text is a non-empty string of at most 200 characters
    - Module-level state: `let tasks = []`
    - _Requirements: 4.3, 4.9, 4.11, 4.12, 8.1, 8.2, 8.3, 8.4, 8.5, 9.1_

  - [ ]* 6.2 Write property test for TodoModule data layer
    - **Property 4: Tasks serialization round-trip** - for any valid tasks array, `saveTodos(tasks)` then `loadTodos()` returns a deep-equal array
    - **Property 6: Valid task addition grows the list** - handleAddTask with non-empty text increases list length by exactly 1; whitespace-only input leaves list unchanged
    - **Validates: Requirements 4.1, 4.2, 4.3, 4.9, 8.2, 8.3, 9.1**
    - Use `fc.array(validTaskArbitrary)` for the round-trip test

  - [~] 6.3 Implement TodoModule CRUD and rendering in `js/app.js`
    - Write `TodoModule` object with `init()`, `handleAddTask(text)`, `handleToggleTask(id)`, `handleEditTask(id, newText)`, `handleDeleteTask(id)`, `renderTask(task)`, and `renderAll()` methods
    - `init()`: call `loadTodos()`, store in `tasks`, call `renderAll()`, attach listener to todo input (Enter key and Add button)
    - `handleAddTask(text)`: trim input, validate with `validateTask()`; if invalid, return early; otherwise call `createTask()`, push to `tasks`, call `saveTodos()`, call `renderTask()`, clear input
    - `handleToggleTask(id)`: find task by id, flip `done`, call `saveTodos()`, update that task's DOM element strikethrough style
    - `handleDeleteTask(id)`: filter task from `tasks`, call `saveTodos()`, remove its DOM element
    - `handleEditTask(id, newText)`: validate trimmed newText (non-empty, at most 200 chars); if valid update `text` and call `saveTodos()`; if invalid restore original text
    - `renderTask(task)`: create DOM element using `textContent` (not `innerHTML`); attach double-click for inline edit, Escape key to cancel edit, checkbox for toggle, delete button; apply strikethrough if `done`
    - `renderAll()`: clear list container, build `DocumentFragment`, append all rendered tasks at once
    - Inline edit flow: double-click replaces label with `<input>` pre-filled with current text; Enter/blur confirms; Escape cancels
    - _Requirements: 4.1, 4.2, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 4.10, 4.11, 9.1, 9.4, 10.1_

  - [ ]* 6.4 Write property tests for TodoModule operations
    - **Property 7: Task completion toggle is a round-trip** - handleToggleTask(id) applied twice returns the task to its original done value
    - **Property 8: Task deletion removes exactly one item** - handleDeleteTask(id) reduces list length by exactly 1 and the id no longer appears in loadTodos()
    - **Validates: Requirements 4.4, 4.7**

- [ ] 7. Implement QuickLinksModule
  - [~] 7.1 Implement QuickLinksModule data layer in `js/app.js`
    - Write `saveLinks(links)` and `loadLinks()` functions
    - `saveLinks(links)`: wrap `localStorage.setItem("quickLinks", JSON.stringify(links))` in try/catch; on write failure revert in-memory links to pre-save state and display inline error
    - `loadLinks()`: wrap `localStorage.getItem("quickLinks")` + `JSON.parse` in try/catch; return `[]` on missing key or parse error
    - Write `createLink(label, url)`: returns `{ id: Date.now().toString(), label, url }`
    - Write `validateLink(label, url)`: label non-empty after trimming and at most 100 characters; url at most 2048 characters, parseable by `new URL()` with `http:` or `https:` protocol and a non-empty host; return false for any non-http/https protocol including `javascript:`
    - Module-level state: `let links = []`
    - _Requirements: 5.1, 5.2, 5.5, 5.6, 5.8, 8.1, 8.4, 9.2, 10.5_

  - [ ]* 7.2 Write property test for QuickLinksModule data layer
    - **Property 5: Links serialization round-trip** - for any valid links array, `saveLinks(links)` then `loadLinks()` returns a deep-equal array
    - **Property 9: Link validation strictness** - validateLink returns true only when label is non-empty (at most 100 chars) and URL is valid http/https with a non-empty host; returns false for any non-http/https protocol
    - **Validates: Requirements 5.1, 5.2, 5.5, 8.2, 8.4, 9.2**

  - [~] 7.3 Implement QuickLinksModule CRUD and rendering in `js/app.js`
    - Write `QuickLinksModule` object with `init()`, `handleAddLink(label, url)`, `handleRemoveLink(id)`, `renderLink(link)`, and `renderAll()` methods
    - `init()`: call `loadLinks()`, store in `links`, call `renderAll()`, attach submit listener to the add-link form
    - `handleAddLink(label, url)`: validate with `validateLink()`; if invalid display field-specific inline validation message and preserve user input; if valid and `links.length >= 20` show max-links message; otherwise call `createLink()`, push to `links`, call `saveLinks()`, call `renderLink()`, clear form
    - `handleRemoveLink(id)`: snapshot pre-save state, filter from `links`, call `saveLinks()` (revert on failure), remove DOM element
    - `renderLink(link)`: create anchor element with `href`, `target="_blank"`, `rel="noopener noreferrer"`; set label via `textContent`; add remove button; only render URLs with http/https protocol
    - `renderAll()`: clear grid container, build `DocumentFragment`, append all rendered links
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.7, 5.8, 9.2, 9.4, 10.2, 10.3, 10.5_

- [~] 8. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Implement SettingsModule
  - [~] 9.1 Implement SettingsModule in `js/app.js`
    - Write `SettingsModule` object with `init()`, `openPanel()`, `closePanel()`, `handleSaveName(name)`, and `handleSaveDuration(minutes)` methods
    - `init()`: attach click listener to settings button to call `openPanel()`; attach close button listener; attach save form listener
    - `openPanel()`: show settings panel; pre-fill name field from LocalStorage `"userName"` and duration field from LocalStorage `"pomoDuration"`
    - `closePanel()`: hide settings panel
    - `handleSaveName(name)`: validate name is 1-50 non-whitespace-only characters; if invalid display inline error and do not save; if valid delegate to `GreetingModule.setUserName(name)`
    - `handleSaveDuration(minutes)`: validate that value is a finite integer in [1, 60]; if invalid display inline error specifying valid range [1, 60] and do not save; if valid delegate to `TimerModule.setDuration(minutes)`
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 9.3, 9.4_

- [ ] 10. Wire modules together and finalize initialization
  - [~] 10.1 Implement main `init()` function and DOMContentLoaded listener
    - Write top-level `init()` function that calls modules in order: `ThemeModule.init()`, `GreetingModule.init()`, `TimerModule.init()`, `TodoModule.init()`, `QuickLinksModule.init()`, `SettingsModule.init()`
    - Wrap the entire `init()` body in a try/catch; on catastrophic failure log error and keep UI containers visible
    - Register `document.addEventListener('DOMContentLoaded', init)`
    - Ensure LocalStorage fallbacks are applied before any module renders (all modules must handle missing keys gracefully)
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

  - [~] 10.2 Apply layout and responsive styles in `css/style.css`
    - Style all module containers (greeting section, timer section, todo section, quick-links grid, settings panel overlay)
    - Apply strikethrough style for completed tasks: `text-decoration: line-through`
    - Style settings panel as a modal/overlay, hidden by default
    - Ensure the layout is usable on desktop viewport sizes
    - _Requirements: 4.10, 6.1_

- [ ] 11. Implement shared error handling for LocalStorage write failures
  - [~] 11.1 Add user-visible warning for LocalStorage write failures
    - Create a shared `showStorageError(message)` utility function that displays a dismissible warning banner in the DOM
    - Wire `showStorageError` into `saveTodos()`, `saveLinks()`, `ThemeModule`, `GreetingModule.setUserName()`, and `TimerModule.setDuration()` on write failure
    - On write failure each module must revert in-memory state to its pre-write snapshot before displaying the error
    - _Requirements: 5.8, 8.5, 1.3_

- [~] 12. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- All property tests require fast-check installed as a dev dependency (`npm install --save-dev fast-check`) -- the library is NOT bundled into the deployed app
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at natural breakpoints
- Property tests validate universal correctness properties; unit tests validate specific examples and edge cases
- The entire app is three files only -- no bundler, no framework, no build step
- The valid range for `pomoDuration` is [1, 60] minutes (Requirements 6.3, 9.3); Property 14 and `setDuration()` enforce this bound
- Link label maximum length is 100 characters (Requirement 9.2); `validateLink()` enforces this limit

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1", "2.3"] },
    { "id": 2, "tasks": ["2.2", "3.1"] },
    { "id": 3, "tasks": ["3.2", "4.1"] },
    { "id": 4, "tasks": ["4.2", "4.3"] },
    { "id": 5, "tasks": ["4.4", "6.1"] },
    { "id": 6, "tasks": ["6.2", "6.3", "7.1"] },
    { "id": 7, "tasks": ["6.4", "7.2", "7.3"] },
    { "id": 8, "tasks": ["9.1"] },
    { "id": 9, "tasks": ["10.1", "10.2"] },
    { "id": 10, "tasks": ["11.1"] }
  ]
}
```
