# Requirements Document

## Introduction

The Personal Dashboard is a single-page web application built with vanilla HTML, CSS, and JavaScript. It serves as a productivity-focused start page providing a real-time greeting with date/time, a configurable Pomodoro focus timer, a persistent to-do list, a quick-links launcher, a settings panel, and a light/dark theme toggle. All user data and preferences are persisted entirely in the browser's Local Storage -- no backend, no build tools, no framework required. The app is deployable as a static site on GitHub Pages.

## Glossary

- **Dashboard**: The single-page web application described in this document.
- **GreetingModule**: The JavaScript module responsible for displaying the real-time clock, date, and personalized greeting.
- **TimerModule**: The JavaScript module responsible for the Pomodoro countdown timer.
- **TodoModule**: The JavaScript module responsible for the to-do list (CRUD operations).
- **QuickLinksModule**: The JavaScript module responsible for the bookmark-style quick-links grid.
- **SettingsModule**: The JavaScript module responsible for the user preferences panel.
- **ThemeModule**: The JavaScript module responsible for the light/dark theme toggle.
- **LocalStorage**: The browser's `window.localStorage` API used for client-side data persistence.
- **Task**: A to-do item with properties `id`, `text`, `done`, and `createdAt`.
- **Link**: A quick-link bookmark with properties `id`, `label`, and `url`.
- **Settings**: User preferences comprising `userName`, `pomoDuration`, and `theme`.
- **pomoDuration**: The Pomodoro timer duration in minutes; valid range is 1-60.
- **Pretty_Printer**: Any function that serializes an in-memory data structure back to its stored representation (e.g., `JSON.stringify`).

---

## Requirements

### Requirement 1: Application Initialization

**User Story:** As a user, I want the dashboard to load all my saved data and apply my preferences immediately when I open it, so that I see a personalized and consistent experience from the first render.

#### Acceptance Criteria

1. WHEN the browser fires `DOMContentLoaded`, THE Dashboard SHALL initialize all modules in the following order: ThemeModule, GreetingModule, TimerModule, TodoModule, QuickLinksModule, SettingsModule.
2. WHEN the Dashboard initializes, THE Dashboard SHALL load all persisted data from LocalStorage before rendering any module.
3. IF LocalStorage is unavailable, throws during read, or any individual LocalStorage key is absent, THEN THE Dashboard SHALL fall back to the following per-module in-memory defaults and continue rendering: ThemeModule defaults to "light", GreetingModule defaults userName to "Friend", TimerModule defaults pomoDuration to 25, TodoModule defaults to an empty task list, QuickLinksModule defaults to an empty links list; all module UI containers SHALL be visible and non-empty in the DOM after initialization.
4. THE Dashboard SHALL consist of exactly three files: `index.html`, `css/style.css`, and `js/app.js`, with no build step required.

---

### Requirement 2: Greeting and Real-Time Clock

**User Story:** As a user, I want to see the current time, date, and a personalized greeting on the dashboard, so that I have an at-a-glance sense of the time and feel welcomed.

#### Acceptance Criteria

1. WHEN the Dashboard initializes, THE GreetingModule SHALL start a clock that updates the displayed time every 1 second via `setInterval`.
2. THE GreetingModule SHALL display the current time formatted as `HH:MM:SS`.
3. THE GreetingModule SHALL display the current date formatted as `Day, Month DD, YYYY` (e.g., `Monday, June 16, 2025`).
4. IF the current hour is in [5, 11], THEN THE GreetingModule SHALL display the greeting "Good morning".
5. IF the current hour is in [12, 17], THEN THE GreetingModule SHALL display the greeting "Good afternoon".
6. IF the current hour is in [18, 21], THEN THE GreetingModule SHALL display the greeting "Good evening".
7. IF the current hour is in [0, 4] or [22, 23], THEN THE GreetingModule SHALL display the greeting "Good night".
8. THE GreetingModule SHALL append the user's name to the greeting in the format "<greeting>, <userName>!".
9. IF no `userName` is stored in LocalStorage, THEN THE GreetingModule SHALL default to "Friend".
10. WHEN the clock ticks and the hour value crosses a greeting boundary (e.g., hour changes from 11 to 12), THE GreetingModule SHALL update the displayed greeting text immediately without a page reload.
11. WHEN the Dashboard is unloaded or destroyed, THE GreetingModule SHALL clear the clock `setInterval` to prevent memory leaks.

