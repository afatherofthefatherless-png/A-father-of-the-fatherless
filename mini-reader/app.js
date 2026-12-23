/* KJB Reader for older Safari (iOS 9.3.5). Strict ES5: var, function, XMLHttpRequest only.
   Text: verified 1769 King James Bible repository, one book file at a time (books/CODE.json). */
(function () {
  'use strict';

  var BOOKS = [
    ['GEN', 'Genesis', 50, 'OT'],
    ['EXO', 'Exodus', 40, 'OT'],
    ['LEV', 'Leviticus', 27, 'OT'],
    ['NUM', 'Numbers', 36, 'OT'],
    ['DEU', 'Deuteronomy', 34, 'OT'],
    ['JOS', 'Joshua', 24, 'OT'],
    ['JDG', 'Judges', 21, 'OT'],
    ['RUT', 'Ruth', 4, 'OT'],
    ['1SA', '1 Samuel', 31, 'OT'],
    ['2SA', '2 Samuel', 24, 'OT'],
    ['1KI', '1 Kings', 22, 'OT'],
    ['2KI', '2 Kings', 25, 'OT'],
    ['1CH', '1 Chronicles', 29, 'OT'],
    ['2CH', '2 Chronicles', 36, 'OT'],
    ['EZR', 'Ezra', 10, 'OT'],
    ['NEH', 'Nehemiah', 13, 'OT'],
    ['EST', 'Esther', 10, 'OT'],
    ['JOB', 'Job', 42, 'OT'],
    ['PSA', 'Psalms', 150, 'OT'],
    ['PRO', 'Proverbs', 31, 'OT'],
    ['ECC', 'Ecclesiastes', 12, 'OT'],
    ['SNG', 'Song of Solomon', 8, 'OT'],
    ['ISA', 'Isaiah', 66, 'OT'],
    ['JER', 'Jeremiah', 52, 'OT'],
    ['LAM', 'Lamentations', 5, 'OT'],
    ['EZK', 'Ezekiel', 48, 'OT'],
    ['DAN', 'Daniel', 12, 'OT'],
    ['HOS', 'Hosea', 14, 'OT'],
    ['JOL', 'Joel', 3, 'OT'],
    ['AMO', 'Amos', 9, 'OT'],
    ['OBA', 'Obadiah', 1, 'OT'],
    ['JON', 'Jonah', 4, 'OT'],
    ['MIC', 'Micah', 7, 'OT'],
    ['NAM', 'Nahum', 3, 'OT'],
    ['HAB', 'Habakkuk', 3, 'OT'],
    ['ZEP', 'Zephaniah', 3, 'OT'],
    ['HAG', 'Haggai', 2, 'OT'],
    ['ZEC', 'Zechariah', 14, 'OT'],
    ['MAL', 'Malachi', 4, 'OT'],
    ['MAT', 'Matthew', 28, 'NT'],
    ['MRK', 'Mark', 16, 'NT'],
    ['LUK', 'Luke', 24, 'NT'],
    ['JHN', 'John', 21, 'NT'],
    ['ACT', 'Acts', 28, 'NT'],
    ['ROM', 'Romans', 16, 'NT'],
    ['1CO', '1 Corinthians', 16, 'NT'],
    ['2CO', '2 Corinthians', 13, 'NT'],
    ['GAL', 'Galatians', 6, 'NT'],
    ['EPH', 'Ephesians', 6, 'NT'],
    ['PHP', 'Philippians', 4, 'NT'],
    ['COL', 'Colossians', 4, 'NT'],
    ['1TH', '1 Thessalonians', 5, 'NT'],
    ['2TH', '2 Thessalonians', 3, 'NT'],
    ['1TI', '1 Timothy', 6, 'NT'],
    ['2TI', '2 Timothy', 4, 'NT'],
    ['TIT', 'Titus', 3, 'NT'],
    ['PHM', 'Philemon', 1, 'NT'],
    ['HEB', 'Hebrews', 13, 'NT'],
    ['JAS', 'James', 5, 'NT'],
    ['1PE', '1 Peter', 5, 'NT'],
    ['2PE', '2 Peter', 3, 'NT'],
    ['1JN', '1 John', 5, 'NT'],
    ['2JN', '2 John', 1, 'NT'],
    ['3JN', '3 John', 1, 'NT'],
    ['JUD', 'Jude', 1, 'NT'],
    ['REV', 'Revelation', 22, 'NT']
  ];

  var SIZES = [18, 20, 22, 24, 27, 30, 34, 38, 42, 46];
  var DEFAULT_SIZE = 3; /* 24px */
  var KEY_BOOK = 'kjbMiniReader.book';
  var KEY_CHAPTER = 'kjbMiniReader.chapter';
  var KEY_SIZE = 'kjbMiniReader.size';

  var state = { book: 0, chapter: 1, size: DEFAULT_SIZE, pickBook: 0 };
  var cache = { index: -1, data: null };
  var loadToken = 0;

  function $(id) { return document.getElementById(id); }

  function lsGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function lsSet(key, value) {
    try { window.localStorage.setItem(key, String(value)); } catch (e) {}
  }

  function toInt(value) {
    if (value === null || value === undefined || value === '') { return NaN; }
    if (!/^-?\d+$/.test(String(value))) { return NaN; }
    return parseInt(value, 10);
  }

  function bookLabel(index) {
    var n = index + 1;
    return (n < 10 ? '0' + n : String(n)) + ' ' + BOOKS[index][1];
  }

  function findBook(code) {
    for (var i = 0; i < BOOKS.length; i++) {
      if (BOOKS[i][0] === code) { return i; }
    }
    return -1;
  }

  function hasClass(el, name) {
    return (' ' + el.className + ' ').indexOf(' ' + name + ' ') !== -1;
  }
  function addClass(el, name) {
    if (!hasClass(el, name)) { el.className = el.className ? el.className + ' ' + name : name; }
  }

  function on(el, type, fn) {
    if (el.addEventListener) { el.addEventListener(type, fn, false); }
    else if (el.attachEvent) { el.attachEvent('on' + type, fn); }
  }

  function clearNode(el) {
    while (el.firstChild) { el.removeChild(el.firstChild); }
  }

  function makeButton(cls, label, onTap) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.appendChild(document.createTextNode(label));
    on(b, 'click', onTap);
    return b;
  }

  /* ---------- saved place and text size ---------- */

  function restore() {
    var b = findBook(lsGet(KEY_BOOK));
    var c = toInt(lsGet(KEY_CHAPTER));
    var s = toInt(lsGet(KEY_SIZE));
    if (b >= 0) {
      state.book = b;
      if (!isNaN(c) && c >= 1 && c <= BOOKS[b][2]) { state.chapter = c; }
    }
    if (!isNaN(s) && s >= 0 && s < SIZES.length) { state.size = s; }
  }

  function savePlace() {
    lsSet(KEY_BOOK, BOOKS[state.book][0]);
    lsSet(KEY_CHAPTER, state.chapter);
  }

  function applySize() {
    $('reading').style.fontSize = SIZES[state.size] + 'px';
    $('smaller').disabled = state.size === 0;
    $('bigger').disabled = state.size === SIZES.length - 1;
  }

  function changeSize(step) {
    var n = state.size + step;
    if (n < 0 || n >= SIZES.length) { return; }
    state.size = n;
    applySize();
    lsSet(KEY_SIZE, n);
  }

  /* ---------- loading one book ---------- */

  function loadBook(index, done) {
    if (cache.index === index && cache.data) { done(null, cache.data); return; }
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'books/' + BOOKS[index][0] + '.json', true);
    xhr.onreadystatechange = function () {
      var data;
      if (xhr.readyState !== 4) { return; }
      if ((xhr.status >= 200 && xhr.status < 300) || (xhr.status === 0 && xhr.responseText)) {
        try { data = JSON.parse(xhr.responseText); } catch (e) { data = null; }
        if (data && data.chapters) {
          cache.index = index;
          cache.data = data;
          done(null, data);
          return;
        }
      }
      done('Could not load ' + BOOKS[index][1] + '. Please check the connection and try again.', null);
    };
    try { xhr.send(null); } catch (e) { done('Could not load ' + BOOKS[index][1] + '.', null); }
  }

  /* ---------- drawing a chapter ---------- */

  function addVerseText(parent, text, spans) {
    var pos = 0, i, s, span;
    if (!spans || !spans.length) {
      parent.appendChild(document.createTextNode(text));
      return;
    }
    for (i = 0; i < spans.length; i++) {
      s = spans[i];
      if (s[0] > pos) { parent.appendChild(document.createTextNode(text.substring(pos, s[0]))); }
      span = document.createElement('span');
      span.className = 'red';
      span.appendChild(document.createTextNode(text.substring(s[0], s[1])));
      parent.appendChild(span);
      pos = s[1];
    }
    if (pos < text.length) { parent.appendChild(document.createTextNode(text.substring(pos))); }
  }

  /* ---------- per-verse notes (saved on this device only) ---------- */

  var NOTE_PREFIX = 'kjb_mini_note_';
  var SVG_NS = 'http://www.w3.org/2000/svg';

  function trimText(s) {
    return String(s).replace(/^\s+|\s+$/g, '');
  }

  function removeClass(el, name) {
    var parts = (' ' + el.className + ' ').split(' ' + name + ' ');
    el.className = trimText(parts.join(' ')).replace(/\s+/g, ' ');
  }

  function noteKey(bookIndex, chapter, verse) {
    return NOTE_PREFIX + BOOKS[bookIndex][0] + '_' + chapter + '_' + verse;
  }

  /* Returns the saved note, or '' when there is none or storage cannot be read. */
  function readNote(key) {
    var v;
    try { v = window.localStorage.getItem(key); } catch (e) { return ''; }
    if (v === null || v === undefined) { return ''; }
    return String(v);
  }

  function hasNote(key) {
    return trimText(readNote(key)) !== '';
  }

  /* Saves the note; an empty (or spaces-only) note deletes the key. Returns true on success. */
  function writeNote(key, value) {
    try {
      if (trimText(value) === '') {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, String(value));
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function saveErrorText(e) {
    var name = e && e.name ? String(e.name) : '';
    if (e && (e.code === 22 || e.code === 1014 || name.indexOf('QuotaExceeded') !== -1)) {
      return 'This note could not be saved: the storage on this iPad is full.';
    }
    return 'This note could not be saved: storage is blocked on this iPad (Private Browsing or cookies turned off).';
  }

  /* Like writeNote, but also says why it failed. */
  function writeNoteWhy(key, value) {
    try {
      if (trimText(value) === '') {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, String(value));
      }
      return null;
    } catch (e) {
      return saveErrorText(e);
    }
  }

  function penIcon() {
    var svg = document.createElementNS(SVG_NS, 'svg');
    var path = document.createElementNS(SVG_NS, 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    path.setAttribute('fill', 'currentColor');
    path.setAttribute('d', 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z');
    svg.appendChild(path);
    return svg;
  }

  function setNoteColour(btn, saved) {
    if (saved) { addClass(btn, 'note-saved'); }
    else { removeClass(btn, 'note-saved'); }
  }

  function showNoteWarning(warn, text) {
    warn.firstChild.nodeValue = text || '';
    warn.style.display = text ? 'block' : 'none';
  }

  function closeNoteEditor(editor, area) {
    var key = editor.getAttribute('data-key');
    var btn = editor.noteButton;
    var why;
    if (area) {
      why = writeNoteWhy(key, area.value);
      if (why) { showNoteWarning(editor.noteWarning, why); }
    }
    editor.style.display = 'none';
    if (btn) {
      setNoteColour(btn, hasNote(key));
      btn.setAttribute('aria-expanded', 'false');
    }
  }

  function makeNoteParts(bookIndex, chapter, verse) {
    var key = noteKey(bookIndex, chapter, verse);
    var ref = BOOKS[bookIndex][1] + ' ' + chapter + ':' + verse;
    var cell = document.createElement('div');
    var btn = document.createElement('button');
    var editor = document.createElement('div');
    var area = document.createElement('textarea');
    var warn = document.createElement('p');
    var close = document.createElement('button');

    cell.className = 'note-cell';
    btn.type = 'button';
    btn.className = 'note-box';
    btn.setAttribute('aria-label', 'Note for ' + ref);
    btn.setAttribute('aria-expanded', 'false');
    btn.appendChild(penIcon());
    setNoteColour(btn, hasNote(key));
    cell.appendChild(btn);

    editor.className = 'note-editor';
    editor.style.display = 'none';
    editor.setAttribute('data-key', key);
    area.className = 'note-text';
    area.setAttribute('rows', '4');
    area.setAttribute('placeholder', 'Write a note for ' + ref + '...');
    area.setAttribute('aria-label', 'Note for ' + ref);
    area.setAttribute('autocorrect', 'on');
    area.setAttribute('spellcheck', 'true');
    warn.className = 'note-warning';
    warn.style.display = 'none';
    warn.appendChild(document.createTextNode(''));
    close.type = 'button';
    close.className = 'note-close';
    close.appendChild(document.createTextNode('Close'));
    editor.appendChild(area);
    editor.appendChild(warn);
    editor.appendChild(close);
    editor.noteButton = btn;
    editor.noteWarning = warn;

    function saveNow() {
      var why = writeNoteWhy(key, area.value);
      showNoteWarning(warn, why);
      setNoteColour(btn, hasNote(key));
    }
    on(area, 'input', saveNow);
    on(area, 'change', saveNow);
    on(area, 'blur', saveNow);
    on(btn, 'click', function () {
      if (editor.style.display === 'none') {
        area.value = readNote(key);
        showNoteWarning(warn, null);
        editor.style.display = 'block';
        btn.setAttribute('aria-expanded', 'true');
        try { area.focus(); } catch (e) {}
      } else {
        closeNoteEditor(editor, area);
      }
    });
    on(close, 'click', function () {
      closeNoteEditor(editor, area);
    });
    return { cell: cell, editor: editor };
  }

  /* Save any open note editors before the chapter is redrawn or left. */
  function saveOpenNotes() {
    var list = $('verses').getElementsByTagName('div');
    var i, ed;
    for (i = 0; i < list.length; i++) {
      ed = list[i];
      if (ed.className === 'note-editor' && ed.style.display !== 'none') {
        writeNote(ed.getAttribute('data-key'), ed.getElementsByTagName('textarea')[0].value);
      }
    }
  }

  function drawChapter(data) {
    var box = $('verses');
    var verses = data.chapters[state.chapter - 1] || [];
    var i, v, text, spans, title, p, num, body, h, wrap, main, parts;
    saveOpenNotes();
    clearNode(box);
    h = document.createElement('h1');
    h.className = 'chapter-title';
    h.appendChild(document.createTextNode(bookLabel(state.book) + ' ' + state.chapter));
    box.appendChild(h);
    for (i = 0; i < verses.length; i++) {
      v = verses[i];
      if (typeof v === 'string') { text = v; spans = null; title = null; }
      else { text = v.t; spans = v.r || null; title = v.h || null; }
      if (title) {
        p = document.createElement('p');
        p.className = 'psalm-title';
        p.appendChild(document.createTextNode(title));
        box.appendChild(p);
        if (text.substring(0, title.length) === title) {
          text = text.substring(title.length).replace(/^\s+/, '');
          if (spans) {
            var shifted = [];
            for (var k = 0; k < spans.length; k++) {
              shifted.push([spans[k][0] - (v.t.length - text.length), spans[k][1] - (v.t.length - text.length)]);
            }
            spans = shifted;
          }
        }
      }
      wrap = document.createElement('div');
      wrap.className = 'verse-block';
      p = document.createElement('div');
      p.className = 'verse';
      main = document.createElement('div');
      main.className = 'verse-main';
      num = document.createElement('span');
      num.className = 'verse-number';
      num.appendChild(document.createTextNode(String(i + 1)));
      main.appendChild(num);
      body = document.createElement('span');
      body.className = 'verse-text';
      addVerseText(body, text, spans);
      main.appendChild(body);
      p.appendChild(main);
      parts = makeNoteParts(state.book, state.chapter, i + 1);
      p.appendChild(parts.cell);
      wrap.appendChild(p);
      wrap.appendChild(parts.editor);
      box.appendChild(wrap);
    }
  }

  function updateChrome() {
    var b = BOOKS[state.book];
    $('bookBtn').firstChild.nodeValue = bookLabel(state.book);
    $('chapterBtn').firstChild.nodeValue = 'Chapter ' + state.chapter;
    document.title = b[1] + ' ' + state.chapter + ' | King James Bible';
    var atStart = state.book === 0 && state.chapter === 1;
    var atEnd = state.book === BOOKS.length - 1 && state.chapter === b[2];
    $('prevTop').disabled = atStart;
    $('prevBottom').disabled = atStart;
    $('nextTop').disabled = atEnd;
    $('nextBottom').disabled = atEnd;
    var prev = previousPlace(), next = nextPlace();
    $('prevBottom').firstChild.nodeValue = prev ? '\u2039 ' + label(prev) : '\u2039 Previous';
    $('nextBottom').firstChild.nodeValue = next ? label(next) + ' \u203A' : 'Next \u203A';
  }

  function label(place) {
    return BOOKS[place.book][1] + ' ' + place.chapter;
  }

  function previousPlace() {
    if (state.chapter > 1) { return { book: state.book, chapter: state.chapter - 1 }; }
    if (state.book > 0) { return { book: state.book - 1, chapter: BOOKS[state.book - 1][2] }; }
    return null;
  }

  function nextPlace() {
    if (state.chapter < BOOKS[state.book][2]) { return { book: state.book, chapter: state.chapter + 1 }; }
    if (state.book < BOOKS.length - 1) { return { book: state.book + 1, chapter: 1 }; }
    return null;
  }

  function scrollTop() {
    try { window.scrollTo(0, 0); } catch (e) {}
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;
  }

  function show(book, chapter) {
    var token = ++loadToken;
    state.book = book;
    state.chapter = chapter;
    updateChrome();
    $('status').firstChild.nodeValue = 'Loading\u2026';
    $('status').style.display = 'block';
    loadBook(book, function (err, data) {
      if (token !== loadToken) { return; }
      if (err) {
        saveOpenNotes();
        clearNode($('verses'));
        $('status').firstChild.nodeValue = err;
        return;
      }
      $('status').style.display = 'none';
      drawChapter(data);
      savePlace();
      scrollTop();
    });
  }

  function goPrevious() {
    var p = previousPlace();
    if (p) { show(p.book, p.chapter); }
  }
  function goNext() {
    var n = nextPlace();
    if (n) { show(n.book, n.chapter); }
  }

  /* ---------- pickers ---------- */

  function openOverlay(id) {
    $('booksOverlay').style.display = 'none';
    $('chaptersOverlay').style.display = 'none';
    $(id).style.display = 'block';
    $(id).scrollTop = 0;
  }

  function closeOverlays() {
    $('booksOverlay').style.display = 'none';
    $('chaptersOverlay').style.display = 'none';
  }

  function padBook(index) {
    var n = index + 1;
    return n < 10 ? '0' + n : String(n);
  }

  function makeBookButton(index) {
    var b = document.createElement('button');
    var num = document.createElement('span');
    b.type = 'button';
    b.className = 'book-choice';
    num.className = 'book-num';
    num.appendChild(document.createTextNode(padBook(index)));
    b.appendChild(num);
    b.appendChild(document.createTextNode(BOOKS[index][1]));
    if (index === state.book) { addClass(b, 'current'); }
    on(b, 'click', function () {
      state.pickBook = index;
      openChapterPicker();
    });
    return b;
  }

  function appendBookGroup(list, title, start, end) {
    var hd = document.createElement('h2');
    var cols = document.createElement('div');
    var leftCol = document.createElement('div');
    var rightCol = document.createElement('div');
    var count = end - start;
    var split = start + Math.ceil(count / 2);
    var i;
    hd.className = 'group-title';
    hd.appendChild(document.createTextNode(title));
    list.appendChild(hd);
    cols.className = 'book-cols';
    leftCol.className = 'book-col';
    rightCol.className = 'book-col';
    for (i = start; i < split; i++) {
      leftCol.appendChild(makeBookButton(i));
    }
    for (i = split; i < end; i++) {
      rightCol.appendChild(makeBookButton(i));
    }
    cols.appendChild(leftCol);
    cols.appendChild(rightCol);
    list.appendChild(cols);
  }

  function buildBookList() {
    var list = $('bookList');
    clearNode(list);
    appendBookGroup(list, 'Old Testament', 0, 39);
    appendBookGroup(list, 'New Testament', 39, BOOKS.length);
  }

  function openBookPicker() {
    buildBookList();
    openOverlay('booksOverlay');
  }

  function openChapterPicker() {
    var grid = $('chapterGrid');
    var book = state.pickBook;
    var i;
    $('chaptersTitle').firstChild.nodeValue = bookLabel(book);
    clearNode(grid);
    for (i = 1; i <= BOOKS[book][2]; i++) {
      (function (chapter) {
        var b = makeButton('chapter-choice', String(chapter), function () {
          closeOverlays();
          show(book, chapter);
        });
        if (book === state.book && chapter === state.chapter) { addClass(b, 'current'); }
        grid.appendChild(b);
      })(i);
    }
    openOverlay('chaptersOverlay');
  }

  function start() {
    restore();
    applySize();

    on($('swordBtn'), 'click', openBookPicker);
    on($('bookBtn'), 'click', openBookPicker);
    on($('chapterBtn'), 'click', function () { state.pickBook = state.book; openChapterPicker(); });
    on($('smaller'), 'click', function () { changeSize(-1); });
    on($('bigger'), 'click', function () { changeSize(1); });
    on($('prevTop'), 'click', goPrevious);
    on($('prevBottom'), 'click', goPrevious);
    on($('nextTop'), 'click', goNext);
    on($('nextBottom'), 'click', goNext);
    on($('booksClose'), 'click', closeOverlays);
    on($('chaptersClose'), 'click', closeOverlays);
    on($('chaptersBack'), 'click', openBookPicker);
    on(window, 'pagehide', saveOpenNotes);
    on(window, 'beforeunload', saveOpenNotes);

    show(state.book, state.chapter);
  }

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    start();
  } else {
    on(document, 'DOMContentLoaded', start);
  }
})();

