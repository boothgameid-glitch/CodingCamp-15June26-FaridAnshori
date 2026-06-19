/**
 * Personal Dashboard - app.js
 *
 * Modules are initialized in order by the top-level init() function:
 *   ThemeModule → GreetingModule → TimerModule → TodoModule
 *   → QuickLinksModule → SettingsModule
 *
 * All LocalStorage access is wrapped in try/catch so the app degrades
 * gracefully when storage is unavailable or quota is exceeded.
 */

'use strict';

// =============================================================================
// ThemeModule
// Manages light/dark theme toggle and persistence to LocalStorage.
// Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 8.1
// =============================================================================

const ThemeModule = (() => {
  const STORAGE_KEY = 'theme';
  const VALID_THEMES = ['light', 'dark'];
  let _currentTheme = 'light';

  /**
   * Read saved theme from LocalStorage; fall back to "light" if absent,
   * unrecognized, or storage throws. Apply the theme immediately and wire
   * up the toggle button.
   * Requirement 7.1, 7.2
   */
  function init() {
    let saved = 'light';

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (VALID_THEMES.includes(stored)) {
        saved = stored;
      }
    } catch (e) {
      // Storage unavailable — use default "light"
    }

    applyTheme(saved);

    const btn = document.getElementById('theme-toggle-btn');
    if (btn) {
      btn.addEventListener('click', toggleTheme);
    }
  }

  /**
   * Flip the active theme between "light" and "dark", update the DOM,
   * and persist the new value.
   * Requirement 7.3, 7.5
   */
  function toggleTheme() {
    const next = _currentTheme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    _saveTheme(next);
  }

  /**
   * Set data-theme on <body> to the given theme value ("light" or "dark").
   * Ignores unrecognized values. Idempotent: calling with the same theme
   * produces the same DOM state with no extra side-effects.
   * Requirement 7.4, 7.6
   *
   * @param {string} theme - "light" or "dark"
   */
  function applyTheme(theme) {
    if (!VALID_THEMES.includes(theme)) return;
    _currentTheme = theme;
    document.body.dataset.theme = theme;
  }

  /**
   * Persist the theme to LocalStorage.
   * On write failure, warn the user.
   * Requirement 7.5, 8.1
   *
   * @param {string} theme
   */
  function _saveTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      // TODO: replace with showStorageError() once task 11.1 is implemented
      console.warn('ThemeModule: could not save theme to LocalStorage.', e);
    }
  }

  return { init, toggleTheme, applyTheme };
})();

// =============================================================================
// GreetingModule
// Displays the real-time clock, current date, and a personalized greeting.
// Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 2.11
// =============================================================================