---

### Requirement 3: Pomodoro Focus Timer

**User Story:** As a user, I want a configurable countdown timer, so that I can manage focused work sessions using the Pomodoro technique.

#### Acceptance Criteria

1. WHEN the Dashboard initializes, THE TimerModule SHALL load `pomoDuration` from LocalStorage; IF absent, THE TimerModule SHALL default to `25` minutes.
2. WHEN the user clicks Start and the timer is not already running, THE TimerModule SHALL begin counting down from `remainingSeconds` at a rate of one decrement per second using `setInterval`.
3. WHILE the timer is running, WHEN the user clicks Start, THE TimerModule SHALL ignore the action and continue the existing countdown without creating a duplicate interval.
4. WHEN the user clicks Stop and the timer is running, THE TimerModule SHALL pause the countdown and preserve the current `remainingSeconds` value.
5. WHEN the user clicks Stop and the timer is not running, THE TimerModule SHALL take no action.
6. WHEN the user clicks Reset, THE TimerModule SHALL stop the countdown (if running) and restore `remainingSeconds` to `pomoDuration * 60`.
7. WHILE the timer is running, THE TimerModule SHALL display the remaining time in `MM:SS` format, updated each second.
8. WHEN the timer is idle or paused, THE TimerModule SHALL display the current `remainingSeconds` value in `MM:SS` format as a static (non-updating) display.
9. WHEN `remainingSeconds` reaches 0, THE TimerModule SHALL stop the interval, display "00:00", and show a browser alert notifying the user that the session is complete.
10. THE TimerModule SHALL ensure `remainingSeconds` never becomes negative.

---

### Requirement 4: To-Do List

**User Story:** As a user, I want to add, complete, edit, and delete tasks in a persistent to-do list, so that I can track what I need to accomplish throughout my day.

#### Acceptance Criteria

1. WHEN a user submits a non-empty task description (via Enter key or Add button), THE TodoModule SHALL create a new Task object and append it to the task list.
2. WHEN a user submits an empty or whitespace-only task description, THE TodoModule SHALL reject the input and leave the task list unchanged.
3. WHEN a task is added, THE TodoModule SHALL persist the updated tasks array to LocalStorage immediately.
4. WHEN the user toggles a task's completion checkbox, THE TodoModule SHALL flip the task's `done` flag and persist the updated array to LocalStorage.
5. WHEN the user double-clicks a task's text, THE TodoModule SHALL replace the task label with a visible text input field pre-filled with the current task text, enabling inline editing.
6. WHEN the user confirms an edit (via Enter key or focus blur) and the edited text is non-empty after trimming, THE TodoModule SHALL update the task's `text` field and persist the updated array to LocalStorage.
7. WHEN the user confirms an edit and the edited text is empty or whitespace-only after trimming, THE TodoModule SHALL reject the edit and restore the original task text.
8. WHEN the user cancels an edit (via Escape key), THE TodoModule SHALL discard the changes and restore the original task text without modifying LocalStorage.
9. WHEN the user deletes a task, THE TodoModule SHALL remove it from the tasks array, persist the updated array to LocalStorage, and remove its DOM element.
10. IF a task's `done` flag is `true`, THEN THE TodoModule SHALL apply a strikethrough style to that task item.
11. WHEN the Dashboard initializes, THE TodoModule SHALL load all tasks from LocalStorage and render them in the list.
12. IF LocalStorage returns invalid JSON for the "todos" key, THEN THE TodoModule SHALL treat the task list as empty and overwrite the corrupted value on the next save.

---

### Requirement 5: Quick Links

**User Story:** As a user, I want to save and access bookmarks as clickable buttons on the dashboard, so that I can quickly navigate to my most-used websites.

