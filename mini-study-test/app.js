/* Biblia Study for iPad mini iOS 9.3.5. Strict ES5. */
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
  var DEFAULT_SIZE = 3;
  var PREFIX = 'miniStudy.';
  var KEY_TAB = PREFIX + 'tab';
  var KEY_BOOK = PREFIX + 'bible.book';
  var KEY_CHAPTER = PREFIX + 'bible.chapter';
  var KEY_SIZE = PREFIX + 'bible.size';
  var KEY_SCROLL = PREFIX + 'bible.scroll';
  var KEY_LIB_BOOK = PREFIX + 'library.book';
  var KEY_LIB_SCROLL = PREFIX + 'library.scroll';
  var KEY_LIB_JSON = PREFIX + 'library.json';
  var KEY_SND_JSON = PREFIX + 'sounds.json';
  var KEY_VERSION = PREFIX + 'version';
  var KEY_RECENT = PREFIX + 'bible.recent';
  var BOOK_PREFIX = PREFIX + 'bible.bookfile.';

  var state = {
    tab: 'bible',
    book: 0,
    chapter: 1,
    size: DEFAULT_SIZE,
    pickBook: 0,
    restoreScroll: null,
    library: null,
    sounds: null,
    version: { contentVersion: '1', updated: '2026-12-27' },
    libOpen: null,
    soundGroup: 'All',
    soundQuery: '',
    cardIndex: 0,
    cardSide: 'front'
  };
  var bookCache = { index: -1, data: null };
  var loadToken = 0;
  var scrollTimer = null;
  var started = false;

  function $(id) { return document.getElementById(id); }

  function lsGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function lsRemove(key) {
    try { window.localStorage.removeItem(key); } catch (e) {}
  }
  function recentList() {
    var raw = lsGet(KEY_RECENT);
    var list = [];
    if (!raw) { return list; }
    try { list = JSON.parse(raw); } catch (e) { list = []; }
    if (!list || typeof list.length !== 'number') { return []; }
    return list;
  }
  function dropOldestBook() {
    var list = recentList();
    var code;
    if (!list.length) { return false; }
    code = list.shift();
    lsRemove(BOOK_PREFIX + code);
    try { window.localStorage.setItem(KEY_RECENT, JSON.stringify(list)); } catch (e) {}
    return true;
  }
  function lsSet(key, value) {
    var text = String(value);
    var tries = 0;
    while (tries < 8) {
      try {
        window.localStorage.setItem(key, text);
        return true;
      } catch (e) {
        if (!dropOldestBook()) { return false; }
      }
      tries += 1;
    }
    return false;
  }

  function rememberBookFile(code, text) {
    var list = recentList();
    var i;
    var next = [];
    for (i = 0; i < list.length; i++) {
      if (list[i] !== code) { next.push(list[i]); }
    }
    next.push(code);
    while (next.length > 6) {
      lsRemove(BOOK_PREFIX + next.shift());
    }
    lsSet(BOOK_PREFIX + code, text);
    lsSet(KEY_RECENT, JSON.stringify(next));
  }

  function toInt(value) {
    if (value === null || value === undefined || value === '') { return NaN; }
    if (!/^-?\d+$/.test(String(value))) { return NaN; }
    return parseInt(value, 10);
  }

  function on(el, type, fn) {
    if (!el) { return; }
    if (el.addEventListener) { el.addEventListener(type, fn, false); }
    else if (el.attachEvent) { el.attachEvent('on' + type, fn); }
  }

  function clearNode(el) {
    while (el.firstChild) { el.removeChild(el.firstChild); }
  }

  function textNode(text) {
    return document.createTextNode(text == null ? '' : String(text));
  }

  function hasClass(el, name) {
    return (' ' + el.className + ' ').indexOf(' ' + name + ' ') !== -1;
  }
  function addClass(el, name) {
    if (!hasClass(el, name)) { el.className = el.className ? el.className + ' ' + name : name; }
  }
  function removeClass(el, name) {
    var parts = (' ' + el.className + ' ').split(' ' + name + ' ');
    el.className = parts.join(' ').replace(/^\s+|\s+$/g, '');
  }

  function bookLabel(index) {
    var n = index + 1;
    return (n < 10 ? '0' + n : String(n)) + ' ' + BOOKS[index][1];
  }
  function findBook(code) {
    var i;
    for (i = 0; i < BOOKS.length; i++) {
      if (BOOKS[i][0] === code) { return i; }
    }
    return -1;
  }

  function scrollY() {
    var y = window.pageYOffset;
    if (typeof y !== 'number') {
      y = document.documentElement.scrollTop || document.body.scrollTop || 0;
    }
    return y;
  }
  function setScroll(y) {
    try { window.scrollTo(0, y); } catch (e) {}
    document.body.scrollTop = y;
    document.documentElement.scrollTop = y;
  }

  function xhrGet(url, done) {
    var xhr = new XMLHttpRequest();
    var finished = false;
    function finish(err, text, status) {
      if (finished) { return; }
      finished = true;
      done(err, text, status);
    }
    try {
      xhr.open('GET', url, true);
    } catch (e) {
      finish('open', null, 0);
      return;
    }
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) { return; }
      if ((xhr.status >= 200 && xhr.status < 300) || (xhr.status === 0 && xhr.responseText)) {
        finish(null, xhr.responseText, xhr.status);
      } else {
        finish('http', null, xhr.status);
      }
    };
    try { xhr.send(null); } catch (e2) { finish('send', null, 0); }
  }

  function parseJSON(text) {
    try { return JSON.parse(text); } catch (e) { return null; }
  }

  /* ---------- tabs ---------- */

  function showTab(name, keepScroll) {
    var panels = {
      bible: 'panelBible',
      library: 'panelLibrary',
      sounds: 'panelSounds',
      update: 'panelUpdate'
    };
    var tabs = {
      bible: 'tabBible',
      library: 'tabLibrary',
      sounds: 'tabSounds',
      update: 'tabUpdate'
    };
    var key;
    if (!panels[name]) { name = 'bible'; }
    stopCardAudio();
    state.tab = name;
    for (key in panels) {
      if (panels.hasOwnProperty(key)) {
        $(panels[key]).style.display = key === name ? 'block' : 'none';
        if (key === name) { addClass($(tabs[key]), 'current'); }
        else { removeClass($(tabs[key]), 'current'); }
      }
    }
    lsSet(KEY_TAB, name);
    if (name === 'update') { drawUpdate(); }
    if (name === 'library') { drawLibrary(); }
    if (name === 'sounds') { drawSounds(); }
    if (!keepScroll) { setScroll(0); }
  }

  /* ---------- Bible ---------- */

  function restoreBible() {
    var b = findBook(lsGet(KEY_BOOK));
    var c = toInt(lsGet(KEY_CHAPTER));
    var s = toInt(lsGet(KEY_SIZE));
    var y = toInt(lsGet(KEY_SCROLL));
    if (b >= 0) {
      state.book = b;
      if (!isNaN(c) && c >= 1 && c <= BOOKS[b][2]) { state.chapter = c; }
    }
    if (!isNaN(s) && s >= 0 && s < SIZES.length) { state.size = s; }
    if (!isNaN(y) && y > 0) { state.restoreScroll = y; }
  }

  function savePlace() {
    lsSet(KEY_BOOK, BOOKS[state.book][0]);
    lsSet(KEY_CHAPTER, state.chapter);
  }

  function applySize() {
    $('bibleReading').style.fontSize = SIZES[state.size] + 'px';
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

  function loadBook(index, done) {
    var code = BOOKS[index][0];
    if (bookCache.index === index && bookCache.data) {
      done(null, bookCache.data);
      return;
    }
    xhrGet('books/' + code + '.json', function (err, text) {
      var data = null;
      var saved;
      if (!err && text) {
        data = parseJSON(text);
        if (data && data.chapters) {
          bookCache.index = index;
          bookCache.data = data;
          rememberBookFile(code, text);
          done(null, data);
          return;
        }
      }
      saved = lsGet(BOOK_PREFIX + code);
      if (saved) {
        data = parseJSON(saved);
        if (data && data.chapters) {
          bookCache.index = index;
          bookCache.data = data;
          done(null, data);
          return;
        }
      }
      done('Could not load ' + BOOKS[index][1] + '. If you are offline, open this book once while Wi-Fi is on.', null);
    });
  }

  function addVerseText(parent, text, spans) {
    var pos = 0, i, s, span;
    if (!spans || !spans.length) {
      parent.appendChild(textNode(text));
      return;
    }
    for (i = 0; i < spans.length; i++) {
      s = spans[i];
      if (s[0] > pos) { parent.appendChild(textNode(text.substring(pos, s[0]))); }
      span = document.createElement('span');
      span.className = 'red';
      span.appendChild(textNode(text.substring(s[0], s[1])));
      parent.appendChild(span);
      pos = s[1];
    }
    if (pos < text.length) { parent.appendChild(textNode(text.substring(pos))); }
  }

  function drawChapter(data) {
    var box = $('verses');
    var verses = data.chapters[state.chapter - 1] || [];
    var i, v, text, spans, title, p, num, body, h, shifted, k;
    clearNode(box);
    h = document.createElement('h1');
    h.className = 'chapter-title';
    h.appendChild(textNode(bookLabel(state.book) + ' ' + state.chapter));
    box.appendChild(h);
    for (i = 0; i < verses.length; i++) {
      v = verses[i];
      if (typeof v === 'string') { text = v; spans = null; title = null; }
      else { text = v.t; spans = v.r || null; title = v.h || null; }
      if (title) {
        p = document.createElement('p');
        p.className = 'psalm-title';
        p.appendChild(textNode(title));
        box.appendChild(p);
        if (text.substring(0, title.length) === title) {
          text = text.substring(title.length).replace(/^\s+/, '');
          if (spans) {
            shifted = [];
            for (k = 0; k < spans.length; k++) {
              shifted.push([spans[k][0] - (v.t.length - text.length), spans[k][1] - (v.t.length - text.length)]);
            }
            spans = shifted;
          }
        }
      }
      p = document.createElement('p');
      p.className = 'verse';
      num = document.createElement('span');
      num.className = 'verse-number';
      num.appendChild(textNode(String(i + 1)));
      p.appendChild(num);
      body = document.createElement('span');
      body.className = 'verse-text';
      addVerseText(body, text, spans);
      p.appendChild(body);
      box.appendChild(p);
    }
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

  function updateChrome() {
    var b = BOOKS[state.book];
    var atStart = state.book === 0 && state.chapter === 1;
    var atEnd = state.book === BOOKS.length - 1 && state.chapter === b[2];
    $('bookBtn').firstChild.nodeValue = bookLabel(state.book);
    $('chapterBtn').firstChild.nodeValue = 'Chapter ' + state.chapter;
    document.title = b[1] + ' ' + state.chapter + ' | King James Bible';
    $('prevTop').disabled = atStart;
    $('prevBottom').disabled = atStart;
    $('nextTop').disabled = atEnd;
    $('nextBottom').disabled = atEnd;
  }

  function showChapter(book, chapter, keepScroll) {
    var token = ++loadToken;
    state.book = book;
    state.chapter = chapter;
    updateChrome();
    $('bibleStatus').style.display = 'block';
    $('bibleStatus').firstChild.nodeValue = 'Loading\u2026';
    loadBook(book, function (err, data) {
      var y;
      if (token !== loadToken) { return; }
      if (err) {
        clearNode($('verses'));
        $('bibleStatus').firstChild.nodeValue = err;
        return;
      }
      $('bibleStatus').style.display = 'none';
      drawChapter(data);
      savePlace();
      if (keepScroll && state.restoreScroll !== null) {
        y = state.restoreScroll;
        state.restoreScroll = null;
        setScroll(y);
      } else {
        state.restoreScroll = null;
        setScroll(0);
        lsSet(KEY_SCROLL, 0);
      }
    });
  }

  function goPrevious() {
    var p = previousPlace();
    if (p) { showChapter(p.book, p.chapter, false); }
  }
  function goNext() {
    var n = nextPlace();
    if (n) { showChapter(n.book, n.chapter, false); }
  }

  function openOverlay(id) {
    stopCardAudio();
    $('booksOverlay').style.display = 'none';
    $('chaptersOverlay').style.display = 'none';
    $('cardOverlay').style.display = 'none';
    $(id).style.display = 'block';
    $(id).scrollTop = 0;
  }
  function closeOverlays() {
    stopCardAudio();
    $('booksOverlay').style.display = 'none';
    $('chaptersOverlay').style.display = 'none';
    $('cardOverlay').style.display = 'none';
  }

  function makeBookButton(index) {
    var b = document.createElement('button');
    var num = document.createElement('span');
    b.type = 'button';
    b.className = 'book-choice';
    num.className = 'book-num';
    num.appendChild(textNode((index + 1 < 10 ? '0' : '') + String(index + 1)));
    b.appendChild(num);
    b.appendChild(textNode(BOOKS[index][1]));
    if (index === state.book) { addClass(b, 'current-choice'); }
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
    hd.appendChild(textNode(title));
    list.appendChild(hd);
    cols.className = 'book-cols';
    leftCol.className = 'book-col';
    rightCol.className = 'book-col';
    for (i = start; i < split; i++) { leftCol.appendChild(makeBookButton(i)); }
    for (i = split; i < end; i++) { rightCol.appendChild(makeBookButton(i)); }
    cols.appendChild(leftCol);
    cols.appendChild(rightCol);
    list.appendChild(cols);
  }

  function openBookPicker() {
    var list = $('bookList');
    clearNode(list);
    appendBookGroup(list, 'Old Testament', 0, 39);
    appendBookGroup(list, 'New Testament', 39, BOOKS.length);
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
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chapter-choice';
        b.appendChild(textNode(String(chapter)));
        if (book === state.book && chapter === state.chapter) { addClass(b, 'current-choice'); }
        on(b, 'click', function () {
          closeOverlays();
          showChapter(book, chapter, false);
        });
        grid.appendChild(b);
      })(i);
    }
    openOverlay('chaptersOverlay');
  }

  /* ---------- Library ---------- */

  function loadLibrary(done) {
    if (state.library) { done(null, state.library); return; }
    xhrGet('library.json', function (err, text) {
      var data = null;
      var saved;
      if (!err && text) {
        data = parseJSON(text);
        if (data && data.books) {
          state.library = data;
          lsSet(KEY_LIB_JSON, text);
          done(null, data);
          return;
        }
      }
      saved = lsGet(KEY_LIB_JSON);
      data = saved ? parseJSON(saved) : null;
      if (data && data.books) {
        state.library = data;
        done(null, data);
        return;
      }
      done('The Library could not be loaded.', null);
    });
  }

  function findLibBook(id) {
    var books = state.library && state.library.books ? state.library.books : [];
    var i;
    for (i = 0; i < books.length; i++) {
      if (books[i].id === id) { return books[i]; }
    }
    return null;
  }

  function drawLibraryList() {
    var box = $('libraryList');
    var books = state.library.books || [];
    var i, btn, title, blurb, shelf, lastShelf = '';
    $('libraryList').style.display = 'block';
    $('libraryBook').style.display = 'none';
    clearNode(box);
    shelf = document.createElement('h1');
    shelf.className = 'chapter-title';
    shelf.appendChild(textNode('Library'));
    box.appendChild(shelf);
    for (i = 0; i < books.length; i++) {
      (function (book) {
        if (book.shelf && book.shelf !== lastShelf) {
          var h = document.createElement('h2');
          h.className = 'shelf-title';
          h.appendChild(textNode(book.shelf));
          box.appendChild(h);
          lastShelf = book.shelf;
        }
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'library-card';
        title = document.createElement('div');
        title.appendChild(textNode(book.title));
        btn.appendChild(title);
        if (book.blurb) {
          blurb = document.createElement('p');
          blurb.className = 'blurb';
          blurb.appendChild(textNode(book.blurb));
          btn.appendChild(blurb);
        }
        on(btn, 'click', function () {
          state.libOpen = book.id;
          lsSet(KEY_LIB_BOOK, book.id);
          lsSet(KEY_LIB_SCROLL, 0);
          drawLibraryBook(book, false);
        });
        box.appendChild(btn);
      })(books[i]);
    }
  }

  function drawLibraryBook(book, restore) {
    var box = $('libraryBook');
    var blocks = book.blocks || [];
    var i, el, back, y;
    $('libraryList').style.display = 'none';
    box.style.display = 'block';
    clearNode(box);
    back = document.createElement('button');
    back.type = 'button';
    back.className = 'back-list';
    back.appendChild(textNode('\u2039 Library'));
    on(back, 'click', function () {
      state.libOpen = null;
      lsSet(KEY_LIB_BOOK, '');
      lsSet(KEY_LIB_SCROLL, 0);
      drawLibraryList();
      setScroll(0);
    });
    box.appendChild(back);
    for (i = 0; i < blocks.length; i++) {
      el = document.createElement(blocks[i].type === 'h1' || blocks[i].type === 'h2' || blocks[i].type === 'h3' ? blocks[i].type : 'p');
      if (blocks[i].type === 'h2') { el.className = 'lib-h2'; }
      else if (blocks[i].type === 'h3') { el.className = 'lib-h3'; }
      else if (blocks[i].type === 'li' || blocks[i].type === 'ol') {
        el.className = 'lib-li';
        el.appendChild(textNode((blocks[i].type === 'ol' ? (i) : '\u2022 ') ));
      } else { el.className = 'lib-p'; }
      if (blocks[i].type === 'ol') {
        clearNode(el);
        el.appendChild(textNode(String(olNumber(blocks, i)) + '. ' + blocks[i].text));
      } else if (blocks[i].type === 'li') {
        clearNode(el);
        el.appendChild(textNode('\u2022 ' + blocks[i].text));
      } else {
        el.appendChild(textNode(blocks[i].text));
      }
      box.appendChild(el);
    }
    if (restore) {
      y = toInt(lsGet(KEY_LIB_SCROLL));
      if (!isNaN(y) && y > 0) { setScroll(y); }
    } else {
      setScroll(0);
    }
  }

  function olNumber(blocks, index) {
    var n = 0;
    var i;
    for (i = 0; i <= index; i++) {
      if (blocks[i].type === 'ol') { n += 1; }
      else if (i < index) { n = 0; }
    }
    return n;
  }

  function drawLibrary() {
    loadLibrary(function (err, data) {
      var id, book;
      if (err) {
        $('libraryList').style.display = 'block';
        $('libraryBook').style.display = 'none';
        clearNode($('libraryList'));
        $('libraryList').appendChild(textNode(err));
        return;
      }
      id = state.libOpen;
      if (id === null) { id = lsGet(KEY_LIB_BOOK); }
      book = id ? findLibBook(id) : null;
      if (book) {
        state.libOpen = book.id;
        drawLibraryBook(book, true);
      } else {
        drawLibraryList();
      }
    });
  }

  /* ---------- Sounds ---------- */

  function loadSounds(done) {
    if (state.sounds) { done(null, state.sounds); return; }
    xhrGet('sounds.json', function (err, text) {
      var data = null;
      var saved;
      if (!err && text) {
        data = parseJSON(text);
        if (data && data.cards) {
          state.sounds = data;
          lsSet(KEY_SND_JSON, text);
          done(null, data);
          return;
        }
      }
      saved = lsGet(KEY_SND_JSON);
      data = saved ? parseJSON(saved) : null;
      if (data && data.cards) {
        state.sounds = data;
        done(null, data);
        return;
      }
      done('The sound cards could not be loaded.', null);
    });
  }

  function addMarked(parent, text, marks) {
    var pos = 0;
    var i, a, b, span;
    text = text == null ? '' : String(text);
    if (!marks || !marks.length) {
      parent.appendChild(textNode(text));
      return;
    }
    for (i = 0; i < marks.length; i++) {
      a = marks[i][0];
      b = marks[i][1];
      if (a > pos) { parent.appendChild(textNode(text.substring(pos, a))); }
      span = document.createElement('span');
      span.className = 'hl';
      span.appendChild(textNode(text.substring(a, b)));
      parent.appendChild(span);
      pos = b;
    }
    if (pos < text.length) { parent.appendChild(textNode(text.substring(pos))); }
  }

  function cardMatches(card, query, group) {
    var hay, i;
    if (group && group !== 'All' && card.group !== group) { return false; }
    if (!query) { return true; }
    hay = [card.plainCue, card.ipa, card.spellings, card.howToSay, card.kjbPhrase, card.kjbRef, card.subgroup, card.group].join(' ');
    for (i = 0; i < card.anchorWords.length; i++) { hay += ' ' + card.anchorWords[i]; }
    for (i = 0; i < card.everydayWords.length; i++) { hay += ' ' + card.everydayWords[i]; }
    for (i = 0; i < card.backVerses.length; i++) { hay += ' ' + card.backVerses[i].ref + ' ' + card.backVerses[i].text; }
    return hay.toLowerCase().indexOf(query.toLowerCase()) !== -1;
  }

  function soundGroupClass(card) {
    var groups = {
      'Short vowels': 'sound-short',
      'Long vowels': 'sound-long',
      'Diphthongs': 'sound-diph',
      'Consonants — pairs': 'sound-pairs',
      'Consonants — single sounds': 'sound-single'
    };
    return groups[card.subgroup] || '';
  }

  function fillFront(parent, card, big) {
    var p, i, fm = card.frontMarks || {};
    p = document.createElement('p');
    p.className = 'sound-top';
    p.appendChild(textNode('Card ' + card.number + ' of 44 · ' + card.subgroup + ' · Front'));
    parent.appendChild(p);
    p = document.createElement('p');
    p.className = 'sound-cue';
    addMarked(p, card.plainCue, fm.cue);
    parent.appendChild(p);
    p = document.createElement('p');
    p.className = 'sound-line';
    p.appendChild(textNode('Anchor words: '));
    for (i = 0; i < card.anchorWords.length; i++) {
      if (i) { parent.appendChild(textNode('')); p.appendChild(textNode('   ')); }
      addMarked(p, card.anchorWords[i], fm.anchors ? fm.anchors[i] : null);
    }
    parent.appendChild(p);
    p = document.createElement('p');
    p.className = 'sound-line';
    p.appendChild(textNode('Spellings: ' + card.spellings));
    parent.appendChild(p);
    p = document.createElement('p');
    p.className = 'sound-line';
    p.appendChild(textNode('How to say it: '));
    addMarked(p, card.howToSay, fm.how);
    parent.appendChild(p);
    p = document.createElement('p');
    p.className = 'sound-line';
    p.appendChild(textNode('Everyday words: '));
    for (i = 0; i < card.everydayWords.length; i++) {
      if (i) { p.appendChild(textNode('   ')); }
      addMarked(p, card.everydayWords[i], fm.everyday ? fm.everyday[i] : null);
    }
    parent.appendChild(p);
    if (!big) {
      p = document.createElement('p');
      p.className = 'audio-soon';
      if (cardRecording(card, 'front')) {
        p.className = 'audio-note';
        p.appendChild(textNode('Open this card to listen to Robin'));
      } else {
        p.appendChild(textNode('Audio coming soon'));
      }
      parent.appendChild(p);
    }
  }

  function fillBack(parent, card) {
    var p, i, v;
    p = document.createElement('p');
    p.className = 'sound-top';
    p.appendChild(textNode('Card ' + card.number + ' of 44 · ' + card.plainCue + ' · Back'));
    parent.appendChild(p);
    for (i = 0; i < card.backVerses.length; i++) {
      v = card.backVerses[i];
      p = document.createElement('p');
      p.className = 'sound-top';
      if (v.refMarks && v.refMarks.length) {
        addMarked(p, v.ref, v.refMarks);
      } else {
        p.appendChild(textNode(v.ref));
      }
      parent.appendChild(p);
      p = document.createElement('p');
      p.className = 'sound-line';
      addMarked(p, v.text, card.backMarks ? card.backMarks[i] : null);
      parent.appendChild(p);
    }
    if (card.note) {
      p = document.createElement('p');
      p.className = 'sound-note';
      p.appendChild(textNode(card.note));
      parent.appendChild(p);
    }
  }

  /* ---------- Robin's approved recordings ---------- */
  var cardPlayer = null;
  var cardPlayerButton = null;
  var cardPlayerError = null;
  var cardPlaying = false;

  function cardRecording(card, side) {
    if (!card || !card.recordings) { return null; }
    var src = side === 'back' ? card.recordings.back : card.recordings.front;
    if (typeof src !== 'string' || !src) { return null; }
    /* Match the versioned entries in app.appcache so offline and online use the same recording. */
    return src + '?v=' + encodeURIComponent(String(state.sounds.contentVersion));
  }

  function setCardPlayerLabel(btn, playing) {
    if (!btn) { return; }
    clearNode(btn);
    btn.appendChild(textNode(playing ? 'Stop' : 'Listen to ' + btn.getAttribute('data-side')));
    btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    btn.setAttribute('aria-label', playing
      ? 'Stop Robin reading the ' + btn.getAttribute('data-side') + ' of card ' + btn.getAttribute('data-card')
      : 'Listen to Robin reading the ' + btn.getAttribute('data-side') + ' of card ' + btn.getAttribute('data-card'));
    if (playing) { addClass(btn, 'playing'); }
    else { removeClass(btn, 'playing'); }
  }

  function stopCardAudio() {
    var a = cardPlayer;
    var btn = cardPlayerButton;
    cardPlaying = false;
    cardPlayerButton = null;
    cardPlayerError = null;
    if (a) {
      a.onended = null;
      a.onerror = null;
      a.onpause = null;
      try { a.pause(); } catch (e) {}
      try { if (a.readyState > 0) { a.currentTime = 0; } } catch (e2) {}
    }
    setCardPlayerLabel(btn, false);
  }

  function toggleCardAudio(card, side, btn, errBox) {
    var src = cardRecording(card, side);
    var a;
    if (!src) { return; }
    if (cardPlaying && cardPlayerButton === btn) {
      stopCardAudio();
      return;
    }
    stopCardAudio();
    clearNode(errBox);
    errBox.style.display = 'none';

    function fail() {
      if (cardPlayerButton !== btn) { return; }
      stopCardAudio();
      clearNode(errBox);
      errBox.appendChild(textNode('The recording could not be played. Tap Listen to try again.'));
      errBox.style.display = 'block';
    }

    try {
      /* Reuse one audio element and start it inside the tap for iOS 9 Safari. */
      if (!cardPlayer) { cardPlayer = new window.Audio(); }
      a = cardPlayer;
      a.onended = null;
      a.onerror = null;
      a.onpause = null;
      a.setAttribute('src', src);
      a.preload = 'auto';
      cardPlayerButton = btn;
      cardPlayerError = errBox;
      cardPlaying = true;
      a.onended = function () {
        if (cardPlayerButton === btn) { stopCardAudio(); }
      };
      a.onerror = fail;
      a.onpause = function () {
        if (cardPlayerButton === btn && a.paused) { stopCardAudio(); }
      };
      setCardPlayerLabel(btn, true);
      /* Call play directly in the tap handler; older Safari returns no promise. */
      var result = a.play();
      if (result && typeof result.then === 'function') {
        result.then(null, function () {
          if (cardPlayerButton === btn && a.getAttribute('src') === src) { fail(); }
        });
      }
    } catch (e) {
      cardPlayerButton = btn;
      fail();
    }
  }

  function openCard(index) {
    state.cardIndex = index;
    state.cardSide = 'front';
    drawBigCard();
    openOverlay('cardOverlay');
  }

  function drawBigCard() {
    var card = state.sounds.cards[state.cardIndex];
    var box = $('cardBig');
    var inner, btn, note, errBox, side;
    stopCardAudio();
    clearNode(box);
    $('cardOverlayTitle').firstChild.nodeValue = 'Card ' + card.number;
    inner = document.createElement('div');
    inner.className = 'big-card ' + soundGroupClass(card);
    if (state.cardSide === 'back') { fillBack(inner, card); }
    else { fillFront(inner, card, true); }
    side = state.cardSide;
    if (cardRecording(card, side)) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'listen-btn';
      btn.setAttribute('data-side', side);
      btn.setAttribute('data-card', String(card.number));
      setCardPlayerLabel(btn, false);
      errBox = document.createElement('p');
      errBox.className = 'audio-note';
      errBox.setAttribute('role', 'status');
      errBox.style.display = 'none';
      (function (button, errorBox, playSide) {
        on(button, 'click', function () { toggleCardAudio(card, playSide, button, errorBox); });
      })(btn, errBox, side);
      inner.appendChild(btn);
      inner.appendChild(errBox);
    } else {
      btn = document.createElement('p');
      btn.className = 'audio-soon';
      btn.setAttribute('aria-disabled', 'true');
      btn.appendChild(textNode('Audio coming soon'));
      inner.appendChild(btn);
    }
    box.appendChild(inner);
  }

  function drawFilters() {
    var box = $('soundFilters');
    var groups = ['All', 'Short vowel', 'Long vowel', 'Diphthong', 'Consonant'];
    var i;
    clearNode(box);
    for (i = 0; i < groups.length; i++) {
      (function (name) {
        var b = document.createElement('button');
        b.type = 'button';
        var filterGroups = {'Short vowel': 'sound-short', 'Long vowel': 'sound-long', 'Diphthong': 'sound-diph'};
        b.className = 'filter' + (state.soundGroup === name ? ' current' : '') + (filterGroups[name] ? ' ' + filterGroups[name] : '');
        b.appendChild(textNode(name));
        on(b, 'click', function () {
          state.soundGroup = name;
          drawSounds();
        });
        box.appendChild(b);
      })(groups[i]);
    }
  }

  function drawSounds() {
    stopCardAudio();
    loadSounds(function (err, data) {
      var grid = $('soundGrid');
      var cards, i, shown = 0, btn, card;
      drawFilters();
      clearNode(grid);
      if (err) {
        $('soundStatus').style.display = 'block';
        $('soundStatus').textContent = err;
        return;
      }
      cards = data.cards || [];
      for (i = 0; i < cards.length; i++) {
        card = cards[i];
        if (!cardMatches(card, state.soundQuery, state.soundGroup)) { continue; }
        shown += 1;
        (function (index) {
          btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'sound-card ' + soundGroupClass(cards[i]);
          fillFront(btn, cards[index], false);
          on(btn, 'click', function () { openCard(index); });
          grid.appendChild(btn);
        })(i);
      }
      $('soundStatus').style.display = 'block';
      $('soundStatus').textContent = shown + ' of ' + cards.length + ' sounds, ' + (cards.length * 2) + ' card sides';
    });
  }

  /* ---------- Update ---------- */

  function savedCount() {
    var n = 0;
    var recent = recentList();
    if (lsGet(KEY_LIB_JSON)) { n += 1; }
    if (lsGet(KEY_SND_JSON)) { n += 1; }
    if (lsGet(KEY_VERSION)) { n += 1; }
    n += recent.length;
    return n;
  }

  function drawUpdate() {
    var v = state.version || {};
    var stored = lsGet(KEY_VERSION);
    var parsed = stored ? parseJSON(stored) : null;
    if (parsed && parsed.contentVersion) { v = parsed; state.version = parsed; }
    $('versionLine').firstChild.nodeValue = 'Content version ' + (v.contentVersion || '1') + (v.updated ? ' · ' + v.updated : '');
    $('cacheLine').firstChild.nodeValue = 'Saved on this iPad: ' + savedCount() + ' items';
  }

  function setUpdateStatus(text) {
    $('updateStatus').firstChild.nodeValue = text;
  }

  function cacheBust(url) {
    return url + (url.indexOf('?') === -1 ? '?' : '&') + 't=' + String(new Date().getTime());
  }

  function refreshAppCache() {
    var ac = window.applicationCache;
    if (!ac || !ac.update) { return; }
    try { ac.update(); } catch (e) {}
  }

  function checkUpdates() {
    setUpdateStatus('Checking for updates…');
    xhrGet(cacheBust('version.json'), function (err, text) {
      var remote, current;
      if (err || !text) {
        setUpdateStatus('Offline — turn Wi-Fi on to check for updates');
        drawUpdate();
        return;
      }
      remote = parseJSON(text);
      if (!remote || !remote.contentVersion) {
        setUpdateStatus('Could not read the update information.');
        return;
      }
      current = state.version && state.version.contentVersion ? String(state.version.contentVersion) : '1';
      xhrGet(cacheBust('library.json'), function (errLib, libText) {
        xhrGet(cacheBust('sounds.json'), function (errSnd, sndText) {
          var changed = String(remote.contentVersion) !== current;
          if (!errLib && libText && parseJSON(libText)) {
            lsSet(KEY_LIB_JSON, libText);
            state.library = parseJSON(libText);
          }
          if (!errSnd && sndText && parseJSON(sndText)) {
            lsSet(KEY_SND_JSON, sndText);
            state.sounds = parseJSON(sndText);
          }
          lsSet(KEY_VERSION, JSON.stringify(remote));
          state.version = remote;
          refreshAppCache();
          drawUpdate();
          if (changed) {
            setUpdateStatus('Updated to v' + remote.contentVersion);
          } else {
            setUpdateStatus('Up to date');
          }
        });
      });
    });
  }

  function loadVersionLocal() {
    var stored = lsGet(KEY_VERSION);
    var parsed = stored ? parseJSON(stored) : null;
    if (parsed && parsed.contentVersion) { state.version = parsed; }
    xhrGet('version.json', function (err, text) {
      var data = !err && text ? parseJSON(text) : null;
      if (data && data.contentVersion) {
        state.version = data;
        lsSet(KEY_VERSION, JSON.stringify(data));
      }
    });
  }

  /* ---------- scroll memory ---------- */

  function saveScrollSoon() {
    if (scrollTimer) { clearTimeout(scrollTimer); }
    scrollTimer = setTimeout(function () {
      if (state.tab === 'bible') { lsSet(KEY_SCROLL, scrollY()); }
      if (state.tab === 'library' && state.libOpen) { lsSet(KEY_LIB_SCROLL, scrollY()); }
    }, 200);
  }

  function start() {
    var tab;
    if (started) { return; }
    started = true;
    restoreBible();
    applySize();
    loadVersionLocal();

    on($('tabBible'), 'click', function () { showTab('bible'); });
    on($('tabLibrary'), 'click', function () { showTab('library'); });
    on($('tabSounds'), 'click', function () { showTab('sounds'); });
    on($('tabUpdate'), 'click', function () { showTab('update'); });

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
    on($('cardClose'), 'click', closeOverlays);
    on($('cardFlip'), 'click', function () {
      state.cardSide = state.cardSide === 'front' ? 'back' : 'front';
      drawBigCard();
    });
    on($('soundSearch'), 'input', function () {
      state.soundQuery = $('soundSearch').value || '';
      drawSounds();
    });
    on($('soundSearch'), 'keyup', function () {
      state.soundQuery = $('soundSearch').value || '';
      drawSounds();
    });
    on($('soundClear'), 'click', function () {
      $('soundSearch').value = '';
      state.soundQuery = '';
      state.soundGroup = 'All';
      drawSounds();
    });
    on($('checkUpdates'), 'click', checkUpdates);
    on(window, 'scroll', saveScrollSoon);
    on(window, 'pagehide', stopCardAudio);

    showChapter(state.book, state.chapter, true);
    tab = lsGet(KEY_TAB);
    if (tab && tab !== 'bible') { showTab(tab); }
    else { showTab('bible', true); }
  }

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    start();
  } else {
    on(document, 'DOMContentLoaded', start);
  }
})();
