/* Self-contained ES5 offline storage test.
 * BibliaStorageTest.mount(element, {baseUrl: '/path/to/storage-test/'});
 * AppCache needs the matching tier HTML/manifests and filler.bin on the same origin.
 */
(function (window, document) {
  'use strict';
  if (window.BibliaStorageTest && !document.documentElement.getAttribute('data-storage-tier')) { return; }

  var MB = 1024 * 1024;
  var TIERS = [10, 25, 50, 100, 200];
  var PREFIX = 'biblia-storage-test-v1-';
  var MARKER = PREFIX + 'leftover';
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
      ac.addEventListener('noupdate', function () { finishTier(true, 'Saved (already stored)'); }, false);
      ac.addEventListener('error', function () { finishTier(false, 'The browser could not save this size. Storage may be full, permission may have been refused, or the connection failed.'); }, false);
      ac.addEventListener('obsolete', function () { finishTier(false, 'The offline manifest is no longer available.'); }, false);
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
      '#panelHelp .bst .bst-clear,.bst .bst-clear{background:#000;color:#fff;font-size:27px;padding:15px 10px;}' +
      '.bst .bst-warning{border:3px solid #FACC15;border-radius:12px;padding:14px;font-size:30px;font-weight:bold;line-height:1.3;}' +
      '.bst .bst-result{color:#FACC15;font-size:34px;font-weight:bold;margin:20px 0 2px;}' +
      '.bst .bst-note,.bst .bst-small{font-size:21px;margin:2px 0 12px;}' +
      '.bst .bst-frame{position:fixed;left:-10000px;top:0;width:320px;height:240px;border:0;}'
    ));
    (document.head || document.getElementsByTagName('head')[0]).appendChild(s);
  }

  function makeString(n) {
    var unit = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', s = unit;
    while (s.length < n) { s += s; }
    return s.substring(0, n);
  }
  function errorText(e) {
    if (!e) { return 'Unknown error'; }
    return String(e.name || '') + (e.name && e.message ? ': ' : '') + String(e.message || (e.name ? '' : e));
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
    var idbCap = options.indexedDBCapMB || 200;
    var sqlCap = options.webSQLCapMB || 50;
    var tiers = options.tiers || TIERS;
    var waitLimit = options.timeoutMS || 120000;
    var run = 0, busy = false, frame = null, idb = null, sql = null;
    var timers = [], pending = [], chunk = null;
    var results = {}, usedAppCache = false;
    try { usedAppCache = window.localStorage.getItem(PREFIX + 'appcache-used') === '1'; } catch (ignore) {}

    root.className += (root.className ? ' ' : '') + 'bst';
    root.innerHTML =
      (options.embedded ? '<h2>Storage test</h2>' : '<h1>Offline storage test</h1>') +
      '<p class="bst-warning">If a box asks for more storage, tap Allow or Increase.</p>' +
      '<button type="button" class="bst-start">Start</button>' +
      '<p class="bst-progress" role="status">Keep this page open and stay on Wi-Fi. The full test downloads up to 385 MB. Offline test files cannot be removed by this page and may remain on the iPad.</p>' +
      '<div class="bst-results"></div>' +
      '<button type="button" class="bst-clear">Clear test data</button>' +
      '<p class="bst-cleanup bst-small"></p>' +
      '<p class="bst-small">Biblia Study saves its Bible and Library with Application Cache. This test checks that first, in steps of 10, 25, 50, 100 and 200 MB. The other storage methods are then checked separately. Test data in Local storage, IndexedDB and Web SQL is removed automatically.</p>';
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
    function progress(text) { progressEl.textContent = text; }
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
      var timeout = setTimeout(end, 10000);
      var originalEnd = end;
      end = function () { clearTimeout(timeout); originalEnd(); };

      try {
        var keys = [];
        for (i = 0; i < window.localStorage.length; i++) {
          key = window.localStorage.key(i);
          if (key && key.indexOf(PREFIX) === 0 && key !== PREFIX + 'appcache-used') { keys.push(key); }
        }
        for (i = 0; i < keys.length; i++) { window.localStorage.removeItem(keys[i]); }
      } catch (e) { errors.push('Local storage: ' + errorText(e)); }
      part();

      closeIDB();
      var factory = getIDB();
      if (!factory || !factory.deleteDatabase) { part(); }
      else {
        try {
          var req = factory.deleteDatabase(DB), sent = false;
          var idbDone = function () { if (!sent) { sent = true; part(); } };
          req.onsuccess = idbDone;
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

    function cleanupMessage(errors) {
      var text = errors.length ? 'Some test data could not be cleared. ' + errors.join(' ') : 'Local storage, IndexedDB and Web SQL test data cleared.';
      if (usedAppCache) {
        text += ' Safari does not let a web page delete an Application Cache. Offline test files may remain in this website’s data. They are used again if you repeat the test.';
      }
      cleanupEl.textContent = text;
    }

    function testAppCache(token, done) {
      var index = 0, best = 0;
      if (!window.applicationCache) {
        show('appcache','Offline room found',null,'Application Cache is not available in this browser.');
        done();
        return;
      }
      function next() {
        if (token !== run) { return; }
        if (index >= tiers.length) {
          show('appcache','Offline room found',best,'The largest size in this test was saved. There may be room for more.');
          done();
          return;
        }
        var size = tiers[index], last = new Date().getTime(), lastProgress = '', ended = false;
        removeFrame(false);
        progress('Offline test: saving ' + size + ' MB. Tap Allow or Increase if asked.');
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
            progress('Offline test: saving ' + size + ' MB — ' + Math.min(s.loaded,s.total) + ' of ' + s.total + ' files.');
            if (s.done) {
              ended = true;
              removeFrame(false);
              if (s.ok) {
                best = size * MB;
                show('appcache','Offline room found',best,'Saved so far.');
                index++;
                later(next,100,token);
              } else {
                show('appcache','Offline room found',best,'Stopped at ' + size + ' MB. ' + s.message);
                done();
              }
              return;
            }
          }
          if (new Date().getTime() - last > waitLimit) {
            ended = true;
            removeFrame(true);
            show('appcache','Offline room found',best,'Stopped at ' + size + ' MB because there was no progress.');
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
        progress('Local storage: ' + format(bytes) + ' MB of text saved.');
        if (level < sizes.length) { later(step,10,token); return; }
        clearLocalChunks();
        show('local','Local storage',bytes,'Amount of text saved. Safari may count each character as 2 bytes.');
        done();
      }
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
        req.onsuccess = end;
        req.onerror = end;
        req.onblocked = end;
      } catch (e) { end(); }
      later(end,5000);
    }

    function testIDB(token, done) {
      var factory = getIDB(), bytes = 0, count = 0, finished = false, watchdog = null;
      if (!factory) {
        show('idb','IndexedDB',null,'IndexedDB is not available.');
        done();
        return;
      }
      function end(note) {
        if (finished) { return; }
        finished = true;
        if (watchdog) { clearTimeout(watchdog); }
        show('idb','IndexedDB',bytes,note);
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
          tx.oncomplete = function () {
            if (finished || token !== run) { return; }
            bytes += MB;
            count++;
            progress('IndexedDB: ' + count + ' of up to ' + idbCap + ' MB saved.');
            later(write,0,token);
          };
          tx.onerror = function (e) {
            end('Stopped: ' + errorText(tx.error || (e && e.target && e.target.error) || 'storage limit or browser error'));
          };
          tx.onabort = function () {
            end('Stopped: ' + errorText(tx.error || 'storage limit or browser error'));
          };
          store.put(chunk,count);
        } catch (e) { end('Stopped: ' + errorText(e)); }
      }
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
      later(end,5000);
    }

    function testSQL(token,done) {
      var count = 0, finished = false, watchdog = null, requested = Math.min(5,sqlCap), retried = false;
      if (typeof window.openDatabase !== 'function') {
        show('sql','Web SQL',null,'Web SQL is not available in this browser.');
        done();
        return;
      }
      function end(note) {
        if (finished) { return; }
        finished = true;
        if (watchdog) { clearTimeout(watchdog); }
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
        if (!retried && requested < sqlCap) {
          retried = true;
          var nextSize = requested < 10 ? 10 : requested < 25 ? 25 : requested < 50 ? 50 : requested < 100 ? 100 : 200;
          if (nextSize > sqlCap) { nextSize = sqlCap; }
          try { open(nextSize); write(); return; }
          catch (e) { end('Stopped: ' + errorText(e)); return; }
        }
        end('Stopped: ' + errorText(err || 'storage limit or browser error'));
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
            var sizes = [10,25,50,100,200], i;
            for (i = 0; i < sizes.length; i++) {
              if (sizes[i] > count) { open(Math.min(sizes[i],sqlCap)); break; }
            }
          }
          sql.transaction(function (tx) {
            tx.executeSql('CREATE TABLE IF NOT EXISTS filler (id INTEGER PRIMARY KEY, data TEXT)');
            tx.executeSql('INSERT OR REPLACE INTO filler (id, data) VALUES (?, ?)',[count,chunk]);
          },failed,function () {
            if (finished || token !== run) { return; }
            count++;
            retried = false;
            progress('Web SQL: ' + count + ' of up to ' + sqlCap + ' MB saved.');
            later(write,0,token);
          });
        } catch (e) { failed(e); }
      }
      progress('Checking Web SQL. Tap Allow or Increase if asked.');
      arm();
      try { open(requested); write(); }
      catch (e) { end('Could not open Web SQL: ' + errorText(e)); }
    }

    function start() {
      if (busy) { return; }
      run++;
      var token = run;
      setBusy(true);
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
          progress('Clearing test data…');
          cleanup(function (errors) {
            if (token !== run) { return; }
            chunk = null;
            progress('Test finished. The 500 largest concordance pages need about 24 MB.');
            cleanupMessage(errors);
            setBusy(false);
          },hasSQLMarker());
        };
        var sqlStep = guarded('sql',testSQL,finish);
        var idbStep = guarded('idb',testIDB,sqlStep);
        var localStep = guarded('local',testLocal,idbStep);
        guarded('appcache',testAppCache,localStep)();
      },hasSQLMarker());
    }

    function clear() {
      run++;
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
        progress(errors.length ? 'Clearing needs another try.' : 'Test data clearing finished.');
        cleanupMessage(errors);
        setBusy(false);
      },true);
    }

    startBtn.onclick = start;
    clearBtn.onclick = clear;
    var api = {start:start,clear:clear,getResults:function () { return results; }};
    root.bibliaStorageTest = api;

    try {
      if (window.localStorage.getItem(MARKER)) {
        clear();
      }
    } catch (ignore) {}
    if (usedAppCache && !cleanupEl.textContent) {
      cleanupEl.textContent = 'Offline files from an earlier test may still be stored in this website’s Application Cache.';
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