#### Acceptance Criteria

1. WHEN the user submits a quick link with a label of 1-50 non-whitespace characters and a valid HTTP or HTTPS URL (parseable by `new URL()` with a non-empty host), THE QuickLinksModule SHALL create a new Link object and add it to the links grid, provided the total number of saved links does not exceed 20.
2. WHEN the user submits a quick link with an empty label, a label exceeding 50 characters, an invalid URL, a URL with a non-HTTP/HTTPS protocol, or a URL with an empty host, THE QuickLinksModule SHALL reject the submission, display an inline validation message identifying the failing field, and preserve the user's input in the form.
3. WHEN a quick link button is clicked, THE QuickLinksModule SHALL open the link's URL in a new browser tab using `target="_blank"` and `rel="noopener noreferrer"`.
4. WHEN the user removes a quick link, THE QuickLinksModule SHALL remove it from the saved links, persist the updated list to LocalStorage, and remove the corresponding button from the grid.
5. WHEN the Dashboard initializes, THE QuickLinksModule SHALL load all links from LocalStorage and render them in the grid.
6. IF LocalStorage returns invalid JSON for the "quickLinks" key, THEN THE QuickLinksModule SHALL treat the links list as empty and overwrite the corrupted value on the next save.
7. WHEN the user attempts to add a quick link and the saved links list already contains 20 links, THE QuickLinksModule SHALL reject the submission and display an inline message indicating the maximum number of links has been reached.
8. IF a LocalStorage write fails when saving the links list, THEN THE QuickLinksModule SHALL revert the in-memory links list to its pre-save state and display an inline error message to the user.

---

### Requirement 6: Settings Panel

**User Story:** As a user, I want a settings panel where I can update my display name and Pomodoro duration, so that I can personalize the dashboard without reloading the page.

#### Acceptance Criteria

1. WHEN the user opens the settings panel, THE SettingsModule SHALL pre-fill the name and Pomodoro duration fields with the current values loaded from LocalStorage.
2. WHEN the user saves a new display name that is 1-50 non-whitespace-only characters, THE SettingsModule SHALL delegate to GreetingModule to update `userName` in LocalStorage and immediately re-render the greeting.
3. WHEN the user saves a new Pomodoro duration with a valid integer in [1, 60], THE SettingsModule SHALL delegate to TimerModule to update `pomoDuration` in LocalStorage and reset the timer display to show the new duration value in `MM:SS` format.
4. IF the user submits a Pomodoro duration outside the range [1, 60] or a non-integer value, THEN THE SettingsModule SHALL reject the input, display an inline error message specifying the valid range, and not update LocalStorage.
5. IF the user submits a display name that is empty, whitespace-only, or exceeds 50 characters, THEN THE SettingsModule SHALL reject the input, display an inline error message, and not update LocalStorage.
6. WHEN the user closes the settings panel, THE SettingsModule SHALL hide the panel.

---

### Requirement 7: Theme Toggle

**User Story:** As a user, I want to switch between light and dark modes, so that I can use the dashboard comfortably in different lighting conditions.

#### Acceptance Criteria

1. WHEN the Dashboard initializes, THE ThemeModule SHALL read the saved theme from LocalStorage key "theme"; IF absent or unrecognized, THE ThemeModule SHALL default to "light".
2. WHEN the Dashboard initializes, THE ThemeModule SHALL synchronously apply the saved theme by setting `document.body.dataset.theme` before any other module renders, to prevent a flash of the wrong theme.
3. WHEN the user clicks the theme toggle button, THE ThemeModule SHALL switch from "light" to "dark" or from "dark" to "light" synchronously within the same event loop tick.
4. WHEN the theme is applied, THE ThemeModule SHALL set the `data-theme` attribute on `<body>` to either "light" or "dark".
5. WHEN the theme changes, THE ThemeModule SHALL persist the new theme value to LocalStorage key "theme" immediately after updating the DOM.
6. WHEN `applyTheme` is called with the same theme value that is already active, THE ThemeModule SHALL result in the same DOM state and the same LocalStorage value as if it were called once (idempotent: no additional writes or attribute changes accumulate).