const GreetingModule = (() => {
  const STORAGE_KEY = 'userName';
  const DEFAULT_NAME = 'Friend';
  let _userName = DEFAULT_NAME;
  let _intervalId = null;

  /**
   * Read userName from LocalStorage (default "Friend"), render the greeting,
   * and start the 1-second clock interval.
   * Requirements: 2.1, 2.9
   */
  function init() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored !== null && stored.trim().length > 0) {
        _userName = stored;
      }
    } catch (e) {
      // Storage unavailable — use default "Friend"
    }

    const now = new Date();
    renderGreeting(_userName, now.getHours());

    // Kick off the clock immediately, then tick every second
    updateClock();
    _intervalId = setInterval(updateClock, 1000);
  }

  /**
   * Return the appropriate greeting string for the given hour (0-23).
   * Requirements: 2.4, 2.5, 2.6, 2.7
   *
   * @param {number} hour - Integer in range [0, 23]
   * @returns {string}
   */
  function getGreetingText(hour) {
    if (hour >= 5 && hour <= 11)  return 'Good morning';
    if (hour >= 12 && hour <= 17) return 'Good afternoon';
    if (hour >= 18 && hour <= 21) return 'Good evening';
    return 'Good night';
  }

  /**
   * Update the #clock, #date, and #greeting DOM elements with the current
   * time, date, and personalized greeting text.
   * Called every 1000 ms by the setInterval; also called once directly from init().
   * Requirements: 2.1, 2.2, 2.3, 2.10
   */
  function updateClock() {
    const now = new Date();

    // --- Time: HH:MM:SS (24-hour, zero-padded) ---
    const hh = now.getHours().toString().padStart(2, '0');
    const mm = now.getMinutes().toString().padStart(2, '0');
    const ss = now.getSeconds().toString().padStart(2, '0');
    const timeStr = `${hh}:${mm}:${ss}`;

    // --- Date: Day, Month DD, YYYY (e.g. Monday, June 16, 2025) ---
    const dateStr = now.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    // --- Greeting ---
    const greetingText = getGreetingText(now.getHours());
    const fullGreeting = `${greetingText}, ${_userName}!`;

    // --- DOM updates ---
    const clockEl   = document.getElementById('clock');
    const dateEl    = document.getElementById('date');
    const greetingEl = document.getElementById('greeting');

    if (clockEl)    clockEl.textContent    = timeStr;
    if (dateEl)     dateEl.textContent     = dateStr;
    if (greetingEl) greetingEl.textContent = fullGreeting;
  }

  /**
   * Update the #greeting element with the given name and hour.
   * Also updates the module-level _userName so subsequent ticks stay in sync.
   * Requirements: 2.8, 2.9
   *
   * @param {string} name - Display name for the user
   * @param {number} hour - Current hour (0-23)
   */
  function renderGreeting(name, hour) {
    _userName = name || DEFAULT_NAME;
    const greetingEl = document.getElementById('greeting');
    if (greetingEl) {
      greetingEl.textContent = `${getGreetingText(hour)}, ${_userName}!`;
    }
  }

  /**
   * Persist a new userName to LocalStorage and immediately re-render the greeting.
   * On LocalStorage write failure, warn via console (showStorageError() will
   * replace this once task 11.1 is implemented).
   * Requirements: 2.9, 6.2
   *
   * @param {string} name - New display name
   */
  function setUserName(name) {
    const trimmed = (name || '').trim() || DEFAULT_NAME;
    try {
      localStorage.setItem(STORAGE_KEY, trimmed);
    } catch (e) {
      // TODO: replace with showStorageError() once task 11.1 is implemented
      console.warn('GreetingModule: could not save userName to LocalStorage.', e);
    }
    _userName = trimmed;
    renderGreeting(_userName, new Date().getHours());
  }

  /**
   * Clear the clock interval to prevent memory leaks when the dashboard
   * is torn down.
   * Requirement: 2.11
   */
  function destroy() {
    if (_intervalId !== null) {
      clearInterval(_intervalId);
      _intervalId = null;
    }
  }

  return { init, updateClock, getGreetingText, renderGreeting, setUserName, destroy };
})();

// =============================================================================
// formatTime(seconds) — shared timer display utility
// Converts a non-negative integer number of seconds into a "MM:SS" string.
// Requirements: 11.1, 11.2, 11.3, 11.4, 11.5
// =============================================================================

/**
 * Format a seconds value as a "MM:SS" zero-padded string.
 *
 * Input handling:
 *   - Non-numeric or non-integer input  → returns "00:00" (safe default)
 *   - Negative values                   → clamped to 0
 *   - Values above 7199                 → clamped to 7199
 *
 * @param {number} seconds - Non-negative integer number of seconds
 * @returns {string} Zero-padded "MM:SS" string, e.g. "01:30" for 90 seconds
 *
 * @example
 * formatTime(0)     // "00:00"
 * formatTime(90)    // "01:30"
 * formatTime(-5)    // "00:00"  (clamped to 0)
 * formatTime(7200)  // "119:59" (clamped to 7199)
 * formatTime(NaN)   // "00:00"  (non-numeric safe default)
 * formatTime(1.5)   // "00:00"  (non-integer safe default)
 */
function formatTime(seconds) {
  // Guard: non-numeric or non-integer input → safe default
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || !Number.isInteger(seconds)) {
    return '00:00';
  }

  // Clamp to valid range [0, 7199]
  const clamped = Math.max(0, Math.min(7199, seconds));

  const mm = Math.floor(clamped / 60).toString().padStart(2, '0');
  const ss = (clamped % 60).toString().padStart(2, '0');
  return mm + ':' + ss;
}

// =============================================================================
// TimerModule
// Pomodoro-style countdown timer with configurable duration.
// Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 3.10
// =============================================================================

