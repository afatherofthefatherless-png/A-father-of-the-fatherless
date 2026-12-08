/* Reading-streak date logic. Safe to load in the browser and in Node tests.
   UK calendar days use Europe/London, including GMT/BST. */
(function (root) {
  'use strict';

  var UK_TZ = 'Europe/London';
  var STORAGE_KEY = 'bd.readingStreak.v1';
  var PROGRESS_KEY = 'biblia-dyslexia-reading-progress.v1';

  function ukDate(date) {
    date = date || new Date();
    var parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: UK_TZ,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(date);
    var map = {};
    parts.forEach(function (p) { map[p.type] = p.value; });
    return map.year + '-' + map.month + '-' + map.day;
  }

  function formatUkLong(dateStr) {
    if (!dateStr) return '';
    var p = String(dateStr).split('-');
    if (p.length !== 3) return String(dateStr);
    var months = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];
    var month = months[Number(p[1]) - 1];
    if (!month) return String(dateStr);
    return String(Number(p[2])) + ' ' + month + ' ' + p[0];
  }

  function addCalendarDays(dateStr, n) {
    var p = String(dateStr).split('-').map(Number);
    /* Noon UTC is 12:00 GMT or 13:00 BST, so it stays on the same London date. */
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n, 12, 0, 0));
    return ukDate(d);
  }

  function dayDiff(from, to) {
    var a = String(from).split('-').map(Number);
    var b = String(to).split('-').map(Number);
    var ms = Date.UTC(b[0], b[1] - 1, b[2]) - Date.UTC(a[0], a[1] - 1, a[2]);
    return Math.round(ms / 86400000);
  }

  function uniqueSorted(list) {
    var seen = Object.create(null);
    var out = [];
    (list || []).forEach(function (item) {
      if (item && !seen[item]) {
        seen[item] = 1;
        out.push(item);
      }
    });
    out.sort();
    return out;
  }

  function emptyState() {
    return {
      current: 0,
      startDate: null,
      lastDate: null,
      best: 0,
      bestStart: null,
      lastStreak: 0,
      dates: [],
      chapterSnapshot: null
    };
  }

  function longestRun(dates) {
    if (!dates.length) return { length: 0, start: null, end: null };
    var best = 1, bestStart = dates[0], bestEnd = dates[0];
    var cur = 1, curStart = dates[0];
    for (var i = 1; i < dates.length; i++) {
      if (dayDiff(dates[i - 1], dates[i]) === 1) {
        cur += 1;
      } else {
        cur = 1;
        curStart = dates[i];
      }
      if (cur > best) {
        best = cur;
        bestStart = curStart;
        bestEnd = dates[i];
      }
    }
    return { length: best, start: bestStart, end: bestEnd };
  }

  function trailingRun(dates) {
    if (!dates.length) return { length: 0, start: null, end: null };
    var endIdx = dates.length - 1;
    var startIdx = endIdx;
    for (var i = dates.length - 2; i >= 0; i--) {
      if (dayDiff(dates[i], dates[i + 1]) === 1) startIdx = i;
      else break;
    }
    return {
      length: endIdx - startIdx + 1,
      start: dates[startIdx],
      end: dates[endIdx]
    };
  }

  function computeFromDates(dates, today) {
    dates = uniqueSorted(dates);
    var state = emptyState();
    state.dates = dates;
    if (!dates.length) return state;

    var best = longestRun(dates);
    state.best = best.length;
    state.bestStart = best.start;

    var run = trailingRun(dates);
    var gap = dayDiff(run.end, today);
    /* gap 0 = already counted today; gap 1 = yesterday still counts until midnight. */
    if (gap === 0 || gap === 1) {
      state.current = run.length;
      state.startDate = run.start;
      state.lastDate = run.end;
      state.lastStreak = 0;
    } else {
      state.current = 0;
      state.startDate = null;
      state.lastDate = run.end;
      state.lastStreak = run.length;
    }
    return state;
  }

  function addActiveDate(dates, day) {
    return uniqueSorted((dates || []).concat([day]));
  }

  function daysLabel(n) {
    n = Number(n) || 0;
    return n === 1 ? '1 day' : n + ' days';
  }

  function encouragement(n) {
    n = Number(n) || 0;
    if (n <= 0) return '';
    if (n === 1) {
      return "You've recorded reading progress on 1 day in a row. Well done. Keep up the good work.";
    }
    return "You've recorded reading progress on " + n + " days in a row. Well done. Keep up the good work.";
  }

  /* First snapshot of existing marks must not count as today's reading. */
  function detectNewMarks(previousSnapshot, currentChapters) {
    var current = uniqueSorted(currentChapters || []);
    if (!previousSnapshot) return { added: false, snapshot: current };
    var seen = Object.create(null);
    previousSnapshot.forEach(function (key) { seen[key] = 1; });
    var added = current.some(function (key) { return !seen[key]; });
    return { added: added, snapshot: current };
  }

  var api = {
    UK_TZ: UK_TZ,
    STORAGE_KEY: STORAGE_KEY,
    PROGRESS_KEY: PROGRESS_KEY,
    ukDate: ukDate,
    formatUkLong: formatUkLong,
    addCalendarDays: addCalendarDays,
    dayDiff: dayDiff,
    uniqueSorted: uniqueSorted,
    emptyState: emptyState,
    computeFromDates: computeFromDates,
    addActiveDate: addActiveDate,
    daysLabel: daysLabel,
    encouragement: encouragement,
    detectNewMarks: detectNewMarks
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BDStreakLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
