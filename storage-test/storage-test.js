/* Self-contained ES5 offline storage test.
 * BibliaStorageTest.mount(element, {baseUrl: '/path/to/storage-test/'});
 * AppCache needs the matching tier HTML/manifests and filler.bin on the same origin.
 */
(function (window, document) {
  'use strict';
  if (window.BibliaStorageTest && !document.documentElement.getAttribute('data-storage-tier')) { return; }

  var MB = 1024 * 1024;
  var DEFAULT_TIERS = [10, 25, 50, 100, 200, 300, 500, 750, 1000, 1500, 2000];
  var FINE_TIERS = [125, 150, 175];
  var TIERS = [10, 25, 50, 100, 125, 150, 175, 200, 300, 500, 750, 1000, 1500, 2000];
  var DB_STEPS = [5, 10, 25, 50, 100, 200, 300, 500, 750, 1000, 1500, 2000, 2500, 3000];

  function duration(seconds) {
    var m;
    seconds = Math.max(1, Math.ceil(seconds));
    if (seconds < 60) { return seconds + (seconds === 1 ? ' second' : ' seconds'); }
    m = Math.ceil(seconds / 60);
    if (m < 60) { return m + (m === 1 ? ' minute' : ' minutes'); }
    return Math.floor(m / 60) + ' hr ' + (m % 60) + ' min';
  }

  function nextSize(n,cap) {
    var i;
    for (i = 0; i < DB_STEPS.length; i++) {
      if (DB_STEPS[i] > n) { return Math.min(DB_STEPS[i],cap); }
    }
    return cap;
  }
  var PREFIX = 'biblia-storage-test-v1-';
  var MARKER = PREFIX + 'leftover';
  var CHECKPOINT = PREFIX + 'checkpoint';
  var HISTORY = PREFIX + 'appcache-history';
  var IDB_MARKER = PREFIX + 'idb';
  var DB = 'biblia-storage-test-v1-indexeddb';
  var SQL = 'biblia-storage-test-v1-websql';
  var currentScript = document.getElementsByTagName('script');
  var scriptSrc = currentScript.length ? currentScript[currentScript.length - 1].src : '';
  var defaultBase = absolute(scriptSrc || window.location.href, './');

  function absolute(base, url) {
    if (/^https?:\/\//i.test(url)) { return url; }
    var clean = base.split('#')[0].split('?')[0];
    var m = /^(https?:\/\/[^\/]+)(\/.*)?$/i.exec(clean);
    if (!m) { return url; }
    var path = url.charAt(0) === '/' ? url : (m[2] || '/').replace(/[^\/]*$/, '') + url;
    var parts = path.split('/'), out = [], i;
    for (i = 0; i < parts.length; i++) {
      if (parts[i] === '..') { if (out.length > 1) { out.pop(); } }
      else if (parts[i] !== '.') { out.push(parts[i]); }
    }
    return m[1] + out.join('/');
  }

  var tier = parseInt(document.documentElement.getAttribute('data-storage-tier') || '0', 10);
  if (tier) {
    var ac = window.applicationCache, state = {done:false, ok:false, loaded:0, total:tier + 3, message:'Preparing offline files'};
    window.BibliaStorageTierState = state;
    var finishTier = function (ok, message) {
      if (state.done) { return; }
      state.done = true;
      state.ok = ok;
      state.message = message;
    };
    if (!ac) {
      finishTier(false, 'Application Cache is not available in this browser.');
    } else {
      ac.addEventListener('progress', function (e) {
        state.loaded = e.loaded || 0;
        state.total = e.total || state.total;
        state.message = 'Saving offline files';
      }, false);
      ac.addEventListener('cached', function () { finishTier(true, 'Saved'); }, false);
      ac.addEventListener('updateready', function () { finishTier(true, 'Saved'); }, false);
      ac.addEventListener('noupdate', function () { state.cachedBefore = true; finishTier(true, 'Saved (already stored)'); }, false);
      ac.addEventListener('error', function () { finishTier(false, 'The browser could not save this size. Storage may be full, permission may have been refused, or the connection failed.'); }, false);
      ac.addEventListener('obsolete', function () { state.obsolete = true; finishTier(false, 'The offline manifest is no longer available.'); }, false);
      window.addEventListener('load', function () {
        setTimeout(function () {
          if (!state.done && (ac.status === 1 || ac.status === 4)) { finishTier(true, 'Saved'); }
        }, 1000);
      }, false);
      ac.addEventListener('noupdate', function () {}, false);
    }
    return;
  }

  function addStyle() {
    if (document.getElementById('biblia-storage-test-style')) { return; }
    var s = document.createElement('style');
    s.id = 'biblia-storage-test-style';
    s.type = 'text/css';
    s.appendChild(document.createTextNode(
      '.bst{display:block;box-sizing:border-box;margin:0;padding:20px 16px 28px;background:#000;color:#fff;font-family:Arial,Helvetica,sans-serif;font-size:25px;line-height:1.4;text-align:left;}' +
      '.bst *{box-sizing:border-box;}' +
      '.bst h1,.bst h2{background:none;color:#fff;font-size:36px;line-height:1.2;margin:0 0 18px;padding:0;border:0;}' +
      '.bst p{color:#fff;margin:12px 0;font-size:inherit;line-height:1.4;}' +
      '#panelHelp .bst button,.bst button{display:block;width:100%;height:auto;min-height:0;max-height:none;margin:18px 0;padding:22px 10px;border:3px solid #fff;border-radius:12px;background:#fff;color:#000;font-family:Arial,Helvetica,sans-serif;font-size:34px;line-height:1.2;font-weight:bold;-webkit-appearance:none;}' +
      '.bst button:disabled{opacity:.45;}' +
      '#panelHelp .bst .bst-stop,.bst .bst-stop,#panelHelp .bst .bst-clear,.bst .bst-clear{background:#000;color:#fff;font-size:27px;padding:15px 10px;}' +
      '.bst .bst-warning{border:3px solid #FACC15;border-radius:12px;padding:14px;font-size:30px;font-weight:bold;line-height:1.3;}' +
      '.bst .bst-result{color:#FACC15;font-size:34px;font-weight:bold;margin:20px 0 2px;}' +
      '.bst .bst-note,.bst .bst-small{font-size:21px;margin:2px 0 12px;}' +
      '.bst .bst-recovery{border:3px solid #FACC15;border-radius:12px;padding:14px;margin:0 0 20px;}' +
      '.bst .bst-recovery-text{border:0;padding:0;font-size:36px;color:#FACC15;}' +
      '.bst .bst-final{text-align:center;margin:22px 0;}' +
      '.bst .bst-final-number{color:#FACC15;font-size:72px;font-weight:bold;line-height:1.1;}' +
      '#panelHelp .bst .bst-fine,.bst .bst-fine{background:#000;color:#fff;font-size:27px;padding:15px 10px;}' +
      '.bst .bst-frame{position:fixed;left:-10000px;top:0;width:320px;height:240px;border:0;}'
    ));
    (document.head || document.getElementsByTagName('head')[0]).appendChild(s);
  }

  function makeString(n) {
    /* Only one 1 MB piece is kept and reused by every database write. */
    var unit = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijkl', parts = [], i;
    for (i = 0; i < 16; i++) { parts.push(unit); }
    var small = parts.join('');
    parts = [];
    for (i = 0; i < Math.ceil(n / small.length); i++) { parts.push(small); }
    var result = parts.join('');
    parts = null;
    return result.length === n ? result : result.substring(0, n);
  }
  function errorText(e) {
    if (!e) { return 'No error details were provided by the browser.'; }
    var parts = [];
    try { if (e.name) { parts.push(String(e.name)); } } catch (ignore) {}
    try { if (e.code !== undefined && e.code !== null) { parts.push('code ' + String(e.code)); } } catch (ignore2) {}
    try { if (e.message) { parts.push(String(e.message)); } } catch (ignore3) {}
    if (parts.length) { return parts.join(': '); }
    try { return String(e); } catch (ignore4) { return 'Unreadable browser error'; }
  }
  function format(bytes) {
    var n = bytes / MB;
    if (n === 0) { return '0'; }
    return n >= 10 ? String(Math.round(n * 10) / 10) : String(Math.round(n * 100) / 100);
  }

  function mount(root, options) {
    options = options || {};
    if (root.bibliaStorageTest) { return root.bibliaStorageTest; }
    addStyle();
    var base = absolute(window.location.href, options.baseUrl || defaultBase);
    if (base.charAt(base.length - 1) !== '/') { base += '/'; }
    var idbCap = options.indexedDBCapMB || 2000;
    var sqlCap = options.webSQLCapMB || 3000;
    var tiers = options.tiers || DEFAULT_TIERS;
    var mode = 'full', lastDraw = 0;
    var waitLimit = options.timeoutMS || 180000;
    var runStarted = 0, activeTx = null;
    var run = 0, busy = false, frame = null, idb = null, sql = null;
    var timers = [], pending = [], chunk = null;
    var results = {}, usedAppCache = false;
    var history = {failed:0, success:0, reason:''};
    try {
      var savedHistory = JSON.parse(window.localStorage.getItem(HISTORY) || 'null');
      if (savedHistory) { history = savedHistory; }
      var oldRun = JSON.parse(window.localStorage.getItem(CHECKPOINT) || 'null');
      if (oldRun && oldRun.method === 'Application Cache') {
        var oldSize = /^Saving ([0-9]+) MB$/.exec(oldRun.step || '');
        if (oldSize) {
          var interrupted = parseInt(oldSize[1],10);
          if (!history.failed || interrupted < history.failed) { history.failed = interrupted; }
          history.success = Math.max(history.success || 0,Number(oldRun.lastOKMB) || 0);
          history.reason = 'The previous run stopped during this download.';
          window.localStorage.setItem(HISTORY,JSON.stringify(history));
        }
      }
    } catch (ignoreHistory) {}
    function saveHistory() {
      try { window.localStorage.setItem(HISTORY,JSON.stringify(history)); } catch (ignore) {}
    }
    try { usedAppCache = window.localStorage.getItem(PREFIX + 'appcache-used') === '1'; } catch (ignore) {}

    root.className += (root.className ? ' ' : '') + 'bst';
    root.innerHTML =
      (options.embedded ? '<h2>Storage test</h2>' : '<h1>Offline storage test</h1>') +
      '<div class="bst-recovery" style="display:none;"><p class="bst-recovery-text bst-warning"></p><div class="bst-recovery-details"></div><button type="button" class="bst-again">Run again</button><button type="button" class="bst-recovery-clear">Clear</button></div>' +
      '<p class="bst-warning">If a box asks for more storage, tap Allow or Increase.</p>' +
      '<p class="bst-long-warning">Keep the iPad awake and plugged in, and leave this app open. Database tests only tests Web SQL up to 3000 MB (about 9 minutes or more) and does not download offline files. Make sure the iPad has enough free space, and stop the test if it gets low. Offline tests use Wi-Fi, and their offline files cannot all be removed by this page. Larger offline tests can take many minutes.</p>' +
      '<p class="bst-history" style="display:none;"></p>' +
      '<button type="button" class="bst-db-only">Database tests only</button>' +
      '<button type="button" class="bst-fine">Offline test: 125, 150 and 175 MB</button>' +
      '<button type="button" class="bst-start">Start</button>' +
      '<div class="bst-final" style="display:none;"><p class="bst-final-label"></p><p class="bst-final-number"></p></div>' +
      '<p class="bst-progress" role="status">Ready. The test stops increasing the offline size at the first failure.</p>' +
      '<div class="bst-results"></div>' +
      '<button type="button" class="bst-stop" style="display:none;">Stop test and keep results</button>' +
      '<button type="button" class="bst-clear">Clear test data</button>' +
      '<p class="bst-cleanup bst-small"></p>' +
      '<p class="bst-small">Biblia Study saves its Bible and Library with Application Cache. This test checks that first, in steps up to 2000 MB. The other storage methods are then checked separately. Test data in Local storage, IndexedDB and Web SQL is removed automatically.</p>';
    var q = function (name) { return root.getElementsByClassName('bst-' + name)[0]; };
    var startBtn = q('start'), clearBtn = q('clear'), progressEl = q('progress'), resultsEl = q('results'), cleanupEl = q('cleanup');

    function later(fn, ms, token) {
      var id = setTimeout(function () {
        var i = timers.indexOf(id);
        if (i >= 0) { timers.splice(i, 1); }
        if (token === undefined || token === run) { fn(); }
      }, ms || 0);
      timers.push(id);
      return id;
    }
    function progress(text) {
      lastDraw = new Date().getTime();
      if (busy && runStarted) {
        text += ' Elapsed: ' + duration((new Date().getTime() - runStarted) / 1000) + '.';
      }
      progressEl.textContent = text;
    }
    function measureProgress(label, doneMB, capMB, started, defaultSpeed) {
      var now = new Date().getTime();
      if (now - lastDraw < 1000 && doneMB < capMB) { return; }
      lastDraw = now;
      var elapsed = (new Date().getTime() - started) / 1000;
      var speed = elapsed > 2 && doneMB > 0 ? doneMB / elapsed : defaultSpeed;
      var step = nextSize(doneMB,capMB);
      progressEl.textContent = label + ': ' + doneMB + ' MB done of up to ' + capMB + ' MB. Current step: up to ' + step + ' MB, about ' + duration((step-doneMB)/speed) + '. Up to ' + duration((capMB-doneMB)/speed) + ' to reach this method’s limit. Elapsed: ' + duration((new Date().getTime()-runStarted)/1000) + '.';
    }
    var checkpointData = null;
    function readCheckpoint() {
      try {
        var raw = window.localStorage.getItem(CHECKPOINT);
        return raw ? JSON.parse(raw) : null;
      } catch (e) { return null; }
    }
    function checkpoint(method, lastOK, step) {
      if (!checkpointData) { checkpointData = {methods:{}}; }
      checkpointData.method = method;
      checkpointData.lastOKMB = lastOK;
      checkpointData.step = step;
      checkpointData.timestamp = new Date().getTime();
      checkpointData.methods[method] = lastOK;
      try { window.localStorage.setItem(CHECKPOINT, JSON.stringify(checkpointData)); }
      catch (e) {
        cleanupEl.textContent = 'The iPad could not save the recovery progress. ' + errorText(e);
      }
    }
    function removeCheckpoint() {
      try { window.localStorage.removeItem(CHECKPOINT); } catch (ignore) {}
      checkpointData = null;
    }
    function hideRecovery() {
      q('recovery').style.display = 'none';
      startBtn.style.display = 'block';
    }
    function showRecovery(saved) {
      var details = q('recovery-details'), names, i;
      var value = saved.lastOKMB === null || saved.lastOKMB === undefined ? 0 : saved.lastOKMB;
      q('recovery-text').textContent = 'Last run reached ' + value + ' MB before stopping';
      details.innerHTML = '';
      function line(text) {
        var el = document.createElement('p');
        el.textContent = text;
        details.appendChild(el);
      }
      line('Method: ' + saved.method + '. Step in progress: ' + saved.step + '.');
      if (saved.timestamp) {
        var d = new Date(saved.timestamp);
        line('Saved at ' + d.getDate() + '/' + (d.getMonth()+1) + '/' + d.getFullYear() + ' ' +
          (d.getHours()<10?'0':'') + d.getHours() + ':' + (d.getMinutes()<10?'0':'') + d.getMinutes() + '.');
      }
      names = ['Application Cache','Local storage','IndexedDB','Web SQL'];
      for (i = 0; i < names.length; i++) {
        if (saved.methods && saved.methods.hasOwnProperty(names[i]) && saved.methods[names[i]] !== null) {
          line(names[i] + ': ' + saved.methods[names[i]] + ' MB');
        }
      }
      q('recovery').style.display = 'block';
      startBtn.style.display = 'none';
    }
    function finalNumber(stopped) {
      var order = ['appcache','idb','sql','local'], i, r, chosen = null;
      for (i = 0; i < order.length; i++) {
        r = results[order[i]];
        if (r && r.bytes !== null && r.bytes !== undefined) { chosen = r; break; }
      }
      q('final-label').textContent = chosen ? chosen.label + (stopped ? ' (stopped early)' : '') : 'Storage test result';
      q('final-number').textContent = chosen ? format(chosen.bytes) + ' MB' : '0 MB';
      q('final').style.display = 'block';
    }

    function renderHistory() {
      var el = q('history');
      el.textContent = history.failed ? 'Offline saving previously failed or stopped at ' + history.failed + ' MB. This test will skip ' + history.failed + ' MB and larger offline steps.' : '';
      el.style.display = history.failed ? 'block' : 'none';
    }

    function show(key, label, bytes, note) {
      results[key] = {label:label, bytes:bytes, note:note || ''};
      var order = ['appcache','local','idb','sql'], i, r, p, n;
      resultsEl.innerHTML = '';
      for (i = 0; i < order.length; i++) {
        r = results[order[i]];
        if (!r) { continue; }
        p = document.createElement('p');
        p.className = 'bst-result';
        p.textContent = r.label + ': ' + (r.bytes === null ? 'not available' : format(r.bytes) + ' MB');
        resultsEl.appendChild(p);
        if (r.note) {
          n = document.createElement('p');
          n.className = 'bst-note';
          n.textContent = r.note;
          resultsEl.appendChild(n);
        }
      }
    }
    function setBusy(value) {
      busy = value;
      startBtn.disabled = value;
      q('db-only').disabled = value;
      q('fine').disabled = value;
      q('stop').style.display = value ? 'block' : 'none';
      clearBtn.disabled = false;
    }
    function mark() {
      try { window.localStorage.setItem(MARKER, '1'); } catch (ignore) {}
    }
    function removeFrame(abort) {
      if (!frame) { return; }
      if (abort) {
        try {
          var a = frame.contentWindow.applicationCache;
          if (a && a.abort) { a.abort(); }
        } catch (ignore) {}
      }
      if (frame.parentNode) { frame.parentNode.removeChild(frame); }
      frame = null;
    }
    function closeIDB() {
      if (idb) {
        try { idb.close(); } catch (ignore) {}
        idb = null;
      }
    }
    function getIDB() {
      try { return window.indexedDB || window.webkitIndexedDB || window.mozIndexedDB || null; }
      catch (e) { return null; }
    }

    function cleanup(done, all) {
      var errors = [], count = 3, finished = false, i, key;
      function part() {
        if (finished) { return; }
        count--;
        if (count <= 0) { end(); }
      }
      function end() {
        if (finished) { return; }
        finished = true;
        if (count > 0) { errors.push('Cleaning up took too long. Tap Clear test data again.'); }
        if (!errors.length) {
          try { window.localStorage.removeItem(MARKER); } catch (ignore) {}
        }
        done(errors);
      }
      var timeout = setTimeout(end, 300000);
      var originalEnd = end;
      end = function () { clearTimeout(timeout); originalEnd(); };

      try {
        var keys = [];
        for (i = 0; i < window.localStorage.length; i++) {
          key = window.localStorage.key(i);
          if (key && key.indexOf(PREFIX) === 0 && key !== PREFIX + 'appcache-used' && key !== PREFIX + 'sql' && key !== CHECKPOINT && key !== HISTORY && key !== IDB_MARKER) { keys.push(key); }
        }
        for (i = 0; i < keys.length; i++) { window.localStorage.removeItem(keys[i]); }
      } catch (e) { errors.push('Local storage: ' + errorText(e)); }
      part();

      closeIDB();
      var factory = getIDB();
      var skipIDB = false;
      if (skipIndexedDB && !hasIDBMarker()) { skipIDB = true; }
      if (skipIDB || !factory || !factory.deleteDatabase) { part(); }
      else {
        try {
          var req = factory.deleteDatabase(DB), sent = false;
          var idbDone = function () { if (!sent) { sent = true; part(); } };
          req.onsuccess = function () { setIDBMarker(false); idbDone(); };
          req.onerror = function () { errors.push('IndexedDB: ' + errorText(req.error)); idbDone(); };
          req.onblocked = function () { errors.push('IndexedDB is open in another window.'); idbDone(); };
        } catch (e2) { errors.push('IndexedDB: ' + errorText(e2)); part(); }
      }

      if (typeof window.openDatabase !== 'function') { part(); }
      else if (!all && !sql && !hasSQLMarker()) { part(); }
      else {
        try {
          var db = sql || window.openDatabase(SQL, '1.0', 'Biblia storage test', 1);
          db.transaction(function (tx) {
            tx.executeSql('DROP TABLE IF EXISTS filler');
          }, function (err) {
            errors.push('Web SQL: ' + errorText(err));
            part();
          }, function () {
            setSQLMarker(false);
            sql = null;
            part();
          });
        } catch (e3) { errors.push('Web SQL: ' + errorText(e3)); part(); }
      }
    }
    var skipIndexedDB = false;
    function hasIDBMarker() {
      try { return window.localStorage.getItem(IDB_MARKER) === '1'; }
      catch (e) { return true; }
    }
    function setIDBMarker(on) {
      try {
        if (on) { window.localStorage.setItem(IDB_MARKER,'1'); }
        else { window.localStorage.removeItem(IDB_MARKER); }
      } catch (ignore) {}
    }
    function hasSQLMarker() {
      try { return window.localStorage.getItem(PREFIX + 'sql') === '1'; }
      catch (e) { return true; }
    }
    function setSQLMarker(on) {
      try {
        if (on) { window.localStorage.setItem(PREFIX + 'sql', '1'); }
        else { window.localStorage.removeItem(PREFIX + 'sql'); }
      } catch (ignore) {}
    }

    var appCacheHelp = 'This test cannot fully remove the Application Cache test files, including files from the earlier test. They are used again if you repeat the test. To remove the files from this Home Screen app: open Notes and save a copy of Backup / Copy all notes and calendar first. Then leave Guided Access, touch and hold the Biblia Study Home Screen icon, tap its X, and delete the app. This also deletes its notes and offline Bible, so add Biblia Study to the Home Screen again in Safari and download it on Wi-Fi. If you ran the test in Safari, use Settings > Safari > Advanced > Website Data, then delete only this website’s data. A locked-down iPad may need its restrictions lifted first.';

    function cleanupMessage(errors) {
      var text = errors.length ? 'Some test data could not be cleared. ' + errors.join(' ') : 'Local storage, IndexedDB and Web SQL test data cleared.';
      if (usedAppCache) { text += ' ' + appCacheHelp; }
      cleanupEl.textContent = text;
    }

    /* Only revisit test caches whose manifests the website has since removed.
       A 404 or 410 manifest tells iOS to discard that separate test cache. */
    function clearRetiredAppCaches(done) {
      var remaining = TIERS.length, retired = [], removedAll = true;
      if (!usedAppCache || !window.applicationCache || !window.XMLHttpRequest ||
          (navigator && navigator.onLine === false)) { done(); return; }
      function visit(index) {
        var f, timer, tries = 0;
        if (index >= retired.length) {
          if (removedAll && retired.length === TIERS.length) {
            usedAppCache = false;
            try { window.localStorage.removeItem(PREFIX + 'appcache-used'); } catch (ignore) {}
          }
          done();
          return;
        }
        f = document.createElement('iframe');
        f.className = 'bst-frame';
        f.setAttribute('aria-hidden','true');
        f.setAttribute('tabindex','-1');
        f.setAttribute('title','Clear retired storage test');
        f.src = base + retired[index] + '.html';
        root.appendChild(f);
        function check() {
          var gone = false;
          tries++;
          try {
            gone = !!(f.contentWindow.BibliaStorageTierState && f.contentWindow.BibliaStorageTierState.obsolete);
          } catch (ignore) {}
          if (gone || tries >= 20) {
            if (!gone) { removedAll = false; }
            if (f.parentNode) { f.parentNode.removeChild(f); }
            visit(index + 1);
            return;
          }
          timer = setTimeout(check,250);
        }
        timer = setTimeout(check,250);
      }
      TIERS.forEach(function (size) {
        var x = new XMLHttpRequest(), sent = false;
        var timer = setTimeout(function () {
          try { x.abort(); } catch (ignore) {}
          finish(false);
        },5000);
        function finish(gone) {
          if (sent) { return; }
          sent = true;
          clearTimeout(timer);
          if (gone) { retired.push(size); }
          remaining--;
          if (!remaining) { visit(0); }
        }
        try {
          x.open('GET',base + size + '.appcache?clearcheck=' + new Date().getTime(),true);
          x.onreadystatechange = function () {
            if (x.readyState === 4) { finish(x.status === 404 || x.status === 410); }
          };
          x.send(null);
        } catch (e) { finish(false); }
      });
    }

    function testAppCache(token, done) {
      var index = 0, best = 0, measuredMB = 0, measuredSeconds = 0;
      var skipped = 0;
      if (!window.applicationCache) {
        show('appcache','Offline room found',null,'Application Cache is not available in this browser.');
        done();
        return;
      }
      function next() {
        if (token !== run) { return; }
        if (index < tiers.length && history.failed && tiers[index] >= history.failed) {
          skipped = tiers[index];
          show('appcache','Offline room found',best || (history.success || 0) * MB,
            'Skipped ' + skipped + ' MB and larger offline steps because ' + history.failed + ' MB previously failed or stopped.');
          done();
          return;
        }
        if (index >= tiers.length) {
          show('appcache','Offline room found',best,'The largest size in this test (' + tiers[tiers.length-1] + ' MB) was saved. No failure was found in this run; there may be room for more.');
          done();
          return;
        }
        var size = tiers[index], last = new Date().getTime(), started = last, lastProgress = '', ended = false;
        checkpoint('Application Cache',best / MB,'Saving ' + size + ' MB');
        removeFrame(false);
        progress('Offline test: 0 MB done of ' + size + ' MB. Tap Allow or Increase if asked.');
        usedAppCache = true;
        try { window.localStorage.setItem(PREFIX + 'appcache-used','1'); } catch (ignore) {}
        frame = document.createElement('iframe');
        frame.className = 'bst-frame';
        frame.setAttribute('title','Offline storage test');
        frame.setAttribute('aria-hidden','true');
        frame.setAttribute('tabindex','-1');
        frame.src = base + size + '.html';
        root.appendChild(frame);

        function poll() {
          var s = null;
          if (ended || token !== run) { return; }
          try { s = frame && frame.contentWindow.BibliaStorageTierState; } catch (e) {
            ended = true;
            removeFrame(true);
            show('appcache','Offline room found',best,'The offline test files must be on the same website as this page.');
            done();
            return;
          }
          if (s) {
            var signature = s.loaded + '/' + s.total + '/' + s.message;
            if (signature !== lastProgress) {
              lastProgress = signature;
              last = new Date().getTime();
            }
            if (new Date().getTime() - lastDraw >= 1000 || s.done) {
              var doneMB = s.done && s.ok ? size : Math.min(size, Math.floor((s.loaded || 0) * size / Math.max(1,s.total || (size+3))));
              var elapsed = Math.max(0.001,(new Date().getTime() - started) / 1000);
              var speed = doneMB > 0 && elapsed > 2 ? doneMB / elapsed : (measuredSeconds > 0 ? measuredMB / measuredSeconds : 1.5);
              var remaining = size - doneMB, j;
              for (j = index + 1; j < tiers.length; j++) {
                if (history.failed && tiers[j] >= history.failed) { break; }
                remaining += tiers[j];
              }
              progress('Offline test: ' + doneMB + ' MB done of ' + size + ' MB. This step: about ' + duration((size-doneMB)/speed) + ' left. All remaining offline steps: up to about ' + duration(remaining/speed) + '.');
            }
            if (s.done) {
              ended = true;
              removeFrame(false);
              if (s.ok) {
                best = size * MB;
                history.success = Math.max(history.success || 0,size);
                saveHistory();
                checkpoint('Application Cache',size,'Finished ' + size + ' MB');
                if (!s.cachedBefore) {
                  measuredMB += size;
                  measuredSeconds += Math.max(0.001,(new Date().getTime()-started)/1000);
                }
                show('appcache','Offline room found',best,'Saved so far.');
                index++;
                later(next,100,token);
              } else {
                if (!history.failed || size < history.failed) { history.failed = size; }
                history.reason = s.message;
                saveHistory();
                renderHistory();
                show('appcache','Offline room found',best,(best ? 'Last successful size: ' + format(best) + ' MB. ' : 'No size was saved. ') + 'Failed size: ' + size + ' MB. ' + s.message);
                done();
              }
              return;
            }
          }
          if (new Date().getTime() - last > waitLimit) {
            ended = true;
            removeFrame(true);
            if (!history.failed || size < history.failed) { history.failed = size; }
            history.reason = 'No progress before timeout.';
            saveHistory();
            renderHistory();
            show('appcache','Offline room found',best,(best ? 'Last successful size: ' + format(best) + ' MB. ' : 'No size was saved. ') + 'Failed size: ' + size + ' MB. There was no progress.');
            done();
            return;
          }
          later(poll,250,token);
        }
        poll();
      }
      next();
    }

    function clearLocalChunks() {
      var keys = [], i, k;
      try {
        for (i = 0; i < window.localStorage.length; i++) {
          k = window.localStorage.key(i);
          if (k && k.indexOf(PREFIX + 'local-') === 0) { keys.push(k); }
        }
        for (i = 0; i < keys.length; i++) { window.localStorage.removeItem(keys[i]); }
      } catch (ignore) {}
    }

    function testLocal(token, done) {
      var sizes = [262144,65536,16384,4096], level = 0, count = 0, bytes = 0, strings = [];
      var storage;
      try {
        storage = window.localStorage;
        storage.setItem(PREFIX + 'local-probe','1');
        storage.removeItem(PREFIX + 'local-probe');
      } catch (e) {
        show('local','Local storage',null,errorText(e));
        done();
        return;
      }
      function step() {
        var j, size;
        for (j = 0; j < 4 && level < sizes.length; j++) {
          size = sizes[level];
          if (!strings[level]) { strings[level] = chunk.substring(0,size); }
          if (bytes + size > 20 * MB) { level = sizes.length; break; }
          try {
            storage.setItem(PREFIX + 'local-' + count,strings[level]);
            count++;
            bytes += size;
          } catch (e2) { level++; }
        }
        if (new Date().getTime() - lastDraw >= 1000) { progress('Local storage: ' + format(bytes) + ' MB of text saved.'); }
        if (level < sizes.length) { later(step,10,token); return; }
        clearLocalChunks();
        checkpoint('Local storage',Number(format(bytes)),'Finished local storage');
        show('local','Local storage',bytes,'Amount of text saved. Safari may count each character as 2 bytes.');
        done();
      }
      checkpoint('Local storage',0,'Filling local storage');
      progress('Checking local storage…');
      later(step,10,token);
    }

    function deleteIDB(done) {
      closeIDB();
      var factory = getIDB(), sent = false;
      function end() { if (!sent) { sent = true; done(); } }
      if (!factory) { end(); return; }
      try {
        var req = factory.deleteDatabase(DB);
        req.onsuccess = function () { setIDBMarker(false); end(); };
          req.onerror = end;
        req.onblocked = end;
      } catch (e) { end(); }
      later(end,300000);
    }

    function testIDB(token, done) {
      var factory = getIDB(), bytes = 0, count = 0, finished = false, watchdog = null, started = new Date().getTime();
      if (!factory) {
        show('idb','IndexedDB',null,'IndexedDB is not available.');
        done();
        return;
      }
      function end(note) {
        if (finished) { return; }
        finished = true;
        if (watchdog) { clearTimeout(watchdog); }
        checkpoint('IndexedDB',count,note);
        show('idb','IndexedDB',bytes,note);
        progress('Clearing ' + count + ' MB of IndexedDB test data…');
        deleteIDB(done);
      }
      function arm() {
        if (watchdog) { clearTimeout(watchdog); }
        watchdog = setTimeout(function () { end('Stopped because IndexedDB did not respond.'); },waitLimit);
      }
      function write() {
        if (finished || token !== run) { return; }
        if (count >= idbCap) {
          end('The test stopped at its ' + idbCap + ' MB limit. There may be room for more.');
          return;
        }
        arm();
        try {
          var tx = idb.transaction(['filler'],'readwrite');
          var store = tx.objectStore('filler');
          var batch = Math.min(8,idbCap-count), b, requestError = null;
          activeTx = tx;
          tx.oncomplete = function () {
            activeTx = null;
            if (finished || token !== run) { return; }
            bytes += batch * MB;
            count += batch;
            checkpoint('IndexedDB',count,'Writing toward ' + (count < idbCap ? nextSize(count,idbCap) : idbCap) + ' MB');
            measureProgress('IndexedDB',count,idbCap,started,5);
            later(write,0,token);
          };
          tx.onerror = function (e) {
            var err = (e && e.target && e.target.error) || tx.error || requestError;
            if (err) { requestError = err; }
            end('Last successful IndexedDB size: ' + count + ' MB. Failed on a ' + batch + ' MB transaction. Error: ' + errorText(err));
          };
          tx.onabort = function () {
            end('Last successful IndexedDB size: ' + count + ' MB. Failed on a ' + batch + ' MB transaction. Error: ' + errorText(tx.error || requestError || 'IndexedDB transaction aborted'));
          };
          for (b = 0; b < batch; b++) {
            var put = store.put(chunk,count+b);
            put.onerror = function (e) {
              requestError = (e && e.target && e.target.error) || put.error || tx.error;
            };
          }
        } catch (e) { end('Last successful IndexedDB size: ' + count + ' MB. Error: ' + errorText(e)); }
      }
      setIDBMarker(true);
      checkpoint('IndexedDB',0,'Writing toward ' + Math.min(5,idbCap) + ' MB');
      progress('Checking IndexedDB…');
      arm();
      try {
        var req = factory.open(DB,1);
        req.onupgradeneeded = function () {
          var db = req.result;
          if (!db.objectStoreNames.contains('filler')) { db.createObjectStore('filler'); }
        };
        req.onsuccess = function () {
          if (finished || token !== run) {
            try { req.result.close(); } catch (ignore) {}
            return;
          }
          idb = req.result;
          write();
        };
        req.onerror = function () { end('Could not open IndexedDB: ' + errorText(req.error)); };
        req.onblocked = function () { end('IndexedDB is open in another window.'); };
      } catch (e) { end('Could not open IndexedDB: ' + errorText(e)); }
    }

    function clearSQL(done) {
      if (!sql) { done(); return; }
      var sent = false;
      function end() { if (!sent) { sent = true; done(); } }
      try {
        sql.transaction(function (tx) { tx.executeSql('DROP TABLE IF EXISTS filler'); },end,function () {
          setSQLMarker(false);
          sql = null;
          end();
        });
      } catch (e) { end(); }
      later(end,300000);
    }

    function testSQL(token,done) {
      var count = 0, finished = false, watchdog = null, requested = Math.min(5,sqlCap), retried = false, started = new Date().getTime();
      if (typeof window.openDatabase !== 'function') {
        show('sql','Web SQL',null,'Web SQL is not available in this browser.');
        done();
        return;
      }
      function end(note) {
        if (finished) { return; }
        finished = true;
        if (watchdog) { clearTimeout(watchdog); }
        checkpoint('Web SQL',count,note);
        show('sql','Web SQL',count * MB,note);
        clearSQL(done);
      }
      function arm() {
        if (watchdog) { clearTimeout(watchdog); }
        watchdog = setTimeout(function () { end('Stopped because Web SQL did not respond.'); },waitLimit);
      }
      function open(size) {
        setSQLMarker(true);
        sql = window.openDatabase(SQL,'1.0','Biblia storage test',size * MB);
        requested = size;
      }
      function failed(err) {
        if (finished || token !== run) { return; }
        end('Last successful Web SQL size: ' + count + ' MB. Stopped with a request for ' + requested + ' MB. If you declined an iPad prompt, permission may have been refused. Error: ' + errorText(err));
      }
      function write() {
        if (finished || token !== run) { return; }
        if (count >= sqlCap) {
          end('The test stopped at its ' + sqlCap + ' MB limit. There may be room for more.');
          return;
        }
        arm();
        try {
          if (count >= requested && requested < sqlCap) {
            var wanted = nextSize(count,sqlCap);
            checkpoint('Web SQL',count,'Asking for ' + wanted + ' MB');
            progress('Web SQL: ' + count + ' MB done. Asking for ' + wanted + ' MB. Tap Allow or Increase if asked.');
            open(wanted);
          }
          var batch = Math.min(8,sqlCap-count,requested-count);
          if (batch < 1) { failed('Web SQL quota did not allow another write.'); return; }
          var sqlError = null;
          sql.transaction(function (tx) {
            var i;
            if (count === 0) { tx.executeSql('CREATE TABLE IF NOT EXISTS filler (id INTEGER PRIMARY KEY, data TEXT)'); }
            for (i = 0; i < batch; i++) {
              tx.executeSql('INSERT OR REPLACE INTO filler (id, data) VALUES (?, ?)',[count+i,chunk],null,function (t,err) {
                sqlError = err;
                return false;
              });
            }
          },function (err) {
            failed(sqlError && sqlError !== err ? errorText(sqlError) + '; transaction: ' + errorText(err) : (sqlError || err));
          },function () {
            if (finished || token !== run) { return; }
            count += batch;
            checkpoint('Web SQL',count,'Writing toward ' + (count < sqlCap ? nextSize(count,sqlCap) : sqlCap) + ' MB');
            measureProgress('Web SQL (tap Allow or Increase if asked)',count,sqlCap,started,3);
            later(write,0,token);
          });
        } catch (e) { failed(e); }
      }
      checkpoint('Web SQL',0,'Asking for ' + requested + ' MB');
      progress('Checking Web SQL. Tap Allow or Increase if asked.');
      arm();
      try { open(requested); write(); }
      catch (e) { end('Could not open Web SQL: ' + errorText(e)); }
    }

    function start(selectedMode) {
      if (busy) { return; }
      mode = selectedMode === 'database' || selectedMode === 'fine' ? selectedMode : 'full';
      skipIndexedDB = mode === 'database';
      tiers = mode === 'fine' ? FINE_TIERS : (options.tiers || DEFAULT_TIERS);
      run++;
      var token = run;
      runStarted = new Date().getTime();
      setBusy(true);
      hideRecovery();
      removeCheckpoint();
      q('final').style.display = 'none';
      checkpoint(mode === 'database' ? 'Web SQL' : 'Application Cache',0,'Preparing the test');
      results = {};
      resultsEl.innerHTML = '';
      cleanupEl.textContent = '';
      progress('Preparing the test…');
      cleanup(function () {
        if (token !== run) { return; }
        mark();
        chunk = makeString(MB);
        function guarded(name,fn,next) {
          return function () {
            if (token !== run) { return; }
            try { fn(token,function () { if (token === run) { later(next,20,token); } }); }
            catch (e) {
              show(name,name === 'appcache' ? 'Offline room found' : name === 'local' ? 'Local storage' : name === 'idb' ? 'IndexedDB' : 'Web SQL',0,'Stopped: ' + errorText(e));
              later(next,20,token);
            }
          };
        }
        var finish = function () {
          var saved = readCheckpoint();
          if (saved) { checkpoint(saved.method,saved.lastOKMB,'Clearing test data'); }
          progress('Clearing test data…');
          cleanup(function (errors) {
            if (token !== run) { return; }
            removeCheckpoint();
            chunk = null;
            var totalTime = duration((new Date().getTime()-runStarted)/1000);
            setBusy(false);
            finalNumber(false);
            progress('Test finished in ' + totalTime + '. The 500 largest concordance pages need about 24 MB.');
            cleanupMessage(errors);
            setBusy(false);
          },hasSQLMarker());
        };
        var sqlStep = guarded('sql',testSQL,finish);
        var idbStep = guarded('idb',testIDB,sqlStep);
        var localStep = guarded('local',testLocal,idbStep);
        if (mode === 'database') {
          show('idb','IndexedDB',null,'IndexedDB was skipped. Database tests only goes straight to Web SQL.');
          sqlStep();
        }
        else if (mode === 'fine') { guarded('appcache',testAppCache,finish)(); }
        else { guarded('appcache',testAppCache,localStep)(); }
      },hasSQLMarker());
    }

    function clear(keepResults, recovering) {
      run++;
      var savedRun = readCheckpoint();
      skipIndexedDB = mode === 'database' || (!!savedRun && savedRun.method === 'Web SQL');
      if (activeTx) {
        try { activeTx.abort(); } catch (ignore) {}
        activeTx = null;
      }
      var i;
      for (i = 0; i < timers.length; i++) { clearTimeout(timers[i]); }
      timers = [];
      removeFrame(true);
      chunk = null;
      clearBtn.disabled = true;
      startBtn.disabled = true;
      progress('Clearing test data…');
      var token = run;
      cleanup(function (errors) {
        if (token !== run) { return; }
        clearRetiredAppCaches(function () {
          if (token !== run) { return; }
          setBusy(false);
          if (!errors.length && !recovering) { removeCheckpoint(); hideRecovery(); }
          if (keepResults === true) { finalNumber(true); }
          else if (!recovering && !errors.length) {
            q('final').style.display = 'none';
            results = {};
            resultsEl.innerHTML = '';
          }
          if (errors.length) { progress('Clearing needs another try.'); }
          else if (recovering) { progress('Previous test stopped unexpectedly. Leftover database test data was cleared.'); }
          else if (keepResults === true) { progress('Test stopped. Your results are still on this screen.'); }
          else { progress('Test data clearing finished.'); }
          cleanupMessage(errors);
          setBusy(false);
        });
      },true);
    }

    renderHistory();
    startBtn.onclick = function () { start('full'); };
    q('db-only').onclick = function () { start('database'); };
    q('fine').onclick = function () { start('fine'); };
    q('again').onclick = function () { start('full'); };
    q('recovery-clear').onclick = function () { clear(false); };
    clearBtn.onclick = function () { clear(false); };
    q('stop').onclick = function () { if (busy) { clear(true); } };
    var api = {start:start,clear:clear,getResults:function () { return results; }};
    root.bibliaStorageTest = api;

    try {
      if (readCheckpoint()) {
        showRecovery(readCheckpoint());
        if (window.localStorage.getItem(MARKER)) { clear(false,true); }
      } else if (window.localStorage.getItem(MARKER)) {
        clear();
      }
    } catch (ignore) {}
    if (usedAppCache && !cleanupEl.textContent) {
      cleanupEl.textContent = appCacheHelp;
    }
    return api;
  }

  window.BibliaStorageTest = {mount:mount};
  function auto() {
    var root = document.getElementById('biblia-storage-test');
    if (root) { mount(root,{baseUrl:root.getAttribute('data-base-url') || defaultBase}); }
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded',auto,false); }
  else { auto(); }
})(window,document);