---

### Requirement 8: Data Persistence

**User Story:** As a user, I want all my tasks, links, name, timer duration, and theme preference to be saved automatically, so that my data is available every time I open the dashboard.

#### Acceptance Criteria

1. WHEN any user action modifies tasks, links, display name, Pomodoro duration, or theme, THE Dashboard SHALL immediately save the updated value to LocalStorage using the corresponding key ("todos", "quickLinks", "userName", "pomoDuration", or "theme").
2. WHEN the Dashboard initializes, THE Dashboard SHALL load all five LocalStorage keys and apply their values before rendering any module UI.
3. IF a LocalStorage key is absent on load, THEN THE Dashboard SHALL use the defined default value for that key's module (see Requirement 1 defaults) without modifying LocalStorage until the user triggers a save.
4. IF LocalStorage returns an unparseable or structurally invalid value for "todos" or "quickLinks", THEN THE Dashboard SHALL treat the affected data as empty and overwrite the corrupted entry on the next user-triggered save.
5. IF a LocalStorage write operation throws (e.g., quota exceeded), THEN THE Dashboard SHALL display a user-visible warning message indicating data could not be saved, and continue operating with in-memory state without crashing.

---

### Requirement 9: Input Validation

**User Story:** As a developer, I want all user inputs to be validated before being stored or acted upon, so that the application state remains consistent and free of corrupt data.

#### Acceptance Criteria

1. WHEN the user submits a task, THE TodoModule SHALL validate that the task's `text`, after trimming, is a non-empty string of at most 200 characters before creating a Task.
2. WHEN the user submits a quick link, THE QuickLinksModule SHALL validate that the link's `label`, after trimming, is a non-empty string of at most 100 characters AND that its `url` is at most 2048 characters and parseable by `new URL()` with an `http:` or `https:` protocol, before creating a Link.
3. WHEN the user submits a Pomodoro duration, THE SettingsModule SHALL validate that `pomoDuration` is a finite integer in the range [1, 60] before saving.
4. IF any validation fails, THEN THE responsible module SHALL not modify LocalStorage or in-memory state for that input, and SHALL display a visible, field-specific validation message adjacent to the relevant input.

---

### Requirement 10: Security

**User Story:** As a user, I want the dashboard to handle my input safely, so that malicious content in task text or URLs cannot compromise my browser.

#### Acceptance Criteria

1. THE TodoModule SHALL set task text in the DOM using `textContent` (not `innerHTML`), preventing HTML injection.
2. THE QuickLinksModule SHALL set link labels in the DOM using `textContent` (not `innerHTML`), preventing HTML injection.
3. WHEN rendering quick link anchor elements, THE QuickLinksModule SHALL include `rel="noopener noreferrer"` on all `target="_blank"` links.
4. THE Dashboard SHALL make no outbound network requests -- no use of `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, or `navigator.sendBeacon` -- all data remains client-side.
5. WHEN a quick link URL does not start with `http://` or `https://`, THE QuickLinksModule SHALL reject the URL during validation and SHALL NOT render it as a navigable anchor element, preventing `javascript:` URL execution.

---

### Requirement 11: Time Formatting

**User Story:** As a developer, I want a consistent time-formatting utility, so that the timer always displays valid, zero-padded `MM:SS` strings.

#### Acceptance Criteria

1. THE TimerModule's `formatTime` function SHALL accept a non-negative integer number of seconds in the range [0, 7199] and return a string matching the pattern `^\d{2}:\d{2}$`.
2. WHEN `formatTime` is called with `0`, THE TimerModule SHALL return "00:00".
3. WHEN `formatTime` is called with `90`, THE TimerModule SHALL return "01:30".
4. IF `formatTime` is called with a value outside the range [0, 7199], THEN THE TimerModule SHALL clamp the input to the nearest bound before formatting (0 for negative values, 7199 for values above 7199).
5. IF `formatTime` is called with a non-integer or non-numeric value, THEN THE TimerModule SHALL return "00:00" as a safe default.