const TimerModule = (() => {
  const STORAGE_KEY = 'pomoDuration';
  const DEFAULT_DURATION = 25;
  const MIN_DURATION = 1;
  const MAX_DURATION = 60;

  // Module-level state
  let pomoDuration = DEFAULT_DURATION;
  let remainingSeconds = pomoDuration * 60;
  let intervalId = null;
  let isRunning = false;

  /**
   * Load pomoDuration from LocalStorage (default 25), set remainingSeconds,
   * update the display, and wire up Start/Stop/Reset button click listeners.
   * Requirement 3.1
   */
  function init() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored !== null) {
        const parsed = parseInt(stored, 10);
        if (Number.isFinite(parsed) && Number.isInteger(parsed) &&
            parsed >= MIN_DURATION && parsed <= MAX_DURATION) {
          pomoDuration = parsed;
        }
      }
    } catch (e) {
      // Storage unavailable - use default 25 minutes
    }

    remainingSeconds = pomoDuration * 60;
    updateDisplay(remainingSeconds);

    const startBtn = document.getElementById('timer-start');
    const stopBtn  = document.getElementById('timer-stop');
    const resetBtn = document.getElementById('timer-reset');

    if (startBtn) startBtn.addEventListener('click', startTimer);
    if (stopBtn)  stopBtn.addEventListener('click', stopTimer);
    if (resetBtn) resetBtn.addEventListener('click', resetTimer);
  }

  /**
   * Begin the countdown interval if the timer is not already running.
   * If the timer is already running, this call is silently ignored to prevent
   * duplicate intervals.
   * Requirements: 3.2, 3.3
   */
  function startTimer() {
    if (isRunning) return;  // Requirement 3.3: ignore duplicate starts
    isRunning = true;
    intervalId = setInterval(tick, 1000);
  }

  /**
   * Pause the countdown and preserve the current remainingSeconds.
   * If the timer is not running, this call is silently ignored.
   * Requirements: 3.4, 3.5
   */
  function stopTimer() {
    if (!isRunning) return;  // Requirement 3.5: no action when not running
    clearInterval(intervalId);
    intervalId = null;
    isRunning = false;
    // remainingSeconds is preserved (not reset) - Requirement 3.4
  }

  /**
   * Stop the timer (if running) and restore remainingSeconds to pomoDuration * 60.
   * Requirement 3.6
   */
  function resetTimer() {
    stopTimer();
    remainingSeconds = pomoDuration * 60;
    updateDisplay(remainingSeconds);
  }

  /**
   * Called every 1000 ms by the interval.
   * If remainingSeconds has already reached 0, halt and alert.
   * Otherwise decrement by 1 and update the display.
   * Ensures remainingSeconds never goes negative.
   * Requirements: 3.7, 3.8, 3.9, 3.10
   */
  function tick() {
    if (remainingSeconds <= 0) {
      // Already at zero - halt the timer and notify the user
      clearInterval(intervalId);
      intervalId = null;
      isRunning = false;
      updateDisplay(0);
      alert('Session complete! Take a break.');  // Requirement 3.9
      return;
    }

    remainingSeconds -= 1;

    // Guard: ensure non-negative (Requirement 3.10)
    if (remainingSeconds < 0) {
      remainingSeconds = 0;
    }

    updateDisplay(remainingSeconds);

    // If we just hit zero after decrement, halt and alert
    if (remainingSeconds === 0) {
      clearInterval(intervalId);
      intervalId = null;
      isRunning = false;
      alert('Session complete! Take a break.');  // Requirement 3.9
    }
  }

  /**
   * Validate the given minutes value and, if valid, update pomoDuration,
   * persist to LocalStorage, and reset the timer.
   * Valid range: finite integer in [1, 60].
   * Requirements: 3.1, 6.3, 9.3
   *
   * @param {number} minutes - New duration in minutes
   */
  function setDuration(minutes) {
    // Validate: must be a finite integer in [MIN_DURATION, MAX_DURATION]
    if (
      typeof minutes !== 'number' ||
      !Number.isFinite(minutes) ||
      !Number.isInteger(minutes) ||
      minutes < MIN_DURATION ||
      minutes > MAX_DURATION
    ) {
      return;  // Reject invalid input - do not modify state or LocalStorage
    }

    pomoDuration = minutes;

    try {
      localStorage.setItem(STORAGE_KEY, String(pomoDuration));
    } catch (e) {
      // TODO: replace with showStorageError() once task 11.1 is implemented
      console.warn('TimerModule: could not save pomoDuration to LocalStorage.', e);
    }

    resetTimer();
  }

  /**
   * Update the #timer-display element with the formatted time string.
   * Uses the shared formatTime() utility for consistent MM:SS output.
   * Requirements: 3.7, 3.8
   *
   * @param {number} seconds - Remaining seconds to display
   */
  function updateDisplay(seconds) {
    const el = document.getElementById('timer-display');
    if (el) {
      el.textContent = formatTime(seconds);
    }
  }

  return { init, startTimer, stopTimer, resetTimer, tick, setDuration, updateDisplay };
})();