(function () {
  var ac = window.applicationCache;
  var note = document.getElementById('offlineNote');
  if (!ac || !note) { return; }
  var stage = 'starting';
  var loadedCount = 0;
  var totalCount = 0;
  function setNote(text) {
    note.textContent = text;
  }
  function isStorageBlocked() {
    try {
      window.localStorage.setItem('_kjb_t', '1');
      window.localStorage.removeItem('_kjb_t');
      return false;
    } catch (err) {
      return true;
    }
  }
  ac.addEventListener('checking', function () {
    stage = 'checking';
    setNote('Checking offline copy...');
  }, false);
  ac.addEventListener('downloading', function () {
    stage = 'downloading';
    loadedCount = 0;
    totalCount = 0;
    setNote('Saving Bible for offline reading...');
  }, false);
  ac.addEventListener('progress', function (e) {
    stage = 'downloading';
    if (e && e.lengthComputable && e.total > 0) {
      loadedCount = e.loaded;
      totalCount = e.total;
      setNote('Saving for offline reading (' + e.loaded + ' of ' + e.total + ')...');
    }
  }, false);
  ac.addEventListener('cached', function () {
    setNote('Saved for offline reading');
  }, false);
  ac.addEventListener('noupdate', function () {
    setNote('Saved for offline reading');
  }, false);
  ac.addEventListener('updateready', function () {
    try { ac.swapCache(); } catch (err) {}
    setNote('Updated for offline reading');
  }, false);
  ac.addEventListener('error', function (e) {
    if (ac.status === ac.IDLE || ac.status === ac.UPDATEREADY) {
      setNote('Saved for offline reading');
      return;
    }
    var parts = [];
    if (e && e.reason) {
      parts.push(String(e.reason));
    }
    if (e && e.message) {
      parts.push(String(e.message));
    }
    if (e && typeof e.status === 'number' && e.status > 0) {
      parts.push('HTTP ' + e.status);
    }
    if (e && e.url) {
      var u = String(e.url);
      var idx = u.indexOf('/mini/');
      parts.push(idx !== -1 ? u.slice(idx) : u);
    }
    if (isStorageBlocked()) {
      parts.push('storage blocked (Private Browsing or cookies off)');
    }
    if (totalCount > 0) {
      parts.push('at ' + loadedCount + ' of ' + totalCount);
    } else {
      parts.push('while ' + stage);
    }
    if (navigator.onLine === false) {
      parts.push('device offline');
    }
    setNote('Offline save failed: ' + parts.join(' - '));
  }, false);
  if (ac.status === ac.IDLE) {
    setNote('Saved for offline reading');
  } else if (ac.status === ac.UPDATEREADY) {
    try { ac.swapCache(); } catch (err) {}
    setNote('Updated for offline reading');
  } else if (ac.status === ac.CHECKING || ac.status === ac.DOWNLOADING) {
    setNote('Checking offline copy...');
  }
})();
