/* Reading streak for the tracker test copy.
   Reuses the existing Firebase Auth session from reading-progress.js.
   Does not add a sign-in button. Does not write tracker marks or
   users/<uid>/reading-progress. */
(function () {
  'use strict';

  var Lib = window.BDStreakLib;
  if (!Lib) return;

  var FB_SDK = 'https://www.gstatic.com/firebasejs/10.14.1/';
  var FB_CONFIG = {
    apiKey: 'AIzaSyDksavCzA6nFsz0xjSK1ywkq7ThMifjlAs',
    authDomain: 'biblia-dyslexia-test.firebaseapp.com',
    databaseURL: 'https://biblia-dyslexia-test-default-rtdb.europe-west1.firebasedatabase.app',
    projectId: 'biblia-dyslexia-test',
    storageBucket: 'biblia-dyslexia-test.firebasestorage.app',
    messagingSenderId: '188789633144',
    appId: '1:188789633144:web:2988c9482981039dd5bd8d'
  };

  var nowFn = function () { return new Date(); };
  var forcedSignedIn = null;
  var skipCloud = false;
  var bootTest = window.__BD_STREAK_TEST || null;
  if (bootTest) {
    if (bootTest.now) {
      var bootNow = bootTest.now instanceof Date ? bootTest.now : new Date(bootTest.now);
      nowFn = function () { return new Date(bootNow.getTime()); };
    }
    if (typeof bootTest.signedIn === 'boolean') forcedSignedIn = bootTest.signedIn;
    if (bootTest.skipCloud) skipCloud = true;
    if (Array.isArray(bootTest.dates)) {
      try {
        localStorage.setItem(Lib.STORAGE_KEY, JSON.stringify({
          dates: bootTest.dates,
          chapterSnapshot: bootTest.chapterSnapshot || []
        }));
      } catch (e) {}
    }
  }
  var fbUser = null;
  var fbReady = null;
  var cloudBlocked = false;
  var saveTimer = null;
  var cloudMerged = false;   /* no streak cloud write until this sign-in's cloud copy has been read */
  var cloudReadOk = false;   /* the last cloud read of the streak succeeded (missing node counts as ok) */
  var paintTestTimer = null;
  var memoryState = Lib.emptyState();
  var storageOK = true;

  var FLAME_SVG =
    '<svg class="bd-streak-flame" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 3c-1.8 3.2-5 5.8-5 10a5 5 0 0 0 10 0c0-2.4-1.1-4.4-2.2-6.2.4 1.6.2 3.1-.6 4.2C13.6 8.6 12.8 6.2 12 3z"/>' +
      '<path d="M12 14.5c-1.1 0-2 .9-2 2.2 0 1.4.9 2.3 2 2.3s2-.9 2-2.3c0-1-.5-1.7-1.2-2.1"/>' +
    '</svg>';

  function todayUK() { return Lib.ukDate(nowFn()); }

  function isSignedIn() {
    if (forcedSignedIn === true) return true;
    if (forcedSignedIn === false) return false;
    return !!(fbUser && fbUser.uid);
  }

  function readProgressChapters() {
    try {
      var raw = localStorage.getItem(Lib.PROGRESS_KEY);
      if (!raw) return [];
      var data = JSON.parse(raw);
      return (data && Array.isArray(data.chapters)) ? data.chapters.slice() : [];
    } catch (e) {
      return [];
    }
  }

  function loadLocal() {
    try {
      var raw = localStorage.getItem(Lib.STORAGE_KEY);
      storageOK = true;
      if (!raw) return Lib.emptyState();
      var data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return Lib.emptyState();
      var state = Lib.computeFromDates(data.dates || [], todayUK());
      state.chapterSnapshot = Array.isArray(data.chapterSnapshot) ? data.chapterSnapshot.slice() : null;
      return state;
    } catch (e) {
      storageOK = false;
      return memoryState.dates ? Lib.computeFromDates(memoryState.dates, todayUK()) : Lib.emptyState();
    }
  }

  function persistable(state) {
    return {
      current: state.current,
      startDate: state.startDate,
      lastDate: state.lastDate,
      best: state.best,
      bestStart: state.bestStart,
      lastStreak: state.lastStreak,
      dates: state.dates || [],
      chapterSnapshot: state.chapterSnapshot,
      saved: new Date().toISOString()
    };
  }

  function saveLocal(state) {
    memoryState = state;
    if (!storageOK && forcedSignedIn === null) {
      /* still try; may recover */
    }
    try {
      localStorage.setItem(Lib.STORAGE_KEY, JSON.stringify(persistable(state)));
      storageOK = true;
    } catch (e) {
      storageOK = false;
    }
  }

  function mergeStates(local, cloud) {
    var dates = Lib.uniqueSorted([].concat(local.dates || [], (cloud && cloud.dates) || []));
    var state = Lib.computeFromDates(dates, todayUK());
    state.chapterSnapshot = local.chapterSnapshot || (cloud && cloud.chapterSnapshot) || null;
    if ((cloud && cloud.best) > state.best) {
      state.best = cloud.best;
      state.bestStart = cloud.bestStart || state.bestStart;
    }
    if (local.best > state.best) {
      state.best = local.best;
      state.bestStart = local.bestStart || state.bestStart;
    }
    return state;
  }

  function applyMarks(state) {
    var found = Lib.detectNewMarks(state.chapterSnapshot, readProgressChapters());
    state.chapterSnapshot = found.snapshot;
    if (found.added && isSignedIn()) {
      state = mergeStates(
        { dates: Lib.addActiveDate(state.dates, todayUK()), chapterSnapshot: found.snapshot, best: state.best, bestStart: state.bestStart },
        null
      );
      state.chapterSnapshot = found.snapshot;
    }
    return state;
  }

  function refresh(options) {
    options = options || {};
    var state = loadLocal();
    state = applyMarks(state);
    /* Recompute against "today" so yesterday stays alive until midnight. */
    var snap = state.chapterSnapshot;
    var best = state.best;
    var bestStart = state.bestStart;
    state = Lib.computeFromDates(state.dates, todayUK());
    state.chapterSnapshot = snap;
    if (best > state.best) {
      state.best = best;
      state.bestStart = bestStart;
    }
    if (!isSignedIn()) {
      /* Signed-out display is always 0; keep stored dates for when they sign in. */
      paint(state);
      return state;
    }
    saveLocal(state);
    if (!options.skipCloudWrite) scheduleCloudSave(state);
    paint(state);
    return state;
  }

  function paintAccountForTest() {
    if (forcedSignedIn !== true && forcedSignedIn !== false) return;
    Array.prototype.forEach.call(document.querySelectorAll('.reader-account-btn'), function (btn) {
      var on = forcedSignedIn === true;
      var label = on ? 'Signed in' : 'Signed out';
      if (btn.textContent !== label) btn.textContent = label;
      btn.classList.toggle('rp-signed-in', on);
      btn.classList.toggle('rp-signed-out', !on);
      btn.setAttribute('aria-label', on ? 'Signed in. Tap to sign out of this device.' : 'Signed out. Tap to sign in.');
    });
  }

  function paint(state) {
    var signedIn = isSignedIn();
    var shown = signedIn ? (state.current || 0) : 0;
    paintAccountForTest();
    var btn = document.getElementById('bd-reading-streak');
    if (!btn) return;
    var label = Lib.daysLabel(shown);
    var text = btn.querySelector('.bd-streak-label');
    if (text) text.textContent = label;
    var aria;
    if (!signedIn) {
      aria = 'Reading streak, 0 days. Sign in with the existing Sign in button to keep a reading streak.';
    } else if (shown === 0) {
      aria = 'Reading streak, 0 days. Mark a chapter as read in the tracker to start a streak.';
    } else {
      aria = 'Reading streak, ' + label + '. Tap for details.';
    }
    btn.setAttribute('aria-label', aria);
  }

  function mount() {
    var row = document.querySelector('header.top .row');
    if (!row) return;
    if (document.getElementById('bd-reading-streak')) return;
    var slot = document.createElement('div');
    slot.className = 'bd-streak-slot';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'bd-reading-streak';
    btn.className = 'bd-streak-btn';
    btn.innerHTML = FLAME_SVG + '<span class="bd-streak-label">0 days</span>';
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      openPopup();
    });
    slot.appendChild(btn);
    var h1 = row.querySelector('h1');
    if (h1 && h1.nextSibling) row.insertBefore(slot, h1.nextSibling);
    else if (h1) row.appendChild(slot);
    else row.insertBefore(slot, row.firstChild);
    paint(memoryState.dates ? Lib.computeFromDates(memoryState.dates, todayUK()) : loadLocal());
    paintAccountForTest();
  }

  function closePopup() {
    var box = document.getElementById('bd-streak-popup');
    if (!box) return;
    box.remove();
    document.removeEventListener('keydown', onEscape, true);
    var btn = document.getElementById('bd-reading-streak');
    if (btn) btn.focus();
  }

  function onEscape(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closePopup();
    }
  }

  function openPopup() {
    closePopup();
    var state = isSignedIn() ? refresh({ skipCloudWrite: true }) : loadLocal();
    var signedIn = isSignedIn();
    var shown = signedIn ? (state.current || 0) : 0;
    var backdrop = document.createElement('div');
    backdrop.id = 'bd-streak-popup';
    backdrop.className = 'bd-streak-backdrop';
    backdrop.setAttribute('role', 'presentation');
    var dialog = document.createElement('div');
    dialog.className = 'bd-streak-dialog';
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'bd-streak-title');
    var lines = [];
    lines.push('<button type="button" class="bd-streak-close" aria-label="Close">×</button>');
    lines.push('<h2 id="bd-streak-title">Reading streak</h2>');
    if (!signedIn) {
      lines.push('<p>Current streak: ' + Lib.daysLabel(0) + '.</p>');
      lines.push('<p class="bd-streak-note">Sign in with the Sign in button on this page to keep a reading streak that follows you across devices.</p>');
    } else {
      lines.push('<p>Current streak: ' + Lib.daysLabel(shown) + '.</p>');
      lines.push('<p>Best streak: ' + Lib.daysLabel(state.best || 0) + '.</p>');
      if (shown > 0 && state.startDate) {
        lines.push('<p>This streak began on ' + Lib.formatUkLong(state.startDate) + '.</p>');
      } else if (!shown && state.lastStreak) {
        lines.push('<p class="bd-streak-note">A missed day ended a streak of ' + Lib.daysLabel(state.lastStreak) + '.</p>');
      }
      var line = Lib.encouragement(shown);
      if (line) lines.push('<p>' + line + '</p>');
      else lines.push('<p class="bd-streak-note">Mark a chapter as read in the tracker on a UK day to count it.</p>');
      if (cloudBlocked) {
        lines.push('<p class="bd-streak-note">The shared copy could not be saved yet, so this streak is kept on this device for now.</p>');
      }
    }
    dialog.innerHTML = lines.join('');
    backdrop.appendChild(dialog);
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closePopup();
    });
    dialog.querySelector('.bd-streak-close').addEventListener('click', function (e) {
      e.preventDefault();
      closePopup();
    });
    document.body.appendChild(backdrop);
    document.addEventListener('keydown', onEscape, true);
    dialog.querySelector('.bd-streak-close').focus();
  }

  function loadFirebase() {
    if (skipCloud) return Promise.resolve();
    if (fbReady) return fbReady;
    fbReady = Promise.all([
      import(FB_SDK + 'firebase-app.js'),
      import(FB_SDK + 'firebase-auth.js'),
      import(FB_SDK + 'firebase-database.js')
    ]).then(function (mods) {
      var appMod = mods[0], authMod = mods[1], dbMod = mods[2];
      var app = (appMod.getApps && appMod.getApps().length) ? appMod.getApp() : appMod.initializeApp(FB_CONFIG);
      var auth = authMod.getAuth(app);
      var db = dbMod.getDatabase(app, FB_CONFIG.databaseURL);
      loadFirebase.dbMod = dbMod;
      loadFirebase.db = db;
      authMod.onAuthStateChanged(auth, function (user) {
        fbUser = user || null;
        onSignedInChanged();
      });
    }).catch(function () {
      /* Fail-soft: stay local. */
    });
    return fbReady;
  }

  function cloudPath() {
    return fbUser ? 'users/' + fbUser.uid + '/reading-streak' : null;
  }

  function cloudGet() {
    var path = cloudPath();
    if (!path || !loadFirebase.dbMod || skipCloud) return Promise.resolve(null);
    return loadFirebase.dbMod.get(loadFirebase.dbMod.ref(loadFirebase.db, path)).then(function (snap) {
      cloudBlocked = false;
      cloudReadOk = true;
      return snap.exists() ? snap.val() : null;
    }).catch(function (err) {
      var text = String((err && (err.code || err.message)) || err || '');
      if (/PERMISSION[_ -]DENIED/i.test(text)) cloudBlocked = true;
      cloudReadOk = false;
      return null;
    });
  }

  function cloudPut(state) {
    var path = cloudPath();
    if (!path || !loadFirebase.dbMod || skipCloud) return Promise.resolve();
    var payload = persistable(state);
    delete payload.chapterSnapshot;
    return loadFirebase.dbMod.set(loadFirebase.dbMod.ref(loadFirebase.db, path), payload).then(function () {
      cloudBlocked = false;
    }).catch(function (err) {
      var text = String((err && (err.code || err.message)) || err || '');
      if (/PERMISSION[_ -]DENIED/i.test(text)) cloudBlocked = true;
    });
  }

  function scheduleCloudSave(state) {
    if (!isSignedIn() || skipCloud || forcedSignedIn === true && !fbUser) return;
    if (!fbUser || !cloudMerged) return;
    clearTimeout(saveTimer);
    /* Read the latest local state when the timer fires, never a stale copy captured earlier. */
    saveTimer = setTimeout(function () { cloudPut(loadLocal()); }, 400);
  }

  function onSignedInChanged() {
    cloudMerged = false;
    clearTimeout(saveTimer);
    if (!isSignedIn()) {
      paint(loadLocal());
      return;
    }
    var local = loadLocal();
    local = applyMarks(local);
    cloudReadOk = false;
    cloudGet().then(function (cloud) {
      if (!cloudReadOk) {
        /* The cloud copy could not be read (denied, offline, network error): keep it untouched.
           This device shows its own streak; it saves to the cloud only after a later read succeeds. */
        paint(local);
        return;
      }
      var merged = mergeStates(local, cloud);
      merged = Lib.computeFromDates(merged.dates, todayUK());
      merged.chapterSnapshot = local.chapterSnapshot;
      if (local.best > merged.best) {
        merged.best = local.best;
        merged.bestStart = local.bestStart;
      }
      saveLocal(merged);
      clearTimeout(saveTimer);
      return cloudPut(merged).then(function () { cloudMerged = true; paint(merged); });
    });
  }

  function configureTest(opts) {
    opts = opts || {};
    if (opts.now) {
      var frozen = opts.now instanceof Date ? opts.now : new Date(opts.now);
      nowFn = function () { return new Date(frozen.getTime()); };
    }
    if (typeof opts.signedIn === 'boolean') forcedSignedIn = opts.signedIn;
    if (forcedSignedIn === true || forcedSignedIn === false) {
      if (paintTestTimer) clearInterval(paintTestTimer);
      paintTestTimer = setInterval(paintAccountForTest, 100);
    }
    if (opts.skipCloud) skipCloud = true;
    var state;
    if (opts.dates) {
      state = Lib.computeFromDates(opts.dates, todayUK());
      if (opts.chapterSnapshot) state.chapterSnapshot = opts.chapterSnapshot;
      else state.chapterSnapshot = readProgressChapters();
      memoryState = state;
      if (opts.persist !== false) saveLocal(state);
    } else {
      state = refresh({ skipCloudWrite: true });
    }
    mount();
    paint(state);
    paintAccountForTest();
    requestAnimationFrame(paintAccountForTest);
    setTimeout(paintAccountForTest, 0);
    return state;
  }

  document.addEventListener('biblia-progress-changed', function () {
    mount();
    refresh();
  });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') refresh();
  });
  window.addEventListener('focus', function () { refresh(); });
  window.addEventListener('storage', function (e) {
    if (!e.key || e.key === Lib.STORAGE_KEY || e.key === Lib.PROGRESS_KEY) refresh();
  });

  var mo = new MutationObserver(function () { mount(); });
  function start() {
    mount();
    memoryState = refresh({ skipCloudWrite: true });
    if (document.getElementById('app')) {
      mo.observe(document.getElementById('app'), { childList: true, subtree: true });
    }
    if (!skipCloud) loadFirebase();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  window.BDReadingStreak = {
    configureTest: configureTest,
    refresh: refresh,
    todayUK: todayUK,
    isSignedIn: isSignedIn,
    openPopup: openPopup,
    closePopup: closePopup,
    storageKey: Lib.STORAGE_KEY
  };
})();
