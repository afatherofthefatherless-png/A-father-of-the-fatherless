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
    grammar: null,
    etymology: null,
    'root-patterns': null,
    libSection: 'home',
    cardDeck: 'sounds',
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

  function setText(el, text) {
    if (!el) { return; }
    if (el.firstChild) { el.firstChild.nodeValue = text; }
    else { el.appendChild(document.createTextNode(text)); }
  }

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
    if (chestView.mode === 'memorise' && !(name === 'library')) { markMemIntroRead(); }
    if (state.tab === 'bible' && name !== 'bible' && typeof rememberPickerVerse === 'function') {
      rememberPickerVerse();
    }
    stopSoundAudio();
    if (typeof closeReaderMenu === 'function') { closeReaderMenu(); }
    var panels = {
      bible: 'panelBible',
      library: 'panelLibrary',
      calendar: 'panelCalendar',
      clock: 'panelClock',
      update: 'panelUpdate',
      help: 'panelHelp'
    };
    var tabs = {
      bible: 'tabBible',
      library: 'tabLibrary',
      calendar: 'tabCalendar',
      clock: 'tabClock',
      update: 'tabUpdate',
      help: 'tabHelp'
    };
    var key;
    if (name === 'sounds') {
      /* The old Sounds tab now lives inside Library as Pronunciation Cards. */
      name = 'library';
      state.libSection = 'pronunciation';
    }
    if (!panels[name]) { name = 'bible'; }
    if (typeof endReaderChoice === 'function' && (name !== 'library' || state.libSection !== 'chests')) { endReaderChoice(); }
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
    if (name === 'clock' && webAudioAvailable() && alarmUnlocked) { prefetchAlarm(); }
    if (name === 'help') { drawHelp(); }
    if (name === 'library') {
      if (state.libSection && state.libSection !== 'home') { openLibrarySection(state.libSection); }
      else { loadLibraryHome(); }
    }
    if (name === 'calendar') { drawCalendar(); }
    if (name === 'clock') { drawClock(); drawTimer(); }
    fitTabs();
    if (name === 'library') { equaliseLibraryTiles(); }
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

  /* Lossless smaller copies of books/*.json for the iPad's offline cache. */
  var BOOK_ALPHABET = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  var BOOK_WORDS = ["the ","and ","of ","to ","And ","that ","in ","shall ","he ","unto ","his ","for ","they ","be ","is ","with ","not ","all ","thou ","it ","thy ","was ","which ","my ","LORD ","their ","have ","will ","from ","ye ","them ","him","as ","him ","them","are ","upon ","were ","LORD","when ","by ","out ","but ","thee","said ","this ","God ","hath ","into ","came ","had ","man ","on ","up ","God","there ","The ","me ","your ","before ","king ","said","one ","For ","an ","against ","son ","shalt ","we ","children ","But ","thee ","come ","her ","at ","Israel","you","also ","Then ","made ","went ","house ","no ","saying","even ","people ","every ","saith ","you ","do ","land ","our ","if ","Israel ","men ","go ","after ","let ","or ","day ","hast ","may ","because ","make ","over ","so ","these ","people","she ","did ","any ","among ","thine ","put ","hand ","sons ","great ","brought ","down ","am ","us ","things ","two ","give ","Jesus ","neither ","should ","according ","He ","man","then ","nor ","took ","forth ","king","whom ","Lord ","not","house","take ","David ","who ","day","therefore ","bring ","know ","set ","earth","sent ","name ","like ","what ","Now ","say ","away ","behold","hand","thereof","land","heard ","Thou ","own ","Jerusalem","called ","mine ","word ","yet ","days ","now ","more ","spake ","saw ","Behold","David","hundred ","good ","eat ","Moses ","given ","than ","cast ","heart ","see ","gave ","Egypt","many ","city ","Thus ","Judah","those ","about ","time ","evil ","father","might ","three ","would ","seven ","art ","Let ","through ","Lord","other ","pass","father ","city","done ","thousand ","They ","place ","Therefore ","pass ","way ","answered ","under ","holy ","commanded ","without ","heaven","Judah ","thing ","words ","things","name","chief ","how ","offering ","off ","Moses","heart","again ","burnt ","brethren","found ","offering","speak ","first ","ever","When ","midst ","until ","toward ","both ","himself ","That ","keep ","years ","earth ","fathers","This ","What ","come","voice ","high ","thereof ","been ","cities ","five ","where ","Christ","hear ","none ","dwell ","right ","round ","place","stood ","priest ","servant ","four ","same ","soul ","work ","taken ","hands ","whose ","blood ","young ","pray ","cause ","being ","told ","twenty ","eyes ","face ","fire ","servants ","fear ","left ","again","deliver ","side ","delivered ","thus ","Saul ","glory ","laid ","themselves ","turned ","very ","death","gathered ","kings ","priests ","year ","kingdom ","sword","Christ ","much ","together","daughter ","mighty ","turn ","another ","Jerusalem ","such ","woman ","together ","destroy ","Wherefore ","drink ","tabernacle ","between ","wicked ","priest","love ","seen ","smote ","children","concerning ","fell ","tribe ","These ","full ","whole ","begat ","offer ","there","cometh ","water","flesh ","seek ","mouth ","little ","fathers ","mount ","spirit ","hosts","meat ","spoken ","dwelt ","There ","brother","peace ","another","heaven ","Solomon ","servants","stand ","Aaron ","covenant ","sight ","Because ","altar ","mother","inhabitants ","bread ","mercy ","brethren ","written ","himself","strong ","surely ","servant","Jacob ","serve ","certain ","brother ","wilderness","Babylon","waters ","congregation","known ","princes ","silver","nations ","return ","cannot ","congregation ","though ","above ","angel ","therein","power ","having ","water ","began ","praise ","sword ","reigned ","within ","multitude ","could ","third ","righteousness","sacrifice ","throughout ","enemies","receive ","Joshua ","departed ","lifted ","passed ","whether ","manner ","judgment ","righteous ","thirty ","nations","blessed ","iniquity","wherein ","Pharaoh","received ","Levites ","priests","inheritance ","carried ","gather ","themselves","disciples ","returned ","daughters ","second ","righteousness ","filled ","judgment","nothing ","offerings","Philistines ","commandment ","number ","prophet ","Moreover ","elders ","whatsoever ","Joseph ","become ","silver ","thyself ","border ","broken ","morning","strength ","Father ","whosoever ","offerings ","iniquity ","offered ","prophets","unclean ","Pharaoh ","captain ","Abraham ","therefore","wilderness ","Blessed ","Philistines","vessels ","yourselves ","prophets ","daughters","destroyed ","seventh ","enemies ","thousand","numbered ","appointed ","wherewith ","followed ","Jeremiah ","disciples","sanctuary","Hezekiah ","captains ","inheritance","neighbour","tabernacle","commandments","knowledge ","threescore ","wherefore ","understanding","generations","mountains ","commandments ","everlasting ","understanding ","Nevertheless ","Nebuchadnezzar "];
  var bookDictionary = null;

  function decodeBook(text) {
    if (!bookDictionary) {
      bookDictionary = {};
      for (var i = 0; i < BOOK_WORDS.length; i++) {
        var code;
        if (i < 62) {
          code = '^' + BOOK_ALPHABET.charAt(i);
        } else {
          var n = i - 62;
          code = '~' + BOOK_ALPHABET.charAt(Math.floor(n / 62)) + BOOK_ALPHABET.charAt(n % 62);
        }
        bookDictionary[code] = BOOK_WORDS[i];
      }
    }
    return text.replace(/\^[A-Za-z0-9]|~[A-Za-z0-9]{2}/g, function (token) {
      return bookDictionary.hasOwnProperty(token) ? bookDictionary[token] : token;
    });
  }

  function loadBook(index, done) {
    var code = BOOKS[index][0];
    if (bookCache.index === index && bookCache.data) {
      done(null, bookCache.data);
      return;
    }
    xhrGet('offline-books/' + code + '.txt', function (err, text) {
      var data = null;
      var saved;
      if (!err && text) {
        text = decodeBook(text);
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
      done('Could not load ' + BOOKS[index][1] + '. If you are offline, turn Wi-Fi on and tap Download all for offline on the Update tab.', null);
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
    h.appendChild(textNode(BOOKS[state.book][1] + ' ' + state.chapter));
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
      p.setAttribute('data-book', BOOKS[state.book][0]);
      p.setAttribute('data-chapter', String(state.chapter));
      p.setAttribute('data-verse', String(i + 1));
      num = document.createElement('span');
      num.className = 'verse-number';
      num.setAttribute('role', 'button');
      num.setAttribute('tabindex', '0');
      num.setAttribute('aria-expanded', 'false');
      num.setAttribute('aria-label', 'Verse ' + (i + 1) + ', add to verse chest');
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
    if (typeof closeReaderMenu === 'function') { closeReaderMenu(); }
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
      if (typeof finishReaderReturn === 'function') { finishReaderReturn(); }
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
    $('booksOverlay').style.display = 'none';
    $('chaptersOverlay').style.display = 'none';
    $('cardOverlay').style.display = 'none';
    $(id).style.display = 'block';
    $(id).scrollTop = 0;
  }
  function closeOverlays() {
    stopSoundAudio();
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
    var i, btn, title, blurb, shelf, grid = null, lastShelf = null;
    $('libraryList').style.display = 'block';
    $('libraryBook').style.display = 'none';
    clearNode(box);
    shelf = document.createElement('h1');
    shelf.className = 'chapter-title reading-heading';
    shelf.appendChild(textNode('Recommended Reading'));
    box.appendChild(shelf);
    for (i = 0; i < books.length; i++) {
      (function (book) {
        var currentShelf = book.shelf || 'Recommended Reading';
        if (!grid || currentShelf !== lastShelf) {
          if (currentShelf !== 'Recommended Reading') {
            var h = document.createElement('h2');
            h.className = 'shelf-title';
            h.appendChild(textNode(currentShelf));
            box.appendChild(h);
          }
          grid = document.createElement('div');
          grid.className = 'reading-books';
          box.appendChild(grid);
          lastShelf = currentShelf;
        }
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'library-card reading-book';
        var layout = document.createElement('div');
        layout.className = 'reading-book-layout';
        var cover = document.createElement('div');
        cover.className = 'reading-cover';
        if (book.image) {
          var img = document.createElement('img');
          img.className = 'reading-cover-image';
          img.alt = '';
          img.src = String(book.image);
          cover.appendChild(img);
        } else {
          cover.className += ' reading-cover-placeholder';
          cover.setAttribute('aria-hidden', 'true');
          var mark = document.createElement('div');
          mark.className = 'reading-cover-mark';
          var line = document.createElement('div');
          line.className = 'reading-cover-line';
          mark.appendChild(line);
          cover.appendChild(mark);
        }
        var details = document.createElement('div');
        details.className = 'reading-book-details';
        title = document.createElement('div');
        title.className = 'reading-book-title';
        title.appendChild(textNode(book.title));
        details.appendChild(title);
        if (book.blurb) {
          blurb = document.createElement('p');
          blurb.className = 'blurb';
          blurb.appendChild(textNode(book.blurb));
          blurb.className = 'blurb reading-book-blurb';
        }
        var open = document.createElement('div');
        open.className = 'reading-book-open';
        open.appendChild(textNode('Open \u203a'));
        layout.appendChild(cover);
        layout.appendChild(details);
        btn.appendChild(layout);
        if (book.blurb) { btn.appendChild(blurb); }
        btn.appendChild(open);
        on(btn, 'click', function () {
          state.libOpen = book.id;
          lsSet(KEY_LIB_BOOK, book.id);
          lsSet(KEY_LIB_SCROLL, 0);
          drawLibraryBook(book, false);
          placeLibraryBack('reading');
        });
        grid.appendChild(btn);
      })(books[i]);
    }
  }

  function drawLibraryBook(book, restore) {
    var box = $('libraryBook');
    var blocks = book.blocks || [];
    var i, el, y;
    $('libraryList').style.display = 'none';
    box.style.display = 'block';
    clearNode(box);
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
      /* Ignore a delayed load if the reader has left Recommended Reading. */
      if (state.libSection !== 'reading') { return; }
      showLibrarySection('reading');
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
      placeLibraryBack('reading');
    });
  }


  /* ---------- Library home (four boxes) ---------- */

  var KEY_GRAM_JSON = PREFIX + 'grammar.json';
  var KEY_ETY_JSON = PREFIX + 'etymology.json';
  var KEY_ROOT_JSON = PREFIX + 'root-patterns.json';

  function deckElementPrefix(name) {
    if (name === 'root-patterns') { return 'rootPatterns'; }
    return name === 'grammar' ? 'grammar' : 'etymology';
  }

  function updateStudyDeckTitle(name, data) {
    if ((name === 'etymology' || name === 'root-patterns') && data && typeof data.title === 'string' && data.title) {
      var prefix = deckElementPrefix(name);
      setText($(prefix + 'Title'), data.title);
      setText($(prefix + 'Empty'), data.title + ' \u2014 coming soon from The Librarian');
    }
  }
  var KEY_LIB_SECTION = PREFIX + 'library.section';

  var LIB_SECTIONS = {
    home: 'libraryHome',
    reading: 'libraryReading',
    pronunciation: 'libraryPronunciation',
    grammar: 'libraryGrammar',
    etymology: 'libraryEtymology',
    'root-patterns': 'libraryRootPatterns',
    research: 'libraryResearch',
    sources: 'librarySources',
    chests: 'libraryChests',
    english: 'libraryEnglish',
    'research-shelf': 'libraryResearchShelf'
  };

  function isArray(value) {
    return Object.prototype.toString.call(value) === '[object Array]';
  }

  function deckCards(data) {
    if (!data) { return []; }
    if (isArray(data)) { return data; }
    if (data.cards && isArray(data.cards)) { return data.cards; }
    return [];
  }

  function countLabel(n, one, many) {
    return n + ' ' + (n === 1 ? one : many);
  }

  function showLibrarySection(section) {
    var key;
    if (!LIB_SECTIONS[section]) { section = 'home'; }
    state.libSection = section;
    for (key in LIB_SECTIONS) {
      if (LIB_SECTIONS.hasOwnProperty(key)) {
        $(LIB_SECTIONS[key]).style.display = key === section ? 'block' : 'none';
      }
    }
    lsSet(KEY_LIB_SECTION, section);
    if (section === 'home') { equaliseLibraryTiles(); }
  }

  function openLibrarySection(section) {
    if (section !== 'chests' && typeof endReaderChoice === 'function') { endReaderChoice(); }
    showLibrarySection(section);
    if (section === 'reading') { drawLibrary(); }
    if (section === 'research') { drawResearch(); }
    if (section === 'sources') { drawSources(); }
    if (section === 'pronunciation') { drawSounds(); }
    if (section === 'grammar') { drawDeck('grammar'); }
    if (section === 'etymology') { drawDeck('etymology'); }
    if (section === 'root-patterns') { drawDeck('root-patterns'); }
    if (section === 'chests') { drawChests(); }
    if (section === 'english') { drawEnglishShelf(); }
    if (section === 'research-shelf') { drawResearchShelf(); }
    if (section === 'home') { drawLibraryHome(); }
    placeLibraryBack(section);
    setScroll(0);
  }

  function backToLibraryHome() {
    state.libOpen = null;
    openLibrarySection('home');
  }

  function loadDeck(name, done) {
    var file = name + '.json';
    var key = name === 'root-patterns' ? KEY_ROOT_JSON : (name === 'grammar' ? KEY_GRAM_JSON : KEY_ETY_JSON);
    if (state[name]) { done(state[name]); return; }
    xhrGet(file, function (err, text) {
      var data = null;
      var saved;
      if (!err && text) {
        data = parseJSON(text);
        if (data && (isArray(data) || isArray(data.cards))) {
          state[name] = data;
          lsSet(key, text);
          done(data);
          return;
        }
      }
      saved = lsGet(key);
      data = saved ? parseJSON(saved) : null;
      if (data && (isArray(data) || isArray(data.cards))) {
        state[name] = data;
        done(data);
        return;
      }
      done([]);
    });
  }

  function tileButton(section, cls, title, meta, desc) {
    var btn = document.createElement('button');
    var t, m, d;
    btn.type = 'button';
    btn.className = 'lib-tile ' + cls;
    btn.id = 'libTile-' + section;
    t = document.createElement('span');
    t.className = 'lib-tile-title';
    t.appendChild(textNode(title));
    btn.appendChild(t);
    m = document.createElement('span');
    m.className = 'lib-tile-meta';
    m.appendChild(textNode(meta));
    btn.appendChild(m);
    if (desc) {
      d = document.createElement('span');
      d.className = 'lib-tile-desc';
      d.appendChild(textNode(desc));
      btn.appendChild(d);
    }
    on(btn, 'click', function () { openLibrarySection(section); });
    return btn;
  }

  function drawLibraryHome() {
    bindShelfHits();
  }

  var shelfHitsBound = false;
  function bindShelfHits() {
    if (shelfHitsBound) { return; }
    shelfHitsBound = true;
    on($('shelfVerseChests'), 'click', function () { openLibrarySection('chests'); });
    on($('shelfOldFriends'), 'click', function () { openLibrarySection('etymology'); });
    on($('shelfEnglish'), 'click', function () { openLibrarySection('english'); });
    on($('shelfResearch'), 'click', function () { openLibrarySection('research-shelf'); });
  }

  function libraryBackTarget(section) {
    if (section === 'pronunciation' || section === 'grammar' || section === 'root-patterns') { return 'english'; }
    if (section === 'reading' || section === 'sources' || section === 'research') { return 'research-shelf'; }
    if (section === 'english' || section === 'research-shelf' || section === 'etymology' || section === 'chests') { return 'home'; }
    return null;
  }

  function libraryBackLabel(section) {
    var target = libraryBackTarget(section);
    if (target === 'english') { return '\u2039 Back to English Language Study'; }
    if (target === 'research-shelf') { return '\u2039 Back to Research and Further Reading'; }
    return '\u2039 Back to Library';
  }

  function placeLibraryBack(section) {
    var target = libraryBackTarget(section);
    var host, btn, id = 'librarySectionBack';
    var old = $(id);
    if (old && old.parentNode) { old.parentNode.removeChild(old); }
    if (!target) { return; }
    if (section === 'english' || section === 'research-shelf') {
      btn = section === 'english' ? $('englishBack') : $('researchShelfBack');
      if (btn && !btn.getAttribute('data-bound')) {
        btn.setAttribute('data-bound', '1');
        on(btn, 'click', function () { openLibrarySection('home'); });
      }
      return;
    }
    if (section === 'chests') { return; }
    if (section === 'pronunciation') { host = $('libraryPronunciation').querySelector('.lib-back-row'); }
    else if (section === 'grammar') { host = $('libraryGrammar').querySelector('.lib-back-row'); }
    else if (section === 'root-patterns') { host = $('libraryRootPatterns').querySelector('.lib-back-row'); }
    else if (section === 'etymology') { host = $('libraryEtymology').querySelector('.lib-back-row'); }
    if (section === 'reading') {
      host = ($('libraryBook') && $('libraryBook').style.display !== 'none') ? $('libraryBook') : $('libraryList');
    }
    else if (section === 'sources') { host = $('sourcesContent'); }
    else if (section === 'research') { host = $('researchArticle'); }
    if (!host) { return; }
    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = id;
    btn.className = 'vc-btn vc-back library-section-back';
    if (section === 'reading' && $('libraryBook') && $('libraryBook').style.display !== 'none') {
      btn.appendChild(textNode('‹ Back to Recommended Reading'));
    } else {
      btn.appendChild(textNode(libraryBackLabel(section)));
    }
    on(btn, 'click', function () {
      if (section === 'reading' && $('libraryBook') && $('libraryBook').style.display !== 'none') {
        state.libOpen = null;
        lsSet(KEY_LIB_BOOK, '');
        drawLibraryList();
        placeLibraryBack('reading');
        setScroll(0);
        return;
      }
      openLibrarySection(target);
    });
    host.insertBefore(btn, host.firstChild);
  }

  function drawEnglishShelf() {
    var grid = $('englishGrid');
    clearNode(grid);
    grid.appendChild(tileButton('pronunciation', 'lib-pronunciation', 'Pronunciation Cards', 'English sounds, front and back', ''));
    grid.appendChild(tileButton('grammar', 'lib-grammar', 'Grammar Cards', 'How sentences are built', ''));
    grid.appendChild(tileButton('root-patterns', 'lib-root-patterns', 'Core English Root Patterns', 'Roots, prefixes and suffixes', ''));
    equaliseSectionTiles(grid);
  }

  function drawResearchShelf() {
    var grid = $('researchShelfGrid');
    var research, sources;
    clearNode(grid);
    grid.appendChild(tileButton('reading', 'lib-reading', 'Recommended Reading', 'Books and guides to read', ''));
    research = document.createElement('button');
    research.type = 'button';
    research.id = 'researchItem';
    research.className = 'lib-tile lib-research';
    research.appendChild(vcEl('span', 'lib-tile-title', 'The Singing Religion'));
    research.appendChild(vcEl('span', 'lib-tile-desc', 'A Short History of Singing in Christianity'));
    on(research, 'click', function () { openLibrarySection('research'); });
    grid.appendChild(research);
    sources = document.createElement('button');
    sources.type = 'button';
    sources.id = 'libSourcesTile';
    sources.className = 'lib-tile lib-sources';
    sources.appendChild(vcEl('span', 'lib-tile-title', 'Sources'));
    sources.appendChild(vcEl('span', 'lib-tile-desc', 'Where the articles come from'));
    on(sources, 'click', function () { openLibrarySection('sources'); });
    grid.appendChild(sources);
    equaliseSectionTiles(grid);
  }

  function equaliseSectionTiles(grid) {
    var boxes = [], i, h, tallest = 0;
    if (!grid || !grid.getClientRects().length) { return; }
    for (i = 0; i < grid.children.length; i++) { boxes.push(grid.children[i]); }
    for (i = 0; i < boxes.length; i++) { boxes[i].style.minHeight = '0px'; }
    for (i = 0; i < boxes.length; i++) {
      h = boxes[i].getBoundingClientRect().height;
      if (h > tallest) { tallest = h; }
    }
    tallest = Math.ceil(tallest);
    for (i = 0; i < boxes.length; i++) { boxes[i].style.minHeight = tallest + 'px'; }
  }

  /* v86.6: section pages keep their tiles the same size as the tallest tile. */
  function equaliseLibraryTiles() {
    if (state.libSection === 'english') { equaliseSectionTiles($('englishGrid')); }
    if (state.libSection === 'research-shelf') { equaliseSectionTiles($('researchShelfGrid')); }
  }

  function loadLibraryHome() {
    showLibrarySection('home');
    drawLibraryHome();
  }

  function linesOf(value) {
    var out = [];
    var i;
    if (value === null || value === undefined) { return out; }
    if (isArray(value)) {
      for (i = 0; i < value.length; i++) {
        if (value[i] === null || value[i] === undefined) { continue; }
        if (typeof value[i] === 'object') {
          if (value[i].text) { out.push(String(value[i].text)); }
          else if (value[i].ref) { out.push(String(value[i].ref)); }
        } else {
          out.push(String(value[i]));
        }
      }
      return out;
    }
    if (typeof value === 'object') {
      if (value.text) { out.push(String(value.text)); }
      return out;
    }
    if (String(value) !== '') { out.push(String(value)); }
    return out;
  }

  function studyTitle(card) {
    if (!card || typeof card !== 'object') { return ''; }
    if (card.front && typeof card.front === 'object' && card.front.title) { return String(card.front.title); }
    return card.title || card.heading || card.frontTitle || card.word || '';
  }

  function studyPrompt(card) {
    if (!card || typeof card !== 'object') { return ''; }
    if (card.front && typeof card.front === 'object' && card.front.prompt) { return String(card.front.prompt); }
    return '';
  }

  function addStudyLines(parent, lines, cls) {
    var i, p;
    for (i = 0; i < lines.length; i++) {
      p = document.createElement('p');
      p.className = cls;
      p.appendChild(textNode(lines[i]));
      parent.appendChild(p);
    }
  }

  function addStudyPara(parent, cls, text) {
    var p = document.createElement('p');
    p.className = cls;
    p.appendChild(textNode(text));
    parent.appendChild(p);
    return p;
  }

  function deckGroupClass(name, card) {
    var g = card && card.group ? String(card.group) : '';
    if (name === 'root-patterns' && !g) { return 'deck-e2'; }
    if (name === 'grammar') {
      if (g === 'Parts of Speech') { return 'deck-g1'; }
      if (g === 'Sentence Building') { return 'deck-g2'; }
      if (g === 'Punctuation') { return 'deck-g3'; }
      if (g === 'Tenses and Time') { return 'deck-g4'; }
      return 'deck-grammar';
    }
    if (g === 'King James Bible Old Friends') { return 'deck-e1'; }
    if (g === 'Core English Root Patterns') { return 'deck-e2'; }
    return 'deck-etymology';
  }

  function fillStudySide(parent, card, side, deckName, index, total) {
    var body = document.createElement('div');
    fillStudySideContent(parent, card, side, deckName, index, total);
    body.className = side === 'back' ? 'study-back-body' : 'study-front-body';
    while (parent.childNodes.length > 1) {
      body.appendChild(parent.childNodes[1]);
    }
    parent.appendChild(body);
  }

  function grammarMarks(str, marks) {
    var valid = [], chosen = [], i, m, end = 0;
    if (!isArray(marks)) { return chosen; }
    for (i = 0; i < marks.length; i++) {
      m = marks[i];
      if (!m || typeof m !== 'object') { continue; }
      if (typeof m.start !== 'number' || typeof m.end !== 'number' ||
          !isFinite(m.start) || !isFinite(m.end) ||
          Math.floor(m.start) !== m.start || Math.floor(m.end) !== m.end ||
          m.start < 0 || m.end <= m.start || m.end > str.length ||
          typeof m.text !== 'string' ||
          str.substring(m.start, m.end) !== m.text) { continue; }
      valid.push({start: m.start, end: m.end, text: m.text, order: i});
    }
    valid.sort(function (a, b) {
      if (a.start !== b.start) { return a.start - b.start; }
      if (a.end !== b.end) { return a.end - b.end; }
      return a.order - b.order;
    });
    for (i = 0; i < valid.length; i++) {
      m = valid[i];
      if (m.start < end) { continue; }
      chosen.push(m);
      end = m.end;
    }
    return chosen;
  }

  function addGrammarPara(parent, cls, value, marks, prefix) {
    var str = value == null ? '' : String(value);
    var spans = grammarMarks(str, marks);
    var p = document.createElement('p');
    var pos = 0, i, span;
    p.className = cls;
    if (prefix) { p.appendChild(textNode(prefix)); }
    for (i = 0; i < spans.length; i++) {
      if (spans[i].start > pos) {
        p.appendChild(textNode(str.substring(pos, spans[i].start)));
      }
      span = document.createElement('span');
      span.className = 'hl grammar-mark';
      span.setAttribute('data-start', String(spans[i].start));
      span.setAttribute('data-end', String(spans[i].end));
      span.appendChild(textNode(str.substring(spans[i].start, spans[i].end)));
      p.appendChild(span);
      pos = spans[i].end;
    }
    if (pos < str.length || (!spans.length && str.length === 0)) {
      p.appendChild(textNode(str.substring(pos)));
    }
    parent.appendChild(p);
    return p;
  }

  function addGrammarKey(parent, card) {
    var label;
    if (typeof card.mark_label !== 'string' || !card.mark_label) { return; }
    label = card.mark_label;
    addStudyPara(parent, 'grammar-mark-key', label.charAt(0).toUpperCase() + label.substring(1) + ' underlined');
  }

  function hasStudyValue(value) {
    if (value === null || value === undefined) { return false; }
    return String(value).replace(/^\s+|\s+$/g, '') !== '';
  }

  function hasDetail(back) {
    return !!back && hasStudyValue(back.explanation);
  }

  function addStudyExamples(parent, face, deckName) {
    var items = [], i, item, values, j, marked = false, labelIndex;
    if (!face || !face.examples) { return; }
    if (isArray(face.examples)) {
      for (i = 0; i < face.examples.length; i++) {
        item = face.examples[i];
        if (item === null || item === undefined) { continue; }
        if (typeof item === 'string') {
          if (hasStudyValue(item)) {
            items.push({
              text: item,
              marks: isArray(face.examples_marks) ? face.examples_marks[i] : null
            });
          }
        } else {
          values = linesOf([item]);
          for (j = 0; j < values.length; j++) {
            if (hasStudyValue(values[j])) { items.push({text: String(values[j]), marks: null}); }
          }
        }
      }
    } else {
      values = linesOf(face.examples);
      for (i = 0; i < values.length; i++) {
        if (hasStudyValue(values[i])) { items.push({text: String(values[i]), marks: null}); }
      }
    }
    if (!items.length) {
      return null;
    }
    addStudyPara(parent, 'study-label', 'Examples');
    for (i = 0; i < items.length; i++) {
      if (deckName === 'grammar' && isArray(items[i].marks) &&
          grammarMarks(items[i].text, items[i].marks).length) {
        marked = true;
      }
    }
    labelIndex = parent.childNodes.length;
    for (i = 0; i < items.length; i++) {
      item = items[i];
      if (deckName === 'grammar' && isArray(face.examples_marks)) {
        addGrammarPara(parent, 'study-example', item.text, item.marks, '- ');
      } else {
        addStudyPara(parent, 'study-example', '- ' + item.text);
      }
    }
    return {count: items.length, marked: marked, labelIndex: labelIndex};
  }

  function insertStudyExampleKey(parent, card, result) {
    var key;
    if (!result || !result.marked) { return; }
    if (typeof card.mark_label !== 'string' || !card.mark_label) { return; }
    key = document.createElement('p');
    key.className = 'grammar-mark-key';
    key.appendChild(textNode(card.mark_label.charAt(0).toUpperCase() + card.mark_label.substring(1) + ' underlined'));
    parent.insertBefore(key, parent.childNodes[result.labelIndex] || null);
  }

  function addNonEmptyStudyLines(parent, lines, cls) {
    var i, clean = [];
    for (i = 0; i < lines.length; i++) {
      if (hasStudyValue(lines[i])) { clean.push(String(lines[i])); }
    }
    addStudyLines(parent, clean, cls);
  }

  function addOldBackKey(parent, card, result) {
    var key;
    if (typeof card.mark_label !== 'string' || !card.mark_label) { return; }
    key = document.createElement('p');
    key.className = 'grammar-mark-key';
    key.appendChild(textNode(card.mark_label.charAt(0).toUpperCase() + card.mark_label.substring(1) + ' underlined'));
    parent.insertBefore(key, parent.childNodes[result.labelIndex] || null);
  }

  function fillStudySideContent(parent, card, side, deckName, index, total) {
    var p, title, prompt, lines, examples, i, v, back, verses;
    var front, frontExamples, backExamples, frontExplanationMarked = false;
    p = document.createElement('p');
    p.className = 'sound-top';
    p.appendChild(textNode(fileCardNumber(index + 1)));
    parent.appendChild(p);
    if (typeof card !== 'object' || card === null) {
      if (hasStudyValue(card)) { addStudyPara(parent, 'study-text', String(card)); }
      return;
    }
    title = studyTitle(card);
    if (hasStudyValue(title)) { addStudyPara(parent, 'study-title', String(title)); }

    front = card.front && typeof card.front === 'object' && !isArray(card.front) ? card.front : null;
    if (side !== 'back') {
      prompt = studyPrompt(card);
      if (hasStudyValue(prompt) || (front && (hasStudyValue(front.explanation) || hasStudyValue(front.flip) || front.examples))) {
        if (hasStudyValue(prompt)) { addStudyPara(parent, 'study-prompt', String(prompt)); }
        if (front) {
          if (hasStudyValue(front.explanation)) {
            if (deckName === 'grammar' && isArray(front.explanation_marks)) {
              p = addGrammarPara(parent, 'study-text study-front-explanation', String(front.explanation), front.explanation_marks, '');
              frontExplanationMarked = p.getElementsByClassName('grammar-mark').length > 0;
            } else {
              addStudyPara(parent, 'study-text study-front-explanation', String(front.explanation));
            }
          }
          if (!front.examples && frontExplanationMarked) { addGrammarKey(parent, card); }
          frontExamples = addStudyExamples(parent, front, deckName);
          if (front.examples) {
            if (frontExamples && frontExamples.marked) {
              insertStudyExampleKey(parent, card, frontExamples);
            } else if (frontExplanationMarked) {
              addGrammarKey(parent, card);
            }
          }
        }
        return;
      }
      lines = typeof card.front === 'string' ? linesOf(card.front) : [];
      if (!lines.length) { lines = linesOf(card.rule); }
      if (!lines.length) { lines = linesOf(card.question); }
      addNonEmptyStudyLines(parent, lines, 'study-text');
      return;
    }

    back = card.back;
    if (back && typeof back === 'object' && !isArray(back)) {
      /* v73: show every verse in kjb_verses; the older single-verse fields are only a fallback. */
      var multiVerses = isArray(back.kjb_verses) && back.kjb_verses.length ? back.kjb_verses : null;
      var explanationLast = !!(front && (hasStudyValue(front.explanation) || front.examples || hasStudyValue(back.kjb_quote) || hasStudyValue(back.kjb_ref) || multiVerses));
      if (hasDetail(back) && !explanationLast) {
        if (deckName === 'grammar' && isArray(back.explanation_marks)) {
          p = addGrammarPara(parent, 'study-text', String(back.explanation), back.explanation_marks, '');
          if (p.getElementsByClassName('grammar-mark').length) { addGrammarKey(parent, card); }
        } else { addStudyPara(parent, 'study-text', String(back.explanation)); }
      }
      backExamples = addStudyExamples(parent, back, deckName);
      if (deckName === 'grammar' && backExamples) {
        // Preserve the existing key on older cards whose examples remain on the back.
        addOldBackKey(parent, card, backExamples);
      }
      if (multiVerses) {
        addStudyPara(parent, 'study-label', 'King James Bible');
        var verse, multiMarked = false, qi;
        for (qi = 0; qi < multiVerses.length; qi++) {
          verse = multiVerses[qi];
          if (verse && hasStudyValue(verse.quote) && grammarMarks(String(verse.quote), verse.quote_marks).length) {
            multiMarked = true;
          }
        }
        if (deckName === 'grammar' && !backExamples &&
            (multiMarked || (hasDetail(back) && grammarMarks(String(back.explanation), back.explanation_marks).length))) {
          addGrammarKey(parent, card);
        }
        for (qi = 0; qi < multiVerses.length; qi++) {
          verse = multiVerses[qi];
          if (!verse || typeof verse !== 'object') { continue; }
          if (hasStudyValue(verse.quote)) {
            if (deckName === 'grammar' && isArray(verse.quote_marks)) {
              addGrammarPara(parent, 'study-quote', String(verse.quote), verse.quote_marks, '');
            } else {
              addStudyPara(parent, 'study-quote', String(verse.quote));
            }
          }
          if (hasStudyValue(verse.ref)) { addStudyPara(parent, 'study-ref', String(verse.ref)); }
          if (hasStudyValue(verse.note)) { addStudyPara(parent, 'study-note', String(verse.note)); }
        }
      } else if (hasStudyValue(back.kjb_quote) || hasStudyValue(back.kjb_ref)) {
        addStudyPara(parent, 'study-label', 'King James Bible');
        if (deckName === 'grammar' && !backExamples &&
            ((hasStudyValue(back.kjb_quote) && grammarMarks(String(back.kjb_quote), back.kjb_quote_marks).length) ||
             (hasDetail(back) && grammarMarks(String(back.explanation), back.explanation_marks).length))) {
          addGrammarKey(parent, card);
        }
        if (hasStudyValue(back.kjb_quote)) {
          if (deckName === 'grammar' && isArray(back.kjb_quote_marks)) {
            addGrammarPara(parent, 'study-quote', String(back.kjb_quote), back.kjb_quote_marks, '');
          } else {
            addStudyPara(parent, 'study-quote', String(back.kjb_quote));
          }
        }
        if (hasStudyValue(back.kjb_ref)) { addStudyPara(parent, 'study-ref', String(back.kjb_ref)); }
      }
      if (!multiVerses && hasStudyValue(back.verse_note)) { addStudyPara(parent, 'study-note', String(back.verse_note)); }
      if (hasDetail(back) && explanationLast) {
        if (deckName === 'grammar' && isArray(back.explanation_marks)) {
          p = addGrammarPara(parent, 'study-text study-back-detail', String(back.explanation), back.explanation_marks, '');
          if (!backExamples && !multiVerses && !hasStudyValue(back.kjb_quote) && !hasStudyValue(back.kjb_ref) &&
              p.getElementsByClassName('grammar-mark').length) { addGrammarKey(parent, card); }
        } else { addStudyPara(parent, 'study-text study-back-detail', String(back.explanation)); }
      }
      return;
    }

    lines = linesOf(back);
    if (!lines.length) { lines = linesOf(card.answer); }
    if (!lines.length) { lines = linesOf(card.meaning); }
    addStudyLines(parent, lines, 'study-text');
    examples = linesOf(card.examples);
    for (i = 0; i < examples.length; i++) {
      addStudyPara(parent, 'study-example', '- ' + examples[i]);
    }
    verses = card.backVerses && isArray(card.backVerses) ? card.backVerses : [];
    for (i = 0; i < verses.length; i++) {
      v = verses[i];
      if (!v) { continue; }
      if (v.ref) { addStudyPara(parent, 'study-ref', v.ref); }
      if (v.text) { addStudyPara(parent, 'study-quote', v.text); }
    }
    if (card.kjbRef) { addStudyPara(parent, 'study-ref', card.kjbRef); }
    if (card.kjbPhrase) { addStudyPara(parent, 'study-quote', card.kjbPhrase); }
  }

  function deckGroups(data, cards) {
    var groups = ['All'];
    var i, g;
    if (data && !isArray(data) && data.groups && isArray(data.groups)) {
      for (i = 0; i < data.groups.length; i++) {
        g = data.groups[i] && data.groups[i].name ? String(data.groups[i].name) : '';
        if (g && groups.indexOf(g) === -1) { groups.push(g); }
      }
    }
    for (i = 0; i < cards.length; i++) {
      g = cards[i] && cards[i].group ? String(cards[i].group) : '';
      if (g && groups.indexOf(g) === -1) { groups.push(g); }
    }
    return groups;
  }

  function drawDeckFilters(name, data, cards) {
    var box = $(deckElementPrefix(name) + 'Filters');
    var groups = deckGroups(data, cards);
    var current = state[name + 'Group'] || 'All';
    var i;
    clearNode(box);
    if (groups.length <= 2 || !cards.length) {
      /* No filtering is needed on a deck with only one group. */
      state[name + 'Group'] = 'All';
      box.style.display = 'none';
      return;
    }
    box.style.display = 'block';
    if (groups.indexOf(current) === -1) { current = 'All'; state[name + 'Group'] = 'All'; }
    for (i = 0; i < groups.length; i++) {
      (function (g) {
        var b = document.createElement('button');
        var sample = null;
        var j;
        b.type = 'button';
        for (j = 0; j < cards.length; j++) {
          if (cards[j] && cards[j].group === g) { sample = cards[j]; break; }
        }
        b.className = 'filter' + (current === g ? ' current' : '') + (sample ? ' ' + deckGroupClass(name, sample) : '');
        b.appendChild(textNode(g));
        on(b, 'click', function () {
          state[name + 'Group'] = g;
          drawDeck(name);
        });
        box.appendChild(b);
      })(groups[i]);
    }
  }

  function cardPart(el, cls) {
    var n;
    for (n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 1 && hasClass(n, cls)) { return n; }
    }
    return null;
  }

  function updateCardCue(el) {
    var scroll = cardPart(el, 'card-scroll');
    var cue = cardPart(el, 'card-more');
    var more;
    if (!scroll || !cue) { return; }
    /* Every card now shows all of its text in the normal page flow. */
    cue.style.display = 'none';
  }

  function fileCardNumber(n) {
    var value = parseInt(n, 10);
    if (isNaN(value)) { return 'Card ' + n; }
    return 'Card ' + (value < 10 ? '0' + value : String(value));
  }

  function attachCardFlip(parent, handler) {
    var meta = parent.firstChild;
    var row = document.createElement('div');
    var flip = document.createElement('button');
    var scroll = document.createElement('div');
    var cue = document.createElement('div');
    var label = document.createElement('span');
    var footer = document.createElement('div');
    footer.className = 'file-card-footer';
    row.className = 'card-header';
    flip.type = 'button';
    flip.className = 'card-top-flip';
    flip.appendChild(textNode('Flip'));
    flip.setAttribute('aria-label', 'Flip card');
    parent.insertBefore(row, meta);
    row.appendChild(meta);
    addClass(parent, 'fixed-card');
    addClass(parent, 'file-card');
    scroll.className = 'card-scroll';
    scroll.setAttribute('role', 'region');
    scroll.setAttribute('aria-label', 'Card text');
    scroll.setAttribute('tabindex', '0');
    while (row.nextSibling) { scroll.appendChild(row.nextSibling); }
    parent.appendChild(scroll);
    cue.className = 'card-more';
    if (scroll.firstChild && scroll.firstChild.nodeType === 1 && hasClass(scroll.firstChild, 'study-back-body')) {
      cue.className += ' card-more-dark';
    }
    cue.setAttribute('aria-hidden', 'true');
    cue.style.display = 'none';
    label.className = 'card-more-label';
    label.appendChild(textNode('More below'));
    cue.appendChild(label);
    parent.appendChild(cue);
    footer.appendChild(flip);
    parent.appendChild(footer);
    scroll.scrollTop = 0;
    on(scroll, 'scroll', function () { updateCardCue(parent); });
    on(flip, 'click', function (e) {
      e = e || window.event;
      if (e.stopPropagation) { e.stopPropagation(); }
      e.cancelBubble = true;
      handler();
    });
  }

  /* Card widths follow the viewport; card heights follow their content. */
  var bigCardSize = null;
  var cardSizeTimer = null;
  var cardFontProbe = null;
  var cardFontsSeen = '';

  function cardFontSignature() {
    var regular, bold;
    if (!cardFontProbe) {
      if (!document.body) { return ''; }
      cardFontProbe = document.createElement('div');
      cardFontProbe.setAttribute('aria-hidden', 'true');
      cardFontProbe.style.cssText = 'position:absolute;left:-9999px;top:0;width:auto;visibility:hidden;white-space:nowrap;pointer-events:none;font-family:OpenDyslexic,sans-serif;font-size:20px;line-height:normal;';
      regular = document.createElement('div');
      regular.style.fontWeight = 'normal';
      regular.appendChild(textNode('The beginning of wisdom'));
      bold = document.createElement('div');
      bold.style.fontWeight = 'bold';
      bold.appendChild(textNode('The beginning of wisdom'));
      cardFontProbe.appendChild(regular);
      cardFontProbe.appendChild(bold);
      document.body.appendChild(cardFontProbe);
    }
    return cardFontProbe.firstChild.getBoundingClientRect().width + ':' +
      cardFontProbe.lastChild.getBoundingClientRect().width;
  }

  function fixedCardDimensions() {
    var de = document.documentElement;
    var vw = de.clientWidth || window.innerWidth;
    var vh = de.clientHeight || window.innerHeight;
    var landscape = vw > vh;
    var w = landscape ? Math.min(900, vw - 48) : Math.min(720, vw - 48);
    return {width: Math.max(1, Math.floor(w)), landscape: landscape};
  }

  function expandCardContainers(dims) {
    var ids = ['grammarGrid', 'rootPatternsGrid', 'etymologyGrid', 'soundGrid'];
    var i, grid, big;
    for (i = 0; i < ids.length; i++) {
      grid = $(ids[i]);
      if (!grid) { continue; }
      grid.parentNode.style.maxWidth = dims.landscape ? Math.max(760, dims.width) + 'px' : '';
    }
    big = $('cardBig');
    if (big) {
      big.style.width = dims.width + 'px';
    }
  }

  /* v83: only the visible face is rendered, and it sets the card's height. */
  function sizeCards(records, preserveScroll) {
    var i, r, el, scroll, cue, d;
    var x = window.pageXOffset || 0;
    var y = scrollY();
    var overlay = $('cardOverlay');
    var overlayY = overlay ? overlay.scrollTop : 0;
    if (!records.length) { return; }
    d = fixedCardDimensions();
    expandCardContainers(d);
    cardFontsSeen = cardFontSignature();
    for (i = 0; i < records.length; i++) {
      r = records[i];
      el = r.el;
      el.style.minHeight = '';
      el.style.maxHeight = '';
      el.style.width = d.width + 'px';
      el.style.height = 'auto';
      r.width = d.width;
      r.dirty = false;
      scroll = cardPart(el, 'card-scroll');
      cue = cardPart(el, 'card-more');
      if (scroll) { scroll.removeAttribute('style'); }
      if (cue) { cue.style.display = 'none'; }
      if (!el.getClientRects().length) { r.dirty = true; }
    }
    if (preserveScroll !== false) {
      restoreCardPageScroll(x, y);
      if (overlay && overlay.scrollTop !== overlayY) { overlay.scrollTop = overlayY; }
    }
  }

  function restoreCardPageScroll(x, y) {
    if (scrollY() !== y || (window.pageXOffset || 0) !== x) {
      window.scrollTo(x, y);
    }
  }

  function sizeGridCards(grid) {
    var records = [], i, el;
    if (!grid) { return; }
    for (i = 0; i < grid.children.length; i++) {
      el = grid.children[i];
      if (el.bibliaCardSize) { records.push(el.bibliaCardSize); }
    }
    sizeCards(records);
  }

  function sizeAllCards() {
    var ids = ['grammarGrid', 'rootPatternsGrid', 'etymologyGrid', 'soundGrid'];
    var records = [], i, j, grid, el;
    for (i = 0; i < ids.length; i++) {
      grid = $(ids[i]);
      if (!grid) { continue; }
      for (j = 0; j < grid.children.length; j++) {
        el = grid.children[j];
        if (el.bibliaCardSize) { records.push(el.bibliaCardSize); }
      }
    }
    if (bigCardSize && bigCardSize.el.parentNode) { records.push(bigCardSize); }
    sizeCards(records);
  }

  function scheduleCardSizing(delay) {
    if (cardSizeTimer) { clearTimeout(cardSizeTimer); }
    cardSizeTimer = setTimeout(function () {
      cardSizeTimer = null;
      sizeAllCards();
      equaliseLibraryTiles();
    }, delay || 100);
  }

  function registerBigCard(inner, render) {
    bigCardSize = {
      el: inner,
      side: function () { return state.cardSide === 'back' ? 'back' : 'front'; },
      render: render,
      dirty: true,
      width: 0,
      fonts: ''
    };
    if (state.cardDeck === 'sounds') { bigCardSize.pronunciation = 'expanded'; }
    sizeCards([bigCardSize]);
  }

  function resetCardScroll(el) {
    var scroll = cardPart(el, 'card-scroll');
    if (scroll) { scroll.scrollTop = 0; }
    updateCardCue(el);
  }

  function flipBigCard() {
    stopSoundAudio();
    var overlay = $('cardOverlay');
    var y = overlay.scrollTop;
    var x = window.pageXOffset || 0;
    var pageY = scrollY();
    state.cardSide = state.cardSide === 'front' ? 'back' : 'front';
    drawBigCard();
    if (bigCardSize) { resetCardScroll(bigCardSize.el); }
    if (overlay.scrollTop !== y) { overlay.scrollTop = y; }
    restoreCardPageScroll(x, pageY);
  }

  function bindListCard(el, render, open, pronunciation) {
    var side = 'front';
    var sizing = {
      el: el,
      side: function () { return side; },
      render: function (target, which) { render(which, target); },
      dirty: true,
      width: 0,
      fonts: ''
    };
    if (pronunciation) { sizing.pronunciation = 'list'; }
    el.bibliaCardSize = sizing;
    function draw(keepSize) {
      var d = keepSize && el.style.width ? {width: parseFloat(el.style.width)} : fixedCardDimensions();
      clearNode(el);
      render(side);
      el.setAttribute('data-side', side);
      el.style.width = d.width + 'px';
      el.style.height = 'auto';
      attachCardFlip(el, function () {
        var x = window.pageXOffset || 0;
        var y = scrollY();
        stopSoundAudio();
        side = side === 'front' ? 'back' : 'front';
        draw(true);
        if (pronunciation) {
          var buttons = el.getElementsByTagName('button');
          var bi, listSrc;
          for (bi = 0; bi < buttons.length; bi++) {
            listSrc = buttons[bi].getAttribute('data-src');
            if (listSrc) {
              if (webAudioAvailable()) {
                loadSoundBuffer(listSrc, null, false);
                loadSoundBuffer(listSrc.replace(/-(front|back)[.]mp3$/, function (all, which) {
                  return which === 'front' ? '-back.mp3' : '-front.mp3';
                }), null, false);
              }
              break;
            }
          }
        }
        resetCardScroll(el);
        restoreCardPageScroll(x, y);
      });
      resetCardScroll(el);
    }
    el.setAttribute('role', 'group');
    el.setAttribute('tabindex', '0');
    draw();
    on(el, 'click', function (e) {
      e = e || window.event;
      var n = e.target || e.srcElement;
      while (n && n !== el) {
        if (n.nodeType === 1 && (hasClass(n, 'card-top-flip') || hasClass(n, 'sound-play'))) { return; }
        n = n.parentNode;
      }
      open();
    });
    on(el, 'keydown', function (e) {
      e = e || window.event;
      var key = e.keyCode || e.which;
      if ((e.target || e.srcElement) === el && (key === 13 || key === 32)) {
        if (e.preventDefault) { e.preventDefault(); }
        open();
      }
    });
  }

  function addGroupIntro(grid, data, card, name) {
    var groups = data && isArray(data.groups) ? data.groups : [];
    var i, g, section, heading, paragraph;
    if (!card) { return; }
    for (i = 0; i < groups.length; i++) {
      g = groups[i];
      if (g && g.name === card.group && typeof g.intro === 'string' && g.intro) {
        section = document.createElement('div');
        section.className = 'grammar-group-intro ' + deckGroupClass(name, card);
        heading = document.createElement('h2');
        heading.className = 'grammar-group-heading';
        heading.appendChild(textNode(deckGroups(data, deckCards(data)).length <= 2 ? 'Introduction' : (g.title || g.name)));
        paragraph = document.createElement('p');
        paragraph.className = 'grammar-group-text';
        paragraph.appendChild(textNode(g.intro));
        section.appendChild(heading);
        section.appendChild(paragraph);
        grid.appendChild(section);
        return;
      }
    }
  }


  /* v86.6: long card lists are drawn in batches of 20, so a deck of about 150
     cards does not lay out every card at once on the iPad mini 1. */
  var DECK_BATCH = 20;
  var deckBatch = {};

  function batchRange(key, total) {
    var pages = Math.ceil(total / DECK_BATCH) || 1;
    var page = deckBatch[key] || 0;
    var start, end;
    if (page < 0) { page = 0; }
    if (page > pages - 1) { page = pages - 1; }
    deckBatch[key] = page;
    start = page * DECK_BATCH;
    end = start + DECK_BATCH;
    if (end > total) { end = total; }
    return { start: start, end: end, page: page, pages: pages, total: total };
  }

  function addBatchPager(grid, key, range, redraw) {
    var row, prev, next, label;
    if (!grid || range.pages <= 1) { return; }
    row = document.createElement('div');
    row.className = 'deck-batch-pager';
    prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'vc-btn deck-batch-btn';
    prev.appendChild(textNode('Previous cards'));
    if (range.page === 0) { prev.disabled = true; }
    on(prev, 'click', function () {
      if (range.page === 0) { return; }
      deckBatch[key] = range.page - 1;
      redraw();
      setScroll(0);
    });
    next = document.createElement('button');
    next.type = 'button';
    next.className = 'vc-btn deck-batch-btn';
    next.appendChild(textNode('Next cards'));
    if (range.page >= range.pages - 1) { next.disabled = true; }
    on(next, 'click', function () {
      if (range.page >= range.pages - 1) { return; }
      deckBatch[key] = range.page + 1;
      redraw();
      setScroll(0);
    });
    label = document.createElement('p');
    label.className = 'deck-batch-label';
    label.appendChild(textNode('Cards ' + (range.start + 1) + '\u2013' + range.end + ' of ' + range.total));
    row.appendChild(prev);
    row.appendChild(label);
    row.appendChild(next);
    grid.appendChild(row);
  }

  function addBatchQuizzes(grid, deck, filtered, range, nodes) {
    var i, section, nextSection, pos;
    for (i = range.start; i < range.end; i++) {
      section = quizSectionName(deck, filtered[i]);
      nextSection = filtered[i + 1] ? quizSectionName(deck, filtered[i + 1]) : null;
      if (section && nextSection !== section) {
        pos = i - range.start;
        addSectionQuiz(grid, deck, section, nodes[pos] || null);
      }
    }
  }

  function deckNameForQuiz(name) { return name; }

  function drawDeck(name) {
    var gridId = deckElementPrefix(name) + 'Grid';
    var emptyId = deckElementPrefix(name) + 'Empty';
    var statusId = deckElementPrefix(name) + 'Status';
    loadDeck(name, function (data) {
      var cards = deckCards(data);
      var grid = $(gridId);
      var i, btn, shown = 0, group;
      state[name] = data;
      updateStudyDeckTitle(name, data);
      group = state[name + 'Group'] || 'All';
      drawDeckFilters(name, data, cards);
      group = state[name + 'Group'] || 'All';
      if (quizRun && quizRun.deck === name) { drawSectionQuiz(); return; }
      clearNode(grid);
      grid.style.minHeight = '';
      if (!cards.length) {
        $(emptyId).style.display = 'block';
        $(statusId).style.display = 'none';
        return;
      }
      $(emptyId).style.display = 'none';
      $(statusId).style.display = 'block';
      (function () {
        var filtered = [], fi, range, nodes = [], batchKey;
        for (fi = 0; fi < cards.length; fi++) {
          if (group !== 'All' && (!cards[fi] || cards[fi].group !== group)) { continue; }
          filtered.push(fi);
        }
        shown = filtered.length;
        batchKey = name + '|' + group;
        range = batchRange(batchKey, filtered.length);
        addBatchPager(grid, batchKey, range, function () { drawDeck(name); });
        for (fi = range.start; fi < range.end; fi++) {
          (function (index, pos) {
            var listCard = document.createElement('div');
            var prevIndex = pos > 0 ? filtered[pos - 1] : -1;
            listCard.className = 'sound-card study-card ' + deckGroupClass(name, cards[index]);
            if (pos === 0 || !cards[prevIndex] || cards[prevIndex].group !== cards[index].group) {
              addGroupIntro(grid, data, cards[index], name);
            }
            bindListCard(listCard, function (side, target) {
              fillStudySide(target || listCard, cards[index], side, name, index, cards.length);
            }, function () { openStudyCard(name, index); });
            grid.appendChild(listCard);
            nodes.push(listCard);
          })(filtered[fi], fi);
        }
        (function () {
          var shownCards = [], si;
          for (si = 0; si < filtered.length; si++) { shownCards.push(cards[filtered[si]]); }
          if (range.pages <= 1) { addQuizEnds(grid, name, shownCards); }
          else { addBatchQuizzes(grid, deckNameForQuiz(name), shownCards, range, nodes); }
        })();
        addBatchPager(grid, batchKey, range, function () { drawDeck(name); });
      })();
      sizeGridCards(grid);
      if (group === 'All') {
        $(statusId).textContent = countLabel(cards.length, 'card', 'cards') + ', ' + (cards.length * 2) + ' card sides';
      } else {
        $(statusId).textContent = shown + ' of ' + cards.length + ' cards \u00b7 ' + group;
      }
    });
  }

  function openStudyCard(name, index) {
    $('cardBig').style.minHeight = '';
    state.cardDeck = name;
    state.cardIndex = index;
    state.cardSide = 'front';
    bigCardSize = null;
    drawBigCard();
    openOverlay('cardOverlay');
    if (bigCardSize) { sizeCards([bigCardSize]); }
  }

  function drawStudyBigCard() {
    var name = state.cardDeck;
    var cards = deckCards(state[name]);
    var card = cards[state.cardIndex];
    var box = $('cardBig');
    var inner;
    if (card === undefined) { return; }
    clearNode(box);
    inner = document.createElement('div');
    inner.className = 'big-card study-big ' + deckGroupClass(name, card);
    fillStudySide(inner, card, state.cardSide === 'back' ? 'back' : 'front', name, state.cardIndex, cards.length);
    attachCardFlip(inner, flipBigCard);
    box.appendChild(inner);
    registerBigCard(inner, function (target, which) {
      fillStudySide(target, card, which, name, state.cardIndex, cards.length);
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
    if (group === 'Consonant pairs') {
      if (card.subgroup !== 'Consonants — pairs') { return false; }
    } else if (group === 'Single consonants') {
      if (card.subgroup !== 'Consonants — single sounds') { return false; }
    } else if (group && group !== 'All' && card.group !== group) { return false; }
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


  /* ---------- Pronunciation recordings: Web Audio, with an audio element only if Web Audio is unavailable ---------- */
  var soundPlayer = null;
  var soundPlayerButton = null;
  var soundPlaying = false;

  function soundAudioSrc(card, side) {
    if (!card || typeof card.slug !== 'string' || !card.slug) { return null; }
    return 'audio/' + card.slug + '-' + (side === 'back' ? 'back' : 'front') + '.mp3';
  }

  var soundCache = [];
  var SOUND_CACHE_LIMIT = 6;
  var soundQueue = [];
  var soundBusy = false;
  var soundSource = null;
  var soundGeneration = 0;

  function compactAudioBuffer(ctx, buffer, done, cancelled) {
    var rate = 22050, out, input, target, ratio, i = 0, end, j, k, sum;
    if (!buffer || buffer.sampleRate <= rate || buffer.numberOfChannels !== 1) {
      done(buffer);
      return;
    }
    try {
      ratio = buffer.sampleRate / rate;
      out = ctx.createBuffer(1, Math.max(1, Math.floor(buffer.length / ratio)), rate);
      input = buffer.getChannelData(0);
      target = out.getChannelData(0);
    } catch (e) {
      done(buffer);
      return;
    }
    function step() {
      if (cancelled && cancelled()) {
        input = null; target = null; buffer = null;
        done(null);
        return;
      }
      end = Math.min(target.length, i + 60000);
      for (; i < end; i++) {
        j = Math.floor(i * ratio);
        k = Math.floor((i + 1) * ratio);
        if (k > input.length) { k = input.length; }
        sum = 0;
        if (k <= j) { target[i] = input[j] || 0; continue; }
        for (var n = j; n < k; n++) { sum += input[n]; }
        target[i] = sum / (k - j);
      }
      if (i < target.length) {
        window.setTimeout(step, 0);
      } else {
        input = null; target = null; buffer = null;
        done(out);
      }
    }
    step();
  }

  function webAudioAvailable() {
    return !!(window.AudioContext || window.webkitAudioContext);
  }

  function soundCacheIndex(src) {
    var i;
    for (i = 0; i < soundCache.length; i++) {
      if (soundCache[i].src === src) { return i; }
    }
    return -1;
  }

  function notifySoundEntry(entry, buffer) {
    var callbacks = entry.callbacks, i;
    entry.callbacks = [];
    for (i = 0; i < callbacks.length; i++) { callbacks[i](buffer); }
  }

  function evictSoundEntry(index) {
    var entry = soundCache.splice(index, 1)[0];
    var q = soundQueue.indexOf(entry);
    entry.evicted = true;
    entry.buffer = null;
    if (q !== -1) { soundQueue.splice(q, 1); }
    if (entry.xhr) {
      try { entry.xhr.abort(); } catch (e) {}
    }
    notifySoundEntry(entry, null);
  }

  function finishSoundLoad(entry, buffer) {
    var index;
    if (entry.finished) { return; }
    entry.finished = true;
    entry.xhr = null;
    if (!entry.evicted) {
      if (buffer) { entry.buffer = buffer; }
      else {
        index = soundCache.indexOf(entry);
        if (index !== -1) { soundCache.splice(index, 1); }
      }
    }
    soundBusy = false;
    try {
      notifySoundEntry(entry, entry.evicted ? null : (buffer || null));
    } finally {
      runSoundQueue();
    }
  }

  function runSoundQueue() {
    var entry, xhr, ctx;
    if (soundBusy || !soundQueue.length) { return; }
    entry = soundQueue.shift();
    soundBusy = true;
    ctx = getAlarmContext();
    if (!ctx) { finishSoundLoad(entry, null); return; }
    try {
      xhr = new XMLHttpRequest();
      entry.xhr = xhr;
      xhr.open('GET', entry.src, true);
      xhr.responseType = 'arraybuffer';
      xhr.onreadystatechange = function () {
        var data;
        if (xhr.readyState !== 4 || entry.finished || entry.decoding) { return; }
        entry.xhr = null;
        data = null;
        try { data = xhr.response; } catch (e) {}
        if (entry.evicted || !(xhr.status >= 200 && xhr.status < 300) || !data) {
          finishSoundLoad(entry, null);
          return;
        }
        entry.decoding = true;
        try {
          ctx.decodeAudioData(data, function (buffer) {
            if (entry.evicted || !buffer) {
              finishSoundLoad(entry, null);
              return;
            }
            compactAudioBuffer(ctx, buffer, function (compact) {
              finishSoundLoad(entry, compact || null);
            }, function () { return entry.evicted; });
          }, function () {
            finishSoundLoad(entry, null);
          });
        } catch (e2) {
          finishSoundLoad(entry, null);
        }
      };
      xhr.send(null);
    } catch (e3) {
      finishSoundLoad(entry, null);
    }
  }

  function loadSoundBuffer(src, done, priority) {
    var index = soundCacheIndex(src), entry, q;
    if (index !== -1) {
      entry = soundCache.splice(index, 1)[0];
      soundCache.push(entry);
      if (entry.buffer) {
        if (done) { done(entry.buffer); }
        return;
      }
      if (done) { entry.callbacks.push(done); }
    } else {
      while (soundCache.length >= SOUND_CACHE_LIMIT) { evictSoundEntry(0); }
      entry = { src: src, buffer: null, callbacks: done ? [done] : [], xhr: null, evicted: false, finished: false, decoding: false };
      soundCache.push(entry);
      soundQueue.push(entry);
    }
    if (priority) {
      q = soundQueue.indexOf(entry);
      if (q > 0) {
        soundQueue.splice(q, 1);
        soundQueue.unshift(entry);
      }
    }
    runSoundQueue();
  }

  function prefetchSoundCard(card) {
    var front = soundAudioSrc(card, 'front');
    var back = soundAudioSrc(card, 'back');
    if (!front || !webAudioAvailable()) { return; }
    loadSoundBuffer(front, null, false);
    loadSoundBuffer(back, null, false);
  }

  function stopSoundSource() {
    var source = soundSource;
    soundSource = null;
    if (!source) { return; }
    try { source.onended = null; } catch (e) {}
    try { stopAlarmNode(source); } catch (e2) {}
    try { source.disconnect(); } catch (e3) {}
  }

  function setSoundPlayLabel(btn, playing) {
    if (!btn) { return; }
    clearNode(btn);
    btn.appendChild(textNode(playing ? 'Stop' : 'Play'));
    btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    btn.setAttribute('aria-label', playing ? 'Stop the recording' : 'Play the recording');
    if (playing) { addClass(btn, 'playing'); }
    else { removeClass(btn, 'playing'); }
  }

  function stopSoundAudio() {
    var a = soundPlayer;
    var btn = soundPlayerButton;
    soundGeneration += 1;
    soundPlaying = false;
    soundPlayerButton = null;
    stopSoundSource();
    if (a) {
      a.onended = null;
      a.onerror = null;
      try { a.pause(); } catch (e) {}
    }
    setSoundPlayLabel(btn, false);
  }

  function showSoundPlayError(note) {
    if (!note) { return; }
    clearNode(note);
    note.appendChild(textNode('The recording could not be played. Tap Play to try again.'));
    note.style.display = 'block';
  }

  function toggleSoundAudio(src, btn, note) {
    var index, ready, generation, ctx;
    if (!src) { return; }
    if (soundPlaying && soundPlayerButton === btn) {
      stopSoundAudio();
      return;
    }
    ctx = webAudioAvailable() ? getAlarmContext() : null;
    if (!ctx) {
      toggleSoundAudioElement(src, btn, note);
      return;
    }
    stopSoundAudio();
    if (note) {
      clearNode(note);
      note.style.display = 'none';
    }
    if (!alarmUnlocked || (ctx.state && ctx.state !== 'running')) {
      unlockWebAlarmAudio();
    }
    generation = soundGeneration;
    soundPlayerButton = btn;
    soundPlaying = true;
    index = soundCacheIndex(src);
    ready = index !== -1 && !!soundCache[index].buffer;
    if (ready) {
      setSoundPlayLabel(btn, true);
    } else {
      clearNode(btn);
      btn.appendChild(textNode('Loading…'));
      btn.setAttribute('aria-pressed', 'true');
      btn.setAttribute('aria-label', 'Loading the recording. Tap to stop.');
    }
    loadSoundBuffer(src, function (buffer) {
      var source;
      if (generation !== soundGeneration || soundPlayerButton !== btn) { return; }
      if (!buffer) {
        stopSoundAudio();
        showSoundPlayError(note);
        return;
      }
      try {
        ctx = getAlarmContext();
        if (typeof ctx.resume === 'function' && ctx.state !== 'running') {
          catchAlarmPromise(ctx.resume(), function () {});
        }
        source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        soundSource = source;
        source.onended = function () {
          if (generation === soundGeneration && soundSource === source) { stopSoundAudio(); }
        };
        startAlarmNode(source, 0);
        setSoundPlayLabel(btn, true);
      } catch (e) {
        stopSoundAudio();
        showSoundPlayError(note);
      }
    }, true);
  }

  function toggleSoundAudioElement(src, btn, note) {
    var a, result;
    if (!src) { return; }
    if (soundPlaying && soundPlayerButton === btn) {
      stopSoundAudio();
      return;
    }
    stopSoundAudio();
    if (note) {
      clearNode(note);
      note.style.display = 'none';
    }
    function fail() {
      if (soundPlayerButton !== btn) { return; }
      stopSoundAudio();
      showSoundPlayError(note);
    }
    try {
      /* One audio element, started inside the tap, so iOS 9 Safari allows it. */
      if (!soundPlayer) {
        soundPlayer = new window.Audio();
        soundPlayer.preload = 'none';
      }
      a = soundPlayer;
      a.onended = null;
      a.onerror = null;
      a.src = src;
      soundPlayerButton = btn;
      soundPlaying = true;
      a.onended = function () {
        if (soundPlayerButton === btn) { stopSoundAudio(); }
      };
      a.onerror = fail;
      setSoundPlayLabel(btn, true);
      result = a.play();
      if (result && typeof result.then === 'function') {
        result.then(null, function () {
          if (soundPlayerButton === btn) { fail(); }
        });
      }
    } catch (e) {
      soundPlayerButton = btn;
      fail();
    }
  }

  function addSoundPlay(parent, card, side) {
    var src = soundAudioSrc(card, side);
    var row, btn, note;
    if (!src) { return; }
    row = document.createElement('div');
    row.className = 'sound-play-row';
    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sound-play';
    btn.setAttribute('data-side', side);
    btn.setAttribute('data-card', String(card.number));
    btn.setAttribute('data-src', src);
    setSoundPlayLabel(btn, false);
    note = document.createElement('p');
    note.className = 'sound-play-note';
    note.setAttribute('role', 'status');
    note.style.display = 'none';
    on(btn, 'click', function (e) {
      e = e || window.event;
      if (e.stopPropagation) { e.stopPropagation(); }
      e.cancelBubble = true;
      if (e.preventDefault) { e.preventDefault(); }
      var starting = !(soundPlaying && soundPlayerButton === btn);
      toggleSoundAudio(src, btn, note);
      if (starting && webAudioAvailable()) {
        loadSoundBuffer(soundAudioSrc(card, side === 'back' ? 'front' : 'back'), null, false);
      }
    });
    row.appendChild(btn);
    row.appendChild(note);
    parent.appendChild(row);
  }

  function fillFront(parent, card) {
    var p, i, fm = card.frontMarks || {};
    p = document.createElement('p');
    p.className = 'sound-top';
    p.appendChild(textNode(fileCardNumber(card.number)));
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
    addSoundPlay(parent, card, 'front');
  }

  function fillBack(parent, card) {
    var p, i, v;
    p = document.createElement('p');
    p.className = 'sound-top';
    p.appendChild(textNode(fileCardNumber(card.number)));
    parent.appendChild(p);
    p = document.createElement('p');
    p.className = 'sound-cue';
    p.appendChild(textNode(card.plainCue));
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
    addSoundPlay(parent, card, 'back');
  }

  function openCard(index) {
    $('cardBig').style.minHeight = '';
    state.cardDeck = 'sounds';
    state.cardIndex = index;
    state.cardSide = 'front';
    bigCardSize = null;
    drawBigCard();
    openOverlay('cardOverlay');
    if (bigCardSize) { sizeCards([bigCardSize]); }
    prefetchSoundCard(state.sounds.cards[index]);
  }

  function drawBigCard() {
    var card;
    if (state.cardDeck === 'grammar' || state.cardDeck === 'etymology' || state.cardDeck === 'root-patterns') {
      drawStudyBigCard();
      return;
    }
    card = state.sounds.cards[state.cardIndex];
    var box = $('cardBig');
    var inner;
    clearNode(box);
    inner = document.createElement('div');
    inner.className = 'big-card ' + soundGroupClass(card);
    if (state.cardSide === 'back') { fillBack(inner, card); }
    else { fillFront(inner, card); }
    attachCardFlip(inner, flipBigCard);
    box.appendChild(inner);
    registerBigCard(inner, function (target, which) {
      if (which === 'back') { fillBack(target, card); }
      else { fillFront(target, card); }
    });
  }

  function drawFilters() {
    var box = $('soundFilters');
    var groups = ['All', 'Short vowel', 'Long vowel', 'Diphthong', 'Consonant pairs', 'Single consonants'];
    var i;
    clearNode(box);
    for (i = 0; i < groups.length; i++) {
      (function (name) {
        var b = document.createElement('button');
        b.type = 'button';
        var filterGroups = {'Short vowel': 'sound-short', 'Long vowel': 'sound-long', 'Diphthong': 'sound-diph', 'Consonant pairs': 'sound-pairs', 'Single consonants': 'sound-single'};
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
    loadSounds(function (err, data) {
      var grid = $('soundGrid');
      var cards, i, shown = 0, card;
      drawFilters();
      if (quizRun && quizRun.deck === 'pronunciation') { drawSectionQuiz(); return; }
      clearNode(grid);
      grid.style.minHeight = '';
      if (err) {
        $('soundStatus').style.display = 'block';
        $('soundStatus').textContent = err;
        return;
      }
      cards = data.cards || [];
      (function () {
        var filtered = [], fi, range, nodes = [], batchKey, shownCards = [];
        for (fi = 0; fi < cards.length; fi++) {
          if (!cardMatches(cards[fi], state.soundQuery, state.soundGroup)) { continue; }
          filtered.push(fi);
          shownCards.push(cards[fi]);
        }
        shown = filtered.length;
        batchKey = 'pronunciation|' + (state.soundGroup || 'All') + '|' + (state.soundQuery || '');
        range = batchRange(batchKey, filtered.length);
        addBatchPager(grid, batchKey, range, drawSounds);
        for (fi = range.start; fi < range.end; fi++) {
          (function (index) {
            var listCard = document.createElement('div');
            listCard.className = 'sound-card ' + soundGroupClass(cards[index]);
            bindListCard(listCard, function (side, target) {
              target = target || listCard;
              if (side === 'back') { fillBack(target, cards[index]); }
              else { fillFront(target, cards[index]); }
            }, function () { openCard(index); }, true);
            grid.appendChild(listCard);
            nodes.push(listCard);
          })(filtered[fi]);
        }
        if (range.pages <= 1) { addQuizEnds(grid, 'pronunciation', shownCards); }
        else { addBatchQuizzes(grid, 'pronunciation', shownCards, range, nodes); }
        addBatchPager(grid, batchKey, range, drawSounds);
      })();
      sizeGridCards(grid);
      $('soundStatus').style.display = 'block';
      $('soundStatus').textContent = shown + ' of ' + cards.length + ' sounds, ' + (cards.length * 2) + ' card sides';
    });
  }

  /* ---------- v86.5: section quizzes for the card decks ---------- */
  var QUIZ_FILES = {
    grammar: 'grammar-quiz.json',
    etymology: 'old-friends-quiz.json',
    'root-patterns': 'root-patterns-quiz.json',
    pronunciation: 'pronunciation-quiz.json'
  };
  var quizData = {};
  var quizLoading = {};
  var quizRun = null;

  function quizSectionName(deck, card) {
    if (!card) { return ''; }
    if (deck === 'pronunciation') { return card.subgroup || ''; }
    return card.group || '';
  }

  function quizCardKey(deck, card) {
    if (!card) { return ''; }
    if (deck === 'pronunciation') { return card.slug || ''; }
    return card.id || '';
  }

  function quizColourClass(deck, section) {
    if (deck === 'grammar') {
      if (section === 'Parts of Speech') { return 'quiz-g1'; }
      if (section === 'Sentence Building') { return 'quiz-g2'; }
      if (section === 'Punctuation') { return 'quiz-g3'; }
      if (section === 'Tenses and Time') { return 'quiz-g4'; }
      return 'quiz-grammar';
    }
    if (deck === 'etymology') { return 'quiz-e1'; }
    if (deck === 'root-patterns') { return 'quiz-e2'; }
    if (section === 'Short vowels') { return 'quiz-short'; }
    if (section === 'Long vowels') { return 'quiz-long'; }
    if (section === 'Diphthongs') { return 'quiz-diph'; }
    if (section === 'Consonants \u2014 pairs') { return 'quiz-pairs'; }
    if (section === 'Consonants \u2014 single sounds') { return 'quiz-single'; }
    return 'quiz-pron';
  }

  function quizDeckCards(deck) {
    if (deck === 'pronunciation') { return (state.sounds && state.sounds.cards) || []; }
    return deckCards(state[deck]);
  }

  function quizGrid(deck) {
    if (deck === 'pronunciation') { return $('soundGrid'); }
    return $(deckElementPrefix(deck) + 'Grid');
  }

  function loadQuiz(deck, done) {
    var file = QUIZ_FILES[deck];
    if (quizData[deck]) { done(null, quizData[deck]); return; }
    if (!file) { done('missing', null); return; }
    if (quizLoading[deck]) { quizLoading[deck].push(done); return; }
    quizLoading[deck] = [done];
    xhrGet(file, function (err, text) {
      var data = null, waiters = quizLoading[deck] || [], i;
      quizLoading[deck] = null;
      if (!err && text) { data = parseJSON(text); }
      if (data && data.cards) { quizData[deck] = data; }
      for (i = 0; i < waiters.length; i++) { waiters[i](data && data.cards ? null : 'load', quizData[deck] || null); }
    });
  }

  function sectionCards(deck, section) {
    var cards = quizDeckCards(deck), out = [], i;
    for (i = 0; i < cards.length; i++) {
      if (quizSectionName(deck, cards[i]) === section) { out.push(cards[i]); }
    }
    return out;
  }

  function addSectionQuiz(grid, deck, section, after) {
    var box, button, note;
    if (!grid || !section) { return; }
    box = document.createElement('div');
    box.className = 'deck-quiz-start ' + quizColourClass(deck, section);
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'deck-quiz-button';
    button.appendChild(textNode('Quiz: ' + section));
    button.setAttribute('data-deck', deck);
    button.setAttribute('data-section', section);
    note = document.createElement('p');
    note.className = 'deck-quiz-note';
    note.appendChild(textNode('A short quiz on the cards in this section.'));
    on(button, 'click', function () { startSectionQuiz(deck, section); });
    box.appendChild(button);
    box.appendChild(note);
    if (after && after.parentNode === grid && after.nextSibling) {
      grid.insertBefore(box, after.nextSibling);
    } else {
      grid.appendChild(box);
    }
  }

  function addQuizEnds(grid, deck, shown) {
    var i, section, next, kids, c, nodes = [];
    if (!grid) { return; }
    kids = grid.children;
    for (c = 0; c < kids.length; c++) {
      if (kids[c].className && (' ' + kids[c].className + ' ').indexOf(' sound-card ') !== -1) {
        nodes.push(kids[c]);
      }
    }
    for (i = 0; i < shown.length; i++) {
      section = quizSectionName(deck, shown[i]);
      next = shown[i + 1] ? quizSectionName(deck, shown[i + 1]) : null;
      if (section && next !== section) { addSectionQuiz(grid, deck, section, nodes[i] || null); }
    }
  }

  function startSectionQuiz(deck, section) {
    loadQuiz(deck, function (err, data) {
      var cards = sectionCards(deck, section);
      var queue = [], i, j, key, entry, missing = [];
      if (err || !data) {
        quizRun = { deck: deck, section: section, error: 'The quiz could not be loaded. Go back and try again.' };
        drawSectionQuiz();
        return;
      }
      for (i = 0; i < cards.length; i++) {
        key = quizCardKey(deck, cards[i]);
        entry = data.cards[key];
        if (!entry || !entry.questions || !entry.questions.length) { missing.push(key); continue; }
        for (j = 0; j < entry.questions.length; j++) {
          queue.push({ key: key, index: i, qi: j, q: entry.questions[j], title: entry.title || '' });
        }
      }
      quizRun = {
        deck: deck,
        section: section,
        queue: queue,
        total: queue.length,
        right: 0,
        feedback: '',
        wrong: false,
        done: false,
        missing: missing,
        locked: false
      };
      drawSectionQuiz();
      setScroll(0);
    });
  }

  function leaveSectionQuiz() {
    var deck = quizRun && quizRun.deck;
    quizRun = null;
    if (deck === 'pronunciation') { drawSounds(); }
    else if (deck) { drawDeck(deck); }
    setScroll(0);
  }

  function drawSectionQuiz() {
    var grid, run = quizRun, box, head, progress, q, i, opts, item, feedback, look;
    if (!run) { return; }
    grid = quizGrid(run.deck);
    if (!grid) { return; }
    clearNode(grid);
    box = document.createElement('div');
    box.className = 'deck-quiz ' + quizColourClass(run.deck, run.section);
    box.id = 'deckQuiz';

    head = document.createElement('button');
    head.type = 'button';
    head.className = 'deck-quiz-leave';
    head.id = 'deckQuizLeave';
    head.appendChild(textNode('\u2039 Back to the cards'));
    on(head, 'click', leaveSectionQuiz);
    box.appendChild(head);

    box.appendChild(vcEl('h2', 'deck-quiz-title', 'Quiz: ' + run.section));

    if (run.error) {
      box.appendChild(vcEl('p', 'deck-quiz-text', run.error));
      grid.appendChild(box);
      return;
    }

    progress = document.createElement('p');
    progress.className = 'deck-quiz-progress';
    progress.id = 'deckQuizProgress';
    progress.appendChild(textNode(run.right + ' of ' + run.total + ' right'));
    box.appendChild(progress);

    if (run.done || !run.queue.length) {
      box.appendChild(vcEl('p', 'deck-quiz-text', 'Well done. You answered every question in this section.'));
      grid.appendChild(box);
      return;
    }

    item = run.queue[0];
    if (item.title) { box.appendChild(vcEl('p', 'deck-quiz-card', item.title)); }
    q = document.createElement('p');
    q.className = 'deck-quiz-question';
    q.id = 'deckQuizQuestion';
    q.appendChild(textNode(item.q.q));
    box.appendChild(q);

    opts = document.createElement('div');
    opts.className = 'deck-quiz-options';
    for (i = 0; i < item.q.options.length; i++) {
      (function (choice) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'deck-quiz-option';
        b.appendChild(textNode(item.q.options[choice]));
        b.setAttribute('data-choice', String(choice));
        on(b, 'click', function () { answerSectionQuiz(choice); });
        opts.appendChild(b);
      })(i);
    }
    box.appendChild(opts);

    if (run.feedback) {
      feedback = document.createElement('p');
      feedback.className = 'deck-quiz-feedback';
      feedback.id = 'deckQuizFeedback';
      feedback.setAttribute('role', 'status');
      feedback.appendChild(textNode(run.feedback));
      box.appendChild(feedback);
    }
    if (run.wrong) {
      look = document.createElement('button');
      look.type = 'button';
      look.className = 'deck-quiz-look';
      look.id = 'deckQuizLook';
      look.appendChild(textNode('Look at the card'));
      on(look, 'click', function () { lookAtQuizCard(item); });
      box.appendChild(look);
    }
    grid.appendChild(box);
  }

  function lookAtQuizCard(item) {
    var cards = quizDeckCards(quizRun.deck), i, key = item.key;
    for (i = 0; i < cards.length; i++) {
      if (quizCardKey(quizRun.deck, cards[i]) === key) {
        if (quizRun.deck === 'pronunciation') { openCard(i); }
        else { openStudyCard(quizRun.deck, i); }
        return;
      }
    }
  }

  function answerSectionQuiz(choice) {
    var run = quizRun, item, later;
    if (!run || run.done || run.locked || !run.queue.length) { return; }
    item = run.queue[0];
    if (choice === item.q.answer_index) {
      run.queue.shift();
      run.right += 1;
      run.wrong = false;
      run.feedback = 'Yes.';
      if (!run.queue.length) { run.done = true; }
      drawSectionQuiz();
      return;
    }
    run.queue.shift();
    run.queue.push(item);
    run.wrong = true;
    run.feedback = 'Not quite. This question will come back later.';
    later = run.queue.length;
    drawSectionQuiz();
  }

  /* ---------- Update ---------- */

  function drawUpdate() {
    var v = state.version || {};
    var stored = lsGet(KEY_VERSION);
    var parsed = stored ? parseJSON(stored) : null;
    if (parsed && parsed.contentVersion) { v = parsed; state.version = parsed; }
    if (!v.contentVersion || parseInt(v.contentVersion, 10) < parseInt(APP_VERSION, 10)) {
      v = { contentVersion: APP_VERSION, updated: '2026-12-29' };
      state.version = v;
    }
    /* Show the version of the code actually running, not a newer version file. */
    setText($('versionLine'), 'Content version ' + APP_VERSION + ' · 2026-12-31');
    setText($('cacheLine'), offlineDetail);
    renderDiagnostic();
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
    try {
      if (ac.status === 4) { ac.swapCache(); }
      if (ac.status === 1) { ac.update(); }
    } catch (e) {}
  }

  /* ---------- Help ---------- */

  var KEY_HELP_JSON = PREFIX + 'help.json';
  var helpLoading = false;
  var helpUpdates = 0;

  function validHelp(data) {
    return !!(data && typeof data.title === 'string' && typeof data.intro === 'string' && isArray(data.sections));
  }

  function renderHelp() {
    var box = $('helpContent');
    var data = state.help;
    var i, j, section, card;
    if (!box) { return; }
    clearNode(box);
    function add(parent, tag, cls, text) {
      var el = document.createElement(tag);
      if (cls) { el.className = cls; }
      el.appendChild(textNode(text));
      parent.appendChild(el);
      return el;
    }
    if (!data) {
      add(box, 'p', 'status', helpLoading ? 'Loading…' : 'Help could not be loaded. Connect to Wi-Fi and open Help again.');
      return;
    }
    add(box, 'h1', 'chapter-title', data.title);
    add(box, 'p', 'help-intro', data.intro);
    for (i = 0; i < data.sections.length; i++) {
      section = data.sections[i];
      if (section && section.tab === 'Notes') { continue; }
      if (section && section.tab === 'Calendar' && isArray(section.lines)) {
        section = { tab: section.tab, heading: section.heading, lines: section.lines.slice(0) };
        for (j = 0; j < section.lines.length; j++) {
          if (section.lines[j] === 'Tap Backup / Copy all calendar entries to copy all your calendar entries. Keep the copy safe.') {
            section.lines[j] = 'These calendar entries are not backed up.';
          }
        }
      }
      card = document.createElement('div');
      card.className = 'help-section';
      card.setAttribute('data-tab', section.tab || '');
      add(card, 'h2', 'help-heading', section.heading);
      for (j = 0; j < (isArray(section.lines) ? section.lines.length : 0); j++) {
        var line = section.lines[j];
        var email = 'afatherofthefatherless@gmail.com';
        var at = typeof line === 'string' ? line.indexOf(email) : -1;
        if (at >= 0) {
          var helpLine = add(card, 'p', 'help-line', line.substring(0, at));
          add(helpLine, 'span', 'offline-email', email);
          if (at + email.length < line.length) {
            helpLine.appendChild(textNode(line.substring(at + email.length)));
          }
        } else {
          add(card, 'p', 'help-line', line);
        }
      }
      box.appendChild(card);
    }
  }

  function refreshHelpPanel() {
    if (state.tab === 'help') { renderHelp(); }
  }

  function loadHelp(url, done) {
    var first = !state.help;
    var updates = helpUpdates;
    var saved, parsed;
    if (!state.help) {
      saved = lsGet(KEY_HELP_JSON);
      parsed = saved ? parseJSON(saved) : null;
      if (validHelp(parsed)) { state.help = parsed; }
    }
    helpLoading = true;
    xhrGet(url, function (err, text) {
      var data = !err && text ? parseJSON(text) : null;
      helpLoading = false;
      if (validHelp(data) && (done || updates === helpUpdates)) {
        lsSet(KEY_HELP_JSON, text);
        state.help = data;
        if (done) { helpUpdates += 1; }
      }
      if (first || state.tab === 'help' || done) { refreshHelpPanel(); }
      if (done) { done(); }
    });
  }

  function drawHelp() {
    var saved, parsed;
    if (!state.help) {
      saved = lsGet(KEY_HELP_JSON);
      parsed = saved ? parseJSON(saved) : null;
      if (validHelp(parsed)) { state.help = parsed; }
      if (!state.help && !helpLoading) {
        loadHelp('help.json', null);
      }
    }
    renderHelp();
  }

  /* ---------- Research ---------- */

  var RESEARCH_FILE = 'the-singing-religion.md';
  var KEY_RESEARCH = PREFIX + 'research.the-singing-religion';
  var RESEARCH_TITLE = '### The Singing Religion: A Short History of Singing in Christianity';
  var RESEARCH_DISCLAIMER = 'We do our best to check our sources and we share our work. Spot a mistake? Email us here (afatherofthefatherless@gmail.com), and we will look together. All glory to God the Most High, our Lord and Saviour Jesus Christ.';
  var researchText = null;
  var researchRequest = 0;
  var researchLoading = false;

  function validResearch(text) {
    return !!text && text.indexOf(RESEARCH_TITLE) === 0;
  }

  function savedResearch() {
    var saved = lsGet(KEY_RESEARCH);
    return validResearch(saved) ? saved : null;
  }

  function researchInline(parent, text) {
    var re = /\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(([^)]+)\)/g;
    var last = 0, m, el;
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) { parent.appendChild(textNode(text.substring(last, m.index))); }
      if (m[1] !== undefined && m[0].indexOf('**') === 0) {
        el = document.createElement('strong');
        researchInline(el, m[1]);
        parent.appendChild(el);
      } else if (m[2] !== undefined) {
        el = document.createElement('em');
        researchInline(el, m[2]);
        parent.appendChild(el);
      } else {
        /* Write links out as text for the old iPad. */
        parent.appendChild(textNode(m[3] + ' (' + m[4] + ')'));
      }
      last = re.lastIndex;
    }
    if (last < text.length) { parent.appendChild(textNode(text.substring(last))); }
  }

  function renderResearch() {
    var box = $('researchArticle');
    var blocks, i, block, lines, j, el, heading;
    if (!box) { return; }
    clearNode(box);
    if (!researchText) {
      el = document.createElement('p');
      el.className = 'status';
      el.appendChild(textNode(researchLoading ? 'Loading…' : 'This article could not be loaded. Connect to Wi-Fi and open it again.'));
      box.appendChild(el);
      return;
    }
    blocks = researchText.replace(/\r\n?/g, '\n').split(/\n\s*\n/);
    for (i = 0; i < blocks.length; i++) {
      block = blocks[i].replace(/^\s+|\s+$/g, '');
      if (!block) { continue; }
      if (i === blocks.length - 1 && block === RESEARCH_DISCLAIMER) {
        /* The shared disclaimer footer ends the article with the email address as plain text. */
        continue;
      }
      if (block.indexOf('Sources: ') === 0) { continue; }
      lines = block.split('\n');
      heading = /^(#{1,6})\s+(.*)$/.exec(block);
      if (heading && lines.length === 1) {
        if (i === 0) {
          el = document.createElement('h1');
          el.className = 'chapter-title research-title';
        } else {
          el = document.createElement('h2');
          el.className = 'lib-h2 research-section';
        }
        researchInline(el, heading[2]);
      } else if (/^>\s?/.test(block)) {
        el = document.createElement('blockquote');
        el.className = 'lib-p';
        researchInline(el, block.replace(/^>\s?/gm, '').replace(/\n/g, ' '));
      } else if (/^(?:[-*+]|\d+\.)\s+/.test(block)) {
        el = document.createElement(/^\d+\./.test(block) ? 'ol' : 'ul');
        for (j = 0; j < lines.length; j++) {
          var li = document.createElement('li');
          li.className = 'lib-p';
          researchInline(li, lines[j].replace(/^(?:[-*+]|\d+\.)\s+/, ''));
          el.appendChild(li);
        }
      } else {
        el = document.createElement('p');
        el.className = 'lib-p' + (block.indexOf('Sources: ') === 0 ? ' research-sources' : '');
        researchInline(el, lines.join(' '));
      }
      box.appendChild(el);
    }
    el = document.createElement('p');
    el.className = 'lib-p research-sources';
    el.id = 'researchSourcesNote';
    el.appendChild(textNode('Sources are in the Library under Sources.'));
    box.appendChild(el);
    if (state.libSection === 'research') { placeLibraryBack('research'); }
  }

  /* ---------- Sources ---------- */

  var KEY_SOURCES = PREFIX + 'sources.json';
  var sourcesData = null;
  var sourcesRequest = 0;

  function validSources(data) {
    return !!(data && data.contact && typeof data.contact.heading === 'string' &&
      isArray(data.contact.lines) && isArray(data.groups));
  }

  function savedSources() {
    var text = lsGet(KEY_SOURCES);
    var data = text ? parseJSON(text) : null;
    return validSources(data) ? data : null;
  }

  function renderSources(loading) {
    var box = $('sourcesContent');
    var i, j, card;
    if (!box) { return; }
    clearNode(box);
    function add(parent, tag, cls, text) {
      var el = document.createElement(tag);
      el.className = cls;
      el.appendChild(textNode(text));
      parent.appendChild(el);
      return el;
    }
    add(box, 'h1', 'chapter-title research-title', 'Sources');
    if (!sourcesData) {
      add(box, 'p', 'status', loading ? 'Loading…' : 'Sources could not be loaded. Connect to Wi-Fi and open Sources again.');
      return;
    }
    card = add(box, 'div', 'sources-contact', '');
    add(card, 'h2', 'sources-contact-heading', sourcesData.contact.heading);
    for (j = 0; j < sourcesData.contact.lines.length; j++) {
      add(card, 'p', 'sources-contact-line', String(sourcesData.contact.lines[j]));
    }
    for (i = 0; i < sourcesData.groups.length; i++) {
      card = add(box, 'div', 'sources-group', '');
      add(card, 'h2', 'lib-h2 sources-heading', String(sourcesData.groups[i].title || ''));
      var list = isArray(sourcesData.groups[i].sources) ? sourcesData.groups[i].sources : [];
      for (j = 0; j < list.length; j++) {
        var p = add(card, 'p', 'lib-p sources-line', '');
        researchInline(p, String(list[j]));
      }
    }
    if (state.libSection === 'sources') { placeLibraryBack('sources'); }
  }

  function loadSources(url, done) {
    var id = ++sourcesRequest;
    if (!sourcesData) { sourcesData = savedSources(); }
    function finish(err, text) {
      var data;
      if (id === sourcesRequest) {
        data = !err && text ? parseJSON(text) : null;
        if (validSources(data)) {
          if (lsGet(KEY_SOURCES) !== text) { lsSet(KEY_SOURCES, text); }
          sourcesData = data;
        }
        if (!sourcesData) { sourcesData = savedSources(); }
        if (state.tab === 'library' && state.libSection === 'sources') { renderSources(false); placeLibraryBack('sources'); }
      }
      if (done) { done(); }
    }
    xhrGet(url, finish);
  }

  function drawSources() {
    if (!sourcesData) { sourcesData = savedSources(); }
    renderSources(!sourcesData);
    if (!sourcesData) { loadSources('sources.json', null); }
    placeLibraryBack('sources');
  }

  function loadResearch(url, updating, done) {
    var id = ++researchRequest;
    var xhr, finished = false;
    if (!researchText) { researchText = savedResearch(); }
    researchLoading = true;
    function finish(text) {
      if (finished) { return; }
      finished = true;
      if (id === researchRequest) {
        researchLoading = false;
        if (validResearch(text)) {
          if (lsGet(KEY_RESEARCH) !== text) { lsSet(KEY_RESEARCH, text); }
          if (researchText !== text || !$('researchArticle').querySelector('h1')) {
            researchText = text;
            renderResearch();
          }
        }
        if (!researchText) { researchText = savedResearch(); renderResearch(); }
      }
      if (done) { done(); }
    }
    try {
      xhr = new XMLHttpRequest();
      xhr.open('GET', url, true);
      if (typeof xhr.overrideMimeType === 'function') {
        xhr.overrideMimeType('text/plain; charset=utf-8');
      }
      xhr.onreadystatechange = function () {
        if (xhr.readyState !== 4) { return; }
        if ((xhr.status >= 200 && xhr.status < 300) || xhr.status === 0) {
          finish(xhr.responseText);
        } else { finish(null); }
      };
      xhr.send(null);
    } catch (e) {
      finish(null);
    }
  }

  function drawResearch() {
    if (!researchText) { researchText = savedResearch(); }
    if (!researchText && !researchLoading) {
      loadResearch(RESEARCH_FILE, false, null);
    }
    renderResearch();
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
         xhrGet(cacheBust('grammar.json'), function (errGram, gramText) {
          xhrGet(cacheBust('etymology.json'), function (errEty, etyText) {
          xhrGet(cacheBust('root-patterns.json'), function (errRoot, rootText) {
          var rootData = !errRoot && rootText ? parseJSON(rootText) : null;
          if (rootData && (isArray(rootData) || isArray(rootData.cards))) {
            lsSet(KEY_ROOT_JSON, rootText);
            state['root-patterns'] = rootData;
          }
          var changed = String(remote.contentVersion) !== current;
          var gramData, etyData;
          if (!errLib && libText && parseJSON(libText)) {
            lsSet(KEY_LIB_JSON, libText);
            state.library = parseJSON(libText);
          }
          if (!errSnd && sndText && parseJSON(sndText)) {
            lsSet(KEY_SND_JSON, sndText);
            state.sounds = parseJSON(sndText);
          }
          gramData = !errGram && gramText ? parseJSON(gramText) : null;
          if (gramData && (isArray(gramData) || isArray(gramData.cards))) {
            lsSet(KEY_GRAM_JSON, gramText);
            state.grammar = gramData;
          }
          etyData = !errEty && etyText ? parseJSON(etyText) : null;
          if (etyData && (isArray(etyData) || isArray(etyData.cards))) {
            lsSet(KEY_ETY_JSON, etyText);
            state.etymology = etyData;
          }
          lsSet(KEY_VERSION, JSON.stringify(remote));
          state.version = remote;
          loadHelp(cacheBust('help.json'), function () {
          loadResearch(cacheBust(RESEARCH_FILE), true, function () {
          loadSources(cacheBust('sources.json'), function () {
          refreshAppCache();
          drawUpdate();
          if (String(remote.contentVersion) !== APP_VERSION) {
            setUpdateStatus('Version ' + remote.contentVersion + ' is available. Close and reopen Biblia Study on Wi-Fi to use it.');
          } else {
            setUpdateStatus('Up to date');
          }
          });
          });
          });
          });
          });
         });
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


  /* ---------- Calendar, Clock ---------- */

  var KEY_DAYS = 'bd_mini_reminders_v1';
  var KEY_CLOCK = 'bd_mini_clock_v1';
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  var dayItems = [];
  var calYear = 0;
  var calMonth = 0;
  var calSelected = '';
  var clockPrefs = { hour24: true, seconds: true };
  var timer = { minutes: 10, remaining: 600, running: false, endsAt: 0, done: false, tick: null };

  function pad2(n) { return n < 10 ? '0' + n : String(n); }
  function dateKey(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function keyToDate(key) {
    var p = String(key || '').split('-');
    return new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
  }
  function longDate(d) {
    return WEEKDAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }
  function newId() {
    return String(new Date().getTime()) + '-' + String(Math.floor(Math.random() * 100000));
  }
  function trimText(s) { return String(s == null ? '' : s).replace(/^\s+|\s+$/g, ''); }

  function loadList(key) {
    var raw = lsGet(key);
    var list = raw ? parseJSON(raw) : null;
    if (!list || typeof list.length !== 'number') { return []; }
    return list;
  }

  /* ----- Calendar ----- */


  /* v75: streak counter. Counts every marked day, including after gaps. */
  var KEY_STREAK_DAYS = PREFIX + 'streak.days';
  var KEY_STREAK_OFFSET = PREFIX + 'streak.offset';
  var KEY_STREAK_SEEDED = PREFIX + 'streak.seeded2';
  var streakSeenDay = '';

  /* v76: replace the carried-over offset with the actual marked days, once. */
  function seedStreakDays() {
    var raw, days, seen, d, end, k, i;
    if (lsGet(KEY_STREAK_SEEDED) === '1') { return; }
    raw = lsGet(KEY_STREAK_OFFSET);
    if (raw !== null && raw !== undefined && raw !== '' && parseInt(raw, 10) !== 115 && parseInt(raw, 10) !== 0) {
      return;
    }
    days = streakDays();
    seen = {};
    for (i = 0; i < days.length; i++) { seen[days[i]] = true; }
    d = new Date(2026, 8, 5, 12, 0, 0);
    end = new Date(2026, 11, 29, 12, 0, 0);
    while (d.getTime() <= end.getTime()) {
      k = dateKey(d);
      if (!seen[k]) { seen[k] = true; days.push(k); }
      d.setDate(d.getDate() + 1);
    }
    days.sort();
    /* Save the days before clearing the old offset, so a failed save can retry. */
    if (!lsSet(KEY_STREAK_DAYS, JSON.stringify(days))) { return; }
    if (!lsSet(KEY_STREAK_OFFSET, '0')) { return; }
    lsSet(KEY_STREAK_SEEDED, '1');
  }

  function streakOffset() {
    var raw, n;
    seedStreakDays();
    raw = lsGet(KEY_STREAK_OFFSET);
    n = parseInt(raw, 10);
    if (isNaN(n) || n < 0) { return 0; }
    return n;
  }

  function streakDays() {
    var raw = lsGet(KEY_STREAK_DAYS);
    var data = raw ? parseJSON(raw) : null;
    var out = [];
    var seen = {};
    var i, k;
    if (!data || !isArray(data)) { return out; }
    for (i = 0; i < data.length; i++) {
      k = data[i];
      if (typeof k !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(k) || seen[k]) { continue; }
      seen[k] = true;
      out.push(k);
    }
    return out;
  }

  function streakHasDay(days, key) {
    var i;
    for (i = 0; i < days.length; i++) {
      if (days[i] === key) { return true; }
    }
    return false;
  }

  function streakTotal() {
    return streakOffset() + streakDays().length;
  }

  function markStreakToday() {
    var key = dateKey(new Date());
    var days;
    streakOffset();
    days = streakDays();
    if (!streakHasDay(days, key)) {
      days.push(key);
      lsSet(KEY_STREAK_DAYS, JSON.stringify(days));
    }
    streakSeenDay = key;
    drawStreak();
    if (state.tab === 'calendar') { drawCalendar(); }
  }

  function drawStreak() {
    var el = $('calStreakCount');
    var box = $('calStreak');
    var total = streakTotal();
    if (el) { setText(el, String(total)); }
    if (box) { box.setAttribute('aria-label', total + ' Day Streak'); }
  }

  function watchStreakDay() {
    var key = dateKey(new Date());
    if (streakSeenDay && key !== streakSeenDay) { markStreakToday(); }
  }

  function loadDays() { dayItems = loadList(KEY_DAYS); }
  function saveDays() { return lsSet(KEY_DAYS, JSON.stringify(dayItems)); }

  function itemsForDay(key) {
    var out = [];
    var i;
    for (i = 0; i < dayItems.length; i++) {
      if (dayItems[i].date === key) { out.push(dayItems[i]); }
    }
    return out;
  }

  function drawCalendar() {
    var body = $('calBody');
    var first = new Date(calYear, calMonth, 1);
    var lead = (first.getDay() + 6) % 7;
    var daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    var todayKey = dateKey(new Date());
    var cell = 0;
    var total = Math.ceil((lead + daysInMonth) / 7) * 7;
    var tr, td, day;
    setText($('calTitle'), MONTHS[calMonth] + ' ' + calYear);
    clearNode(body);
    tr = document.createElement('tr');
    for (cell = 0; cell < total; cell++) {
      td = document.createElement('td');
      day = cell - lead + 1;
      if (day < 1 || day > daysInMonth) {
        td.className = 'cal-empty';
      } else {
        td.appendChild(makeDayButton(day, todayKey));
      }
      tr.appendChild(td);
      if (cell % 7 === 6) {
        body.appendChild(tr);
        tr = document.createElement('tr');
      }
    }
    drawDayItems();
  }

  function makeDayButton(day, todayKey) {
    var key = calYear + '-' + pad2(calMonth + 1) + '-' + pad2(day);
    var btn = document.createElement('button');
    var num = document.createElement('span');
    var dot;
    var count = itemsForDay(key).length;
    btn.type = 'button';
    btn.className = 'cal-day';
    btn.setAttribute('data-date', key);
    num.className = 'cal-num';
    num.appendChild(textNode(String(day)));
    btn.appendChild(num);
    if (count) {
      dot = document.createElement('span');
      dot.className = 'cal-dot';
      btn.appendChild(dot);
    }
    if (streakHasDay(streakDays(), key)) { addClass(btn, 'cal-marked'); }
    if (key === todayKey) { addClass(btn, 'cal-today'); }
    if (key === calSelected) { addClass(btn, 'cal-selected'); }
    on(btn, 'click', function () {
      calSelected = key;
      drawCalendar();
    });
    return btn;
  }

  function goMonth(step) {
    var d = new Date(calYear, calMonth + step, 1);
    calYear = d.getFullYear();
    calMonth = d.getMonth();
    drawCalendar();
  }

  function goToday() {
    var now = new Date();
    calYear = now.getFullYear();
    calMonth = now.getMonth();
    calSelected = dateKey(now);
    drawCalendar();
  }

  function drawDayItems() {
    var box = $('dayItems');
    var list = itemsForDay(calSelected);
    var i;
    var d = keyToDate(calSelected);
    var todayKey = dateKey(new Date());
    setText($('calDayTitle'), (calSelected === todayKey ? 'Today \u00b7 ' : '') + longDate(d));
    clearNode(box);
    if (!list.length) {
      var p = document.createElement('p');
      p.className = 'clock-empty';
      p.appendChild(textNode('Nothing added for this day.'));
      box.appendChild(p);
      return;
    }
    for (i = 0; i < list.length; i++) {
      box.appendChild(makeDayItemRow(list[i], drawCalendar));
    }
  }

  function makeDayItemRow(item, redraw) {
    var row = document.createElement('div');
    var tick = document.createElement('button');
    var text = document.createElement('div');
    var del = document.createElement('button');
    var confirm = document.createElement('div');
    var yes = document.createElement('button');
    var no = document.createElement('button');
    row.className = 'day-item' + (item.done ? ' done' : '');
    tick.type = 'button';
    tick.className = 'day-tick';
    tick.setAttribute('aria-label', item.done ? 'Mark not done' : 'Mark done');
    tick.appendChild(textNode(item.done ? '\u2713' : '\u25CB'));
    on(tick, 'click', function () {
      item.done = !item.done;
      saveDays();
      redraw();
    });
    text.className = 'day-text';
    text.appendChild(textNode(item.text));
    del.type = 'button';
    del.className = 'day-del';
    del.appendChild(textNode('\u2715'));
    del.setAttribute('aria-label', 'Delete');
    confirm.className = 'day-confirm';
    confirm.style.display = 'none';
    confirm.appendChild(textNode('Delete? '));
    yes.type = 'button';
    yes.className = 'tool';
    yes.appendChild(textNode('Yes'));
    no.type = 'button';
    no.className = 'tool';
    no.appendChild(textNode('Cancel'));
    confirm.appendChild(yes);
    confirm.appendChild(document.createTextNode(' '));
    confirm.appendChild(no);
    on(del, 'click', function () { confirm.style.display = 'block'; });
    on(no, 'click', function () { confirm.style.display = 'none'; });
    on(yes, 'click', function () {
      var i;
      for (i = 0; i < dayItems.length; i++) {
        if (dayItems[i].id === item.id) { dayItems.splice(i, 1); break; }
      }
      saveDays();
      redraw();
    });
    row.appendChild(tick);
    row.appendChild(del);
    row.appendChild(text);
    row.appendChild(confirm);
    return row;
  }

  var dayAddTouchAt = 0;

  function setDayAddStatus(text) {
    var el = $('dayAddStatus');
    if (el) { setText(el, text || ''); }
  }

  function requestAddDayItem(e) {
    var input = $('dayItemText');
    var now = new Date().getTime();
    if (e && e.type === 'click' && dayAddTouchAt && (now - dayAddTouchAt) < 800) { return; }
    if (e && e.type === 'touchend') {
      dayAddTouchAt = now;
      if (e.preventDefault) { e.preventDefault(); }
    }
    try {
      if (input && input.blur) { input.blur(); }
    } catch (err) {}
    addDayItem();
  }

  function addDayItem() {
    var input = $('dayItemText');
    var text = trimText(input ? input.value : '');
    var item;
    var saved;
    if (!text) {
      setDayAddStatus('Type an item first, then tap Add');
      return;
    }
    item = { id: newId(), date: calSelected, text: text, done: false };
    dayItems.push(item);
    saved = saveDays();
    if (!saved) {
      dayItems.pop();
      setDayAddStatus('Could not save on this iPad - storage is full');
      return;
    }
    input.value = '';
    setDayAddStatus('');
    drawCalendar();
  }

  /* ----- Timer audio ----- */

  var alarmRinging = false;
  var alarmTimer = null;
  var alarmDeadline = 0;
  var alarmPreviewTimer = null;
  var alarmContext = null;
  var alarmUnlocked = false;
  var alarmBuffer = null;
  var alarmSources = [];
  var KEY_TIMER_SOUND = PREFIX + 'timer.sound';
  var TIMER_SOUNDS = {
    ngoni: 'ngoni-timer-minute.mp3'
  };

  /* The timer uses Robin's recorded ngoni. Move any earlier choice to it. */
  function timerSound() {
    if (lsGet(KEY_TIMER_SOUND) !== 'ngoni') { lsSet(KEY_TIMER_SOUND, 'ngoni'); }
    return 'ngoni';
  }

  function syncTimerSoundSource(audio) {
    var file = TIMER_SOUNDS[timerSound()];
    if (audio && audio.getAttribute('src') !== file) {
      audio.setAttribute('src', file);
      audio.load();
      alarmMediaUnlocked = false;
    }
  }

  function startAlarmNode(node, when) {
    if (node.start) { node.start(when); }
    else if (node.noteOn) { node.noteOn(when); }
  }

  function stopAlarmNode(node) {
    if (node.stop) { node.stop(0); }
    else if (node.noteOff) { node.noteOff(0); }
  }

  function getAlarmContext() {
    var Context = window.AudioContext || window.webkitAudioContext;
    try {
      if (!Context) { return null; }
      if (!alarmContext || alarmContext.state === 'closed') {
        if (alarmContext) {
          while (soundCache.length) { evictSoundEntry(0); }
        }
        alarmContext = new Context();
        alarmBuffer = null;
        alarmUnlocked = false;
      }
      return alarmContext;
    } catch (e) {
      return null;
    }
  }

  var alarmMediaUnlocked = false;
  var alarmMediaActive = false;
  var alarmMediaGeneration = 0;
  var alarmMediaBound = false;

  function getAlarmMedia() {
    var audio = $('alarmAudio');
    if (!audio || typeof audio.play !== 'function' || typeof audio.pause !== 'function') { return null; }
    if (!alarmMediaBound) {
      alarmMediaBound = true;
      on(audio, 'error', function () {
        if (alarmMediaActive) { alarmMediaFailed(alarmMediaGeneration); }
      });
      on(audio, 'ended', function () {
        if (!alarmMediaActive) { return; }
        alarmMediaActive = false;
        if (alarmRinging) { stopRingingAlarm(); }
        else { clearAlarmPreview(); }
      });
    }
    return audio;
  }

  function resetAlarmMediaTime(audio) {
    try { audio.currentTime = 0; } catch (e) {}
  }

  function catchAlarmPromise(result, fail) {
    if (result && typeof result['catch'] === 'function') {
      result['catch'](fail);
    }
  }

  function primeAlarmMedia() {
    var audio = getAlarmMedia();
    var result, ok = true;
    if (!audio) { return false; }
    syncTimerSoundSource(audio);
    if (alarmMediaUnlocked) { return true; }
    if (alarmMediaActive) { return true; }
    try {
      audio.muted = true;
      audio.loop = false;
      try {
        result = audio.play();
      } finally {
        audio.pause();
        resetAlarmMediaTime(audio);
        audio.muted = false;
      }
      alarmMediaUnlocked = true;
      catchAlarmPromise(result, function (err) {
        /* Pausing the silent priming playback normally aborts it; that is expected. */
        if (err && err.name === 'NotAllowedError') {
          alarmMediaUnlocked = false;
        }
      });
    } catch (e) {
      ok = false;
      alarmMediaUnlocked = false;
      try { audio.muted = false; } catch (e2) {}
    }
    return ok;
  }

  function prefetchAlarm() {
    var ctx = getAlarmContext();
    if (ctx) { loadAlarmBuffer(ctx, null); }
  }

  function unlockAlarmAudio() {
    if (webAudioAvailable() && getAlarmContext()) {
      var unlocked = unlockWebAlarmAudio();
      prefetchAlarm();
      return unlocked;
    }
    return primeAlarmMedia();
  }

  var audioUnlockNeeded = true;
  function unlockAudioOnFirstTap() {
    var ctx;
    if (!webAudioAvailable()) { return; }
    ctx = getAlarmContext();
    if (!ctx) { return; }
    if (audioUnlockNeeded || !alarmUnlocked || (ctx.state && ctx.state !== 'running')) {
      if (unlockWebAlarmAudio()) {
        audioUnlockNeeded = false;
      }
    }
    if (state.tab === 'clock' && !alarmBuffer && !alarmBufferLoading && !alarmClockPrefetched) {
      alarmClockPrefetched = true;
      prefetchAlarm();
    }
  }
  var alarmClockPrefetched = false;

  function unlockWebAlarmAudio() {
    var ctx = getAlarmContext();
    var source, result;
    if (!ctx) { return false; }
    try {
      if (typeof ctx.resume === 'function' && ctx.state !== 'running') {
        result = ctx.resume();
        catchAlarmPromise(result, function () {});
      }
      source = ctx.createBufferSource();
      source.buffer = ctx.createBuffer(1, 1, ctx.sampleRate || 22050);
      source.connect(ctx.destination);
      startAlarmNode(source, 0);
      alarmUnlocked = true;
      return true;
    } catch (e) {
      alarmUnlocked = false;
      return false;
    }
  }

  var alarmBufferLoading = false;
  var alarmBufferCallbacks = [];

  function loadAlarmBuffer(ctx, done) {
    var xhr;
    if (alarmBuffer) {
      if (done) { done(true); }
      return;
    }
    if (done) { alarmBufferCallbacks.push(done); }
    if (alarmBufferLoading) { return; }
    alarmBufferLoading = true;

    function finish(buffer) {
      var callbacks = alarmBufferCallbacks;
      var i;
      if (!alarmBufferLoading) { return; }
      alarmBufferLoading = false;
      alarmBufferCallbacks = [];
      if (buffer && ctx === alarmContext) { alarmBuffer = buffer; }
      for (i = 0; i < callbacks.length; i++) { callbacks[i](!!alarmBuffer); }
    }
    try {
      xhr = new XMLHttpRequest();
      xhr.open('GET', TIMER_SOUNDS.ngoni, true);
      xhr.responseType = 'arraybuffer';
      xhr.onreadystatechange = function () {
        if (xhr.readyState !== 4) { return; }
        if (!((xhr.status >= 200 && xhr.status < 300) || xhr.status === 0) || !xhr.response) {
          finish(null);
          return;
        }
        try {
          ctx.decodeAudioData(xhr.response, function (buffer) {
            compactAudioBuffer(ctx, buffer, finish);
          }, function () { finish(null); });
        } catch (e) { finish(null); }
      };
      xhr.onerror = function () { finish(null); };
      xhr.send(null);
    } catch (e2) { finish(null); }
  }

  function clearAlarmPreview() {
    if (alarmPreviewTimer !== null) {
      window.clearTimeout(alarmPreviewTimer);
      alarmPreviewTimer = null;
    }
  }

  function stopAlarmSound() {
    var i, audio = $('alarmAudio');
    clearAlarmPreview();
    alarmMediaGeneration += 1;
    alarmMediaActive = false;
    if (alarmPending) {
      alarmPending = false;
      setTimerSoundStatus('');
    }
    if (audio && typeof audio.pause === 'function') {
      try { audio.loop = false; } catch (e5) {}
      try { audio.pause(); } catch (e3) {}
      resetAlarmMediaTime(audio);
      try { audio.muted = false; } catch (e4) {}
    }
    for (i = 0; i < alarmSources.length; i++) {
      try { stopAlarmNode(alarmSources[i]); } catch (e) {}
      try { alarmSources[i].disconnect(); } catch (e2) {}
    }
    alarmSources = [];
  }

  function startRecordedAlarm(ctx) {
    var source, gain;
    try {
      source = ctx.createBufferSource();
      source.buffer = alarmBuffer;
      source.loop = false;
      source.onended = function () {
        if (alarmSources.indexOf(source) !== -1) {
          if (alarmRinging) { stopRingingAlarm(); }
          else { stopAlarmSound(); }
        }
      };
      if (typeof ctx.createGain === 'function') {
        gain = ctx.createGain();
      } else if (typeof ctx.createGainNode === 'function') {
        gain = ctx.createGainNode();
      }
      if (gain) {
        gain.gain.value = 1;
        source.connect(gain);
        gain.connect(ctx.destination);
        startAlarmNode(source, 0);
        alarmSources.push(source);
        return true;
      }
      source.connect(ctx.destination);
      startAlarmNode(source, 0);
      alarmSources.push(source);
      return true;
    } catch (e) {
      return false;
    }
  }

  function playWebAlarmChime() {
    var ctx = getAlarmContext();
    var result, generation = alarmMediaGeneration;
    if (!ctx) { return false; }
    try {
      if (typeof ctx.resume === 'function' && ctx.state !== 'running') {
        result = ctx.resume();
        catchAlarmPromise(result, function () {});
      }
      if (alarmBuffer) {
        scheduleAlarmPreview(generation);
        return startRecordedAlarm(ctx);
      }
      clearAlarmPreview();
      alarmPending = true;
      if (!alarmRinging) { setTimerSoundStatus('Loading…'); }
      loadAlarmBuffer(ctx, function (ok) {
        if (generation !== alarmMediaGeneration || ctx !== alarmContext) { return; }
        alarmPending = false;
        setTimerSoundStatus('');
        if (checkAlarmDeadline()) { return; }
        if (!ok || !startTimerAfterLoad(ctx)) {
          showTimerSoundError();
        }
      });
      return true;
    } catch (e) {
      return false;
    }
  }

  var alarmPending = false;
  function startTimerAfterLoad(ctx) {
    scheduleAlarmPreview(alarmMediaGeneration);
    return startRecordedAlarm(ctx);
  }

  function showTimerSoundError() {
    var text = 'The ngoni could not be played. Tap Test sound to try again.';
    setTimerSoundStatus(text);
    if (alarmRinging) {
      var banner = $('alarmBannerText');
      var line = document.createElement('span');
      line.className = 'alarm-banner-line';
      line.appendChild(textNode(text));
      banner.appendChild(line);
    }
  }

  function alarmMediaFailed(generation) {
    var audio;
    if (generation !== alarmMediaGeneration || !alarmMediaActive) { return; }
    alarmMediaActive = false;
    audio = $('alarmAudio');
    if (audio) {
      try { audio.pause(); } catch (e) {}
      resetAlarmMediaTime(audio);
    }
    playWebAlarmChime();
  }

  function setTimerSoundStatus(text) {
    var button = $('timerTestSound'), note = $('timerSoundStatus');
    if (!button) { return; }
    button.textContent = text === 'Loading…' ? 'Loading…' : 'Test sound';
    if (!note) {
      note = document.createElement('p');
      note.id = 'timerSoundStatus';
      note.className = 'sound-play-note';
      note.setAttribute('role', 'status');
      button.parentNode.appendChild(note);
    }
    note.textContent = text && text !== 'Loading…' ? text : '';
    note.style.display = note.textContent ? 'block' : 'none';
  }

  function playAlarmChime() {
    var audio, result, generation;
    stopAlarmSound();
    setTimerSoundStatus('');
    if (webAudioAvailable() && getAlarmContext()) {
      return playWebAlarmChime();
    }
    audio = getAlarmMedia();
    syncTimerSoundSource(audio);
    generation = alarmMediaGeneration;
    if (audio && !audio.error) {
      try {
        resetAlarmMediaTime(audio);
        try { audio.volume = 1; } catch (e) {}
        audio.muted = false;
        audio.loop = false;
        alarmMediaActive = true;
        scheduleAlarmPreview(generation);
        result = audio.play();
        alarmMediaUnlocked = true;
        catchAlarmPromise(result, function (err) {
          if (generation !== alarmMediaGeneration) { return; }
          if (err && err.name === 'NotAllowedError') { alarmMediaUnlocked = false; }
          alarmMediaFailed(generation);
        });
        return true;
      } catch (e2) {
        alarmMediaActive = false;
        try { audio.pause(); } catch (e3) {}
        resetAlarmMediaTime(audio);
      }
    }
    return playWebAlarmChime();
  }

  /* Test sound uses the same file and element, so iOS only has to unlock one source. */
  function scheduleAlarmPreview(generation) {
    clearAlarmPreview();
    if (alarmRinging) { return; }
    alarmPreviewTimer = window.setTimeout(function () {
      alarmPreviewTimer = null;
      if (generation === alarmMediaGeneration && !alarmRinging) { stopAlarmSound(); }
    }, 2200);
  }

  function checkAlarmPreview() {
    var audio = $('alarmAudio');
    if (!alarmRinging && alarmMediaActive && audio && audio.currentTime >= 2.2) {
      stopAlarmSound();
    }
  }

  var ringingAlerts = [];

  function renderRingingAlerts() {
    var box = $('alarmBannerText');
    var i, line;
    clearNode(box);
    for (i = 0; i < ringingAlerts.length; i++) {
      line = document.createElement('span');
      line.className = 'alarm-banner-line';
      line.appendChild(textNode(ringingAlerts[i].text));
      box.appendChild(line);
    }
    setText($('alarmStop'), 'Stop');
  }

  function stopRingingAlarm() {
    alarmRinging = false;
    ringingAlerts = [];
    if (alarmTimer !== null) {
      window.clearTimeout(alarmTimer);
      alarmTimer = null;
    }
    alarmDeadline = 0;
    stopAlarmSound();
    $('alarmBanner').style.display = 'none';
  }

  function removeRingingAlert(id) {
    var i;
    for (i = ringingAlerts.length - 1; i >= 0; i--) {
      if (ringingAlerts[i].id === id) { ringingAlerts.splice(i, 1); }
    }
    if (!ringingAlerts.length) {
      if (alarmRinging) { stopRingingAlarm(); }
    } else {
      renderRingingAlerts();
    }
  }

  function startRingingAlert(id, text) {
    var i;
    for (i = 0; i < ringingAlerts.length; i++) {
      if (ringingAlerts[i].id === id) { ringingAlerts.splice(i, 1); break; }
    }
    ringingAlerts.push({ id: id, text: text });
    renderRingingAlerts();
    $('alarmBanner').style.display = 'block';
    if (!alarmRinging) {
      alarmRinging = true;
      /* The file ends itself after 59.45 seconds. This only clears a stuck alarm. */
      alarmDeadline = new Date().getTime() + 65000;
      alarmTimer = window.setTimeout(function () {
        alarmTimer = null;
        if (alarmRinging) { stopRingingAlarm(); }
      }, 65000);
      playAlarmChime();
    }
  }

  /* Browsers may delay timers while the app is in the background. */
  function checkAlarmDeadline() {
    if (alarmRinging && alarmDeadline && new Date().getTime() >= alarmDeadline) {
      stopRingingAlarm();
      return true;
    }
    return false;
  }

  function bindAlarm() {
    on($('alarmAudio'), 'timeupdate', checkAlarmPreview);
    document.addEventListener('touchend', unlockAudioOnFirstTap, true);
    document.addEventListener('click', unlockAudioOnFirstTap, true);
    document.addEventListener('keydown', unlockAudioOnFirstTap, true);
    on(document, 'visibilitychange', function () {
      if (document.hidden) { audioUnlockNeeded = true; }
    });
    on(window, 'pageshow', function () { audioUnlockNeeded = true; });
    on($('alarmStop'), 'click', stopRingingAlarm);

    timerSound();
    on($('timerTestSound'), 'click', function () {
      if (alarmRinging) { stopRingingAlarm(); }
      try { unlockAlarmAudio(); } catch (e) {}
      playAlarmChime();
    });
    function unlockOnTap(e) {
      var target = e.target || e.srcElement;
      var needed = timer.running;
      if (target === $('alarmStop')) { return; }
      if (!needed) { return; }
      if ((alarmMediaUnlocked || webAudioAvailable() || !getAlarmMedia()) &&
          (alarmUnlocked || !(window.AudioContext || window.webkitAudioContext)) &&
          (!alarmContext || !alarmContext.state || alarmContext.state === 'running')) { return; }
      if (unlockAlarmAudio() && alarmRinging) {
        var audio = getAlarmMedia();
        if (!alarmMediaActive || !audio || audio.paused) {
          if (!alarmSources.length && !alarmPending) { playAlarmChime(); }
        }
      }
    }
    /* Capture before card controls stop propagation, preserving audio unlocking. */
    document.addEventListener('touchend', unlockOnTap, true);
    document.addEventListener('click', unlockOnTap, true);
    document.addEventListener('keydown', unlockOnTap, true);

    on(window, 'storage', function (e) {
      if (e.key === KEY_DAYS) {
        loadDays();
        drawCalendar();
      }
    });
    on(window, 'pageshow', function () { checkAlarmDeadline(); markStreakToday(); });
    on(window, 'pagehide', function () {
      markMemIntroRead();
      if (alarmRinging) { stopRingingAlarm(); }
      else { stopAlarmSound(); }
    });
    on(document, 'visibilitychange', function () {
      checkAlarmDeadline();
      if (!document.hidden) { markStreakToday(); }
    });
  }

  /* ----- Clock ----- */

  function loadClockPrefs() {
    var raw = lsGet(KEY_CLOCK);
    var p = raw ? parseJSON(raw) : null;
    if (p && typeof p === 'object') {
      clockPrefs.hour24 = p.hour24 !== false;
      clockPrefs.seconds = p.seconds !== false;
    }
  }
  function saveClockPrefs() { lsSet(KEY_CLOCK, JSON.stringify(clockPrefs)); }

  function drawClock() {
    var now = new Date();
    var h = now.getHours();
    var ampm = '';
    var box = $('clockTime');
    var span;
    if (!clockPrefs.hour24) {
      ampm = h >= 12 ? 'pm' : 'am';
      h = h % 12;
      if (h === 0) { h = 12; }
    }
    clearNode(box);
    box.appendChild(textNode((clockPrefs.hour24 ? pad2(h) : String(h)) + ':' + pad2(now.getMinutes())));
    if (clockPrefs.seconds) {
      span = document.createElement('span');
      span.className = 'clock-secs';
      span.appendChild(textNode(pad2(now.getSeconds())));
      box.appendChild(span);
    }
    if (ampm) {
      span = document.createElement('span');
      span.className = 'clock-ampm';
      span.appendChild(textNode(ampm));
      box.appendChild(span);
    }
    setText($('clockDate'), longDate(now));
    setText($('clockHour'), clockPrefs.hour24 ? '12-hour' : '24-hour');
    setText($('clockSeconds'), clockPrefs.seconds ? 'Hide seconds' : 'Show seconds');
    if ($('tabTime')) { setText($('tabTime'), pad2(now.getHours()) + ':' + pad2(now.getMinutes())); }
  }

  function timerSecondsLeft() {
    if (!timer.running) { return timer.remaining; }
    return Math.max(0, Math.ceil((timer.endsAt - new Date().getTime()) / 1000));
  }

  function drawTimer() {
    var left = timerSecondsLeft();
    var m = Math.floor(left / 60);
    var s = left % 60;
    var ids = ['timer10', 'timer20', 'timer30'];
    var mins = [10, 20, 30];
    var i;
    if (timer.running && left <= 0) {
      timer.running = false;
      timer.remaining = 0;
      timer.done = true;
      startRingingAlert('timer', 'Study timer finished');
    }
    setText($('timerDisplay'), pad2(m) + ':' + pad2(s));
    setText($('timerStart'), timer.running ? 'Pause' : (timer.done ? 'Start again' : (timer.remaining < timer.minutes * 60 ? 'Resume' : 'Start')));
    $('timerDone').style.display = timer.done ? 'block' : 'none';
    for (i = 0; i < ids.length; i++) {
      if (mins[i] === timer.minutes) { addClass($(ids[i]), 'current-choice'); }
      else { removeClass($(ids[i]), 'current-choice'); }
    }
  }

  function setTimerMinutes(min) {
    removeRingingAlert('timer');
    timer.minutes = min;
    timer.remaining = min * 60;
    timer.running = false;
    timer.done = false;
    drawTimer();
  }

  function toggleTimer() {
    if (timer.running) {
      timer.remaining = timerSecondsLeft();
      timer.running = false;
    } else {
      unlockAlarmAudio();
      removeRingingAlert('timer');
      if (timer.done || timer.remaining <= 0) { timer.remaining = timer.minutes * 60; }
      timer.done = false;
      timer.endsAt = new Date().getTime() + timer.remaining * 1000;
      timer.running = true;
    }
    drawTimer();
  }

  function resetTimer() {
    removeRingingAlert('timer');
    timer.remaining = timer.minutes * 60;
    timer.running = false;
    timer.done = false;
    drawTimer();
  }

  function tickClock() {
    drawClock();
    if (timer.running || timer.done) { drawTimer(); }
    watchStreakDay();
  }

  function fitTabs() {
    var tabs = $('tabs');
    var kids = tabs.childNodes;
    var firstTop = -1;
    var two = false;
    var i, k;
    for (i = 0; i < kids.length; i++) {
      k = kids[i];
      if (k.nodeType !== 1 || !k.offsetHeight) { continue; }
      if (firstTop < 0) { firstTop = k.offsetTop; }
      else if (k.offsetTop > firstTop + 20) { two = true; }
    }
    if (two) { addClass(document.body, 'tabs-two-rows'); }
    else { removeClass(document.body, 'tabs-two-rows'); }
  }

  function bindPlanner() {
    loadChests();
    loadDays();
    loadClockPrefs();

    on($('tabCalendar'), 'click', function () { showTab('calendar'); });
    on($('tabClock'), 'click', function () { showTab('clock'); });

    on($('calPrev'), 'click', function () { goMonth(-1); });
    on($('calNext'), 'click', function () { goMonth(1); });
    on($('calToday'), 'click', goToday);
    on($('dayItemAdd'), 'click', requestAddDayItem);
    on($('dayItemAdd'), 'touchend', requestAddDayItem);
    on($('dayItemText'), 'keydown', function (e) {
      e = e || window.event;
      if (e && (e.keyCode === 13 || e.which === 13)) { requestAddDayItem(e); }
    });

    on($('clockHour'), 'click', function () {
      clockPrefs.hour24 = !clockPrefs.hour24;
      saveClockPrefs();
      drawClock();
    });
    on($('clockSeconds'), 'click', function () {
      clockPrefs.seconds = !clockPrefs.seconds;
      saveClockPrefs();
      drawClock();
    });
    on($('timer10'), 'click', function () { setTimerMinutes(10); });
    on($('timer20'), 'click', function () { setTimerMinutes(20); });
    on($('timer30'), 'click', function () { setTimerMinutes(30); });
    on($('timerStart'), 'click', toggleTimer);
    on($('timerReset'), 'click', resetTimer);

    on(window, 'resize', fitTabs);
    on(window, 'orientationchange', function () { setTimeout(fitTabs, 300); });
    on(window, 'resize', function () { scheduleCardSizing(150); });
    on(window, 'orientationchange', function () { scheduleCardSizing(400); });
    on(window, 'load', function () {
      scheduleCardSizing(100);
      setTimeout(sizeAllCards, 800);
    });
    on(window, 'pageshow', function () { scheduleCardSizing(100); });
    if (document.fonts) {
      if (document.fonts.ready && document.fonts.ready.then) {
        document.fonts.ready.then(function () { scheduleCardSizing(50); });
      }
      if (document.fonts.addEventListener) {
        document.fonts.addEventListener('loadingdone', function () { scheduleCardSizing(50); });
      }
    }
    /* iOS 9 has no Font Loading API. Watch a small text sample for late font changes. */
    setInterval(function () {
      var fonts;
      if (!bigCardSize && !$('grammarGrid').firstChild && !$('etymologyGrid').firstChild && !$('rootPatternsGrid').firstChild && !$('soundGrid').firstChild) { return; }
      fonts = cardFontSignature();
      if (cardFontsSeen && fonts !== cardFontsSeen) {
        sizeAllCards();
      }
    }, 1000);

    markStreakToday();
    goToday();
    drawClock();
    drawTimer();
    bindAlarm();
    setInterval(tickClock, 1000);
    fitTabs();
  }

  /* ---------- scroll memory ---------- */

  function saveScrollSoon() {
    if (scrollTimer) { clearTimeout(scrollTimer); }
    scrollTimer = setTimeout(function () {
      if (state.tab === 'bible') { lsSet(KEY_SCROLL, scrollY()); }
      if (state.tab === 'library' && state.libOpen && state.libSection !== 'research' && state.libSection !== 'sources') { lsSet(KEY_LIB_SCROLL, scrollY()); }
    }, 200);
  }

  /* ---------- Automatic offline saving (iOS 9 AppCache) ---------- */
  var APP_VERSION = '86.9';
  var ac = window.applicationCache || null;
  var offlineDetail = 'Offline cache: checking...';
  var hadOfflineCopy = false;
  var manualDownload = false;
  var manualWaiting = false;
  var manualList = [];
  var manualIndex = 0;
  var manualFailed = 0;
  var updatePending = false;

  function renderOffline(bottom, detail) {
    offlineDetail = detail;
    setText($('offlineNote'), bottom);
    setText($('cacheLine'), detail);
    renderDiagnostic();
  }

  function offlineSaved(updated) {
    hadOfflineCopy = true;
    if (navigator.onLine === false) {
      renderOffline('Offline — using saved copy', 'Offline cache: Offline — using saved copy');
      return;
    }
    renderOffline(updated ? 'Updated for offline reading' : 'Saved for offline reading',
      'Offline cache: Saved — app, Library, and all 66 Bible books');
  }

  function cacheIsSaved() {
    if (!ac) { return false; }
    return hadOfflineCopy || ac.status === 1 || ac.status === 4;
  }

  function offlineFailure() {
    if (cacheIsSaved()) {
      renderOffline('Offline — using saved copy', 'Offline cache: Offline — using saved copy');
    } else {
      renderOffline(OFFLINE_HINT, 'Offline cache: ' + OFFLINE_HINT);
      setUpdateStatus(OFFLINE_HINT);
    }
  }

  var OFFLINE_HINT = 'Could not save offline — check Wi-Fi is on and Safari is not in Private mode.';
  var RETRY_KEY = 'miniStudy.offlineRetry';
  var retriedOffline = false;
  var offlineFailed = false;

  function setOfflineRetry(value) {
    var saved = false;
    try {
      if (value) { window.sessionStorage.setItem(RETRY_KEY, '1'); }
      else { window.sessionStorage.removeItem(RETRY_KEY); }
      saved = true;
    } catch (e) {}
    if (!saved || window.name === RETRY_KEY) {
      try {
        if (value && (!window.name || window.name === RETRY_KEY)) { window.name = RETRY_KEY; }
        else if (!value && window.name === RETRY_KEY) { window.name = ''; }
      } catch (e2) {}
    }
  }

  function takeOfflineRetry() {
    var value = false;
    try {
      value = window.sessionStorage.getItem(RETRY_KEY) === '1';
    } catch (e) {}
    try {
      if (window.name === RETRY_KEY) { value = true; }
    } catch (e2) {}
    setOfflineRetry(false);
    return value;
  }

  function swapOfflineCache() {
    if (!ac) { return; }
    try {
      if (ac.status === 4) { ac.swapCache(); }
    } catch (e) {
      setUpdateStatus('The update is saved. Close and reopen Biblia Study to use it.');
    }
  }

  function finishManualDownload() {
    manualDownload = false;
    manualWaiting = false;
    $('downloadAll').disabled = false;
  }

  function manualOffline() {
    finishManualDownload();
    setUpdateStatus('Offline — turn Wi-Fi on to download');
    if (cacheIsSaved()) {
      renderOffline('Offline — using saved copy', 'Offline cache: Offline — using saved copy');
    }
  }

  function checkOfflineFile(url, done) {
    var xhr = new XMLHttpRequest();
    var finished = false;
    function finish(ok, text) {
      if (finished) { return; }
      finished = true;
      done(ok, text);
    }
    try {
      xhr.open('GET', url, true);
      xhr.timeout = 60000;
      xhr.ontimeout = function () { finish(false, null); };
      xhr.onerror = function () { finish(false, null); };
      xhr.onabort = function () { finish(false, null); };
      xhr.onreadystatechange = function () {
        if (xhr.readyState !== 4) { return; }
        if ((xhr.status >= 200 && xhr.status < 300) || xhr.status === 0) {
          try {
            var body = xhr.responseText;
            var ok = !!body;
            if (ok && (/\.json$/.test(url) || url.indexOf('offline-books/') === 0)) {
              var isBook = url.indexOf('offline-books/') === 0;
              var data = parseJSON(isBook ? decodeBook(body) : body);
              ok = !!data;
              if (ok && isBook && !data.chapters) { ok = false; }
            }
            finish(ok, url === 'app.appcache' ? body : null);
          } catch (e) { finish(false, null); }
        } else {
          finish(false, null);
        }
      };
      xhr.send(null);
    } catch (e2) {
      finish(false, null);
    }
  }

  var manualNext = 0;
  var manualGeneration = 0;

  function verifyNextOfflineFile() {
    var generation = manualGeneration;
    var workers = 0;
    function worker() {
      var url;
      if (!manualDownload || generation !== manualGeneration) { return; }
      if (navigator.onLine === false) {
        manualGeneration += 1;
        manualOffline();
        return;
      }
      if (manualIndex >= manualList.length) {
        finishManualDownload();
        if (manualFailed) {
          renderOffline(cacheIsSaved() ? 'Offline — using saved copy' : 'Some files could not be checked',
            'Offline cache: ' + manualFailed + ' of ' + manualList.length + ' files could not be checked. Try again on Wi-Fi.');
          setUpdateStatus('Download check incomplete. Turn Wi-Fi on and try again.');
        } else if (ac && cacheIsSaved()) {
          offlineSaved(updatePending);
          setUpdateStatus('All ' + manualList.length + ' files checked. Ready for offline reading. The entire Biblia Study app works 100% offline.');
        } else if (!ac) {
          renderOffline('Offline saving is not supported in this browser',
            'Offline cache: Not supported in this browser. Use Safari on the iPad mini.');
          setUpdateStatus('All ' + manualList.length + ' files checked, but this browser cannot save them for offline reading.');
        } else {
          offlineFailure();
          setUpdateStatus(OFFLINE_HINT);
        }
        return;
      }
      if (manualNext >= manualList.length) { return; }
      url = manualList[manualNext];
      manualNext += 1;
      checkOfflineFile(url, function (ok) {
        if (!manualDownload || generation !== manualGeneration) { return; }
        if (!ok) { manualFailed += 1; }
        manualIndex += 1;
        setUpdateStatus('Checking files ' + manualIndex + ' of ' + manualList.length + '...');
        window.setTimeout(worker, 0);
      });
    }
    while (workers < 3) {
      workers += 1;
      worker();
    }
  }

  function beginOfflineVerification() {
    if (!manualDownload || !manualWaiting) { return; }
    manualWaiting = false;
    setUpdateStatus('Checking saved files...');
    checkOfflineFile('app.appcache', function (ok, text) {
      var lines, i, line, section, list;
      if (!manualDownload) { return; }
      if (navigator.onLine === false) { manualOffline(); return; }
      if (!ok || !text) {
        finishManualDownload();
        setUpdateStatus('Could not check the download. Turn Wi-Fi on and try again.');
        return;
      }
      lines = text.split(/\r?\n/);
      section = 'CACHE:';
      list = [];
      for (i = 0; i < lines.length; i++) {
        line = trimText(lines[i]);
        if (!line || line.charAt(0) === '#' || line === 'CACHE MANIFEST') { continue; }
        if (line === 'CACHE:' || line === 'NETWORK:' || line === 'FALLBACK:') {
          section = line;
          continue;
        }
        if (section === 'CACHE:') { list.push(line); }
      }
      if (!list.length) {
        finishManualDownload();
        setUpdateStatus('Could not read the offline file list. Try again on Wi-Fi.');
        return;
      }
      manualList = list;
      manualNext = 0;
      manualGeneration += 1;
      manualIndex = 0;
      manualFailed = 0;
      verifyNextOfflineFile();
    });
  }

  function downloadAllOffline() {
    if (manualDownload) { return; }
    if (navigator.onLine === false) {
      setUpdateStatus('Offline — turn Wi-Fi on to download');
      if (cacheIsSaved()) {
        renderOffline('Offline — using saved copy', 'Offline cache: Offline — using saved copy');
      }
      return;
    }
    if (!ac || typeof ac.update !== 'function') {
      manualDownload = true;
      manualWaiting = true;
      $('downloadAll').disabled = true;
      setUpdateStatus('Starting offline download...');
      beginOfflineVerification();
      return;
    }
    if (ac.status === 0) {
      setUpdateStatus('Reloading to save for offline reading...');
      renderOffline('Reloading to save for offline reading...', 'Offline cache: Reloading to save for offline reading...');
      $('downloadAll').disabled = true;
      setOfflineRetry(true);
      window.setTimeout(function () {
        try {
          window.location.reload();
        } catch (e) {
          $('downloadAll').disabled = false;
          offlineFailure();
        }
      }, 300);
      return;
    }
    if (ac.status !== 1 && ac.status !== 2 && ac.status !== 3 && ac.status !== 4) {
      offlineFailure();
      setUpdateStatus(OFFLINE_HINT);
      return;
    }
    manualDownload = true;
    manualWaiting = true;
    $('downloadAll').disabled = true;
    setUpdateStatus('Starting offline download...');
    try {
      if (ac.status === 4) {
        swapOfflineCache();
        if (ac.status !== 1) {
          finishManualDownload();
          setUpdateStatus('The update is saved. Close and reopen Biblia Study to use it.');
          return;
        }
      }
      if (ac.status === 1) { ac.update(); }
      /* If already checking or downloading, wait for that download to finish. */
    } catch (e) {
      finishManualDownload();
      offlineFailure();
      setUpdateStatus(OFFLINE_HINT);
      diagExtra = 'download error: ' + String(e && e.name ? e.name : e);
      renderDiagnostic();
    }
  }

  var diagEvent = 'none yet';
  var diagProgress = '';
  var diagExtra = '';

  function renderDiagnostic() {
    var text;
    if (!ac) {
      text = 'Offline status: Not supported in this browser';
    } else {
      var st = ac.status;
      if (st === 2) {
        text = cacheIsSaved() ? 'Offline status: Saved (78 files) — checking for updates' : 'Offline status: Not saved yet — checking';
      } else if (st === 3) {
        text = 'Offline status: Saving' + (diagProgress ? ' (' + diagProgress + ')' : '') + '...';
      } else if (st === 1 || st === 4) {
        text = 'Offline status: Saved (78 files)';
        if (diagEvent === 'error') { text += ' — last event: error'; }
      } else {
        text = 'Offline status: Not saved yet — last event: ' + diagEvent;
        if (diagEvent === 'error' && diagProgress) { text += ' at ' + diagProgress; }
      }
      text += ' (status ' + st + ')';
      if (diagExtra) { text += ' — ' + diagExtra; }
    }
    if (window.navigator && window.navigator.standalone === true) {
      text += ' — Home Screen';
    }
    setText($('offlineDiagnostic'), 'v' + APP_VERSION + ' · ' + text);
  }

  function initDiagnostic() {
    if (ac) {
      var events = ['checking', 'downloading', 'progress', 'cached', 'noupdate', 'updateready', 'error', 'obsolete'];
      var i;
      for (i = 0; i < events.length; i++) {
        (function (name) {
          on(ac, name, function (e) {
            diagEvent = name;
            if (name === 'downloading') { diagProgress = ''; diagExtra = ''; }
            if (name === 'progress' && e && e.total > 0) {
              diagProgress = e.loaded + ' of ' + e.total;
            }
            if (name === 'error' && e) {
              if (!diagProgress) { diagProgress = '0 of 75'; }
              var parts = [];
              if (e.reason) { parts.push(String(e.reason)); }
              if (typeof e.status === 'number' && e.status > 0) { parts.push('HTTP ' + e.status); }
              if (e.url) {
                var u = String(e.url);
                var marker = '/mini-study-test/';
                var at = u.indexOf(marker);
                parts.push(at !== -1 ? u.substring(at + marker.length) : u);
              }
              diagExtra = parts.join(', ');
            }
            if (name === 'cached' || name === 'noupdate' || name === 'updateready') { diagExtra = ''; }
            renderDiagnostic();
          });
        })(events[i]);
      }
      on(window, 'load', function () {
        window.setTimeout(function () {
          if (ac.status === 0 && diagEvent === 'none yet') {
            diagEvent = 'no offline event received';
            renderOffline(OFFLINE_HINT, 'Offline cache: ' + OFFLINE_HINT);
            renderDiagnostic();
          }
        }, 8000);
      });
    }
    on(window, 'pageshow', renderDiagnostic);
    on(window, 'error', function (e) {
      if (e && e.message) {
        diagExtra = 'page error: ' + String(e.message);
        renderDiagnostic();
      }
    });
    renderDiagnostic();
  }

  function initOffline() {
    retriedOffline = takeOfflineRetry();
    initDiagnostic();
    on($('downloadAll'), 'click', downloadAllOffline);
    if (!ac) {
      renderOffline('Offline saving is not supported in this browser',
        'Offline cache: Not supported in this browser. Use Safari on the iPad mini.');
    } else {
      on(ac, 'checking', function () {
        if (!cacheIsSaved()) {
          renderOffline('Checking offline copy...', 'Offline cache: checking...');
        }
      });
      on(ac, 'downloading', function () {
        renderOffline('Saving for offline reading...', 'Offline cache: Downloading...');
      });
      on(ac, 'progress', function (e) {
        if (e && e.total > 0) {
          renderOffline('Saving for offline reading (' + e.loaded + ' of ' + e.total + ')...',
            'Offline cache: Downloading ' + e.loaded + ' of ' + e.total + '...');
          if (manualDownload && manualWaiting) {
            setUpdateStatus('Downloading ' + e.loaded + ' of ' + e.total + '...');
          }
        }
      });
      on(ac, 'cached', function () {
        retriedOffline = false;
        offlineFailed = false;
        setUpdateStatus('Saved for offline reading. The entire Biblia Study app works 100% offline.');
        offlineSaved(false);
        beginOfflineVerification();
      });
      on(ac, 'noupdate', function () {
        if (retriedOffline) {
          retriedOffline = false;
          setUpdateStatus('Saved for offline reading. The entire Biblia Study app works 100% offline.');
        }
        offlineSaved(updatePending);
        beginOfflineVerification();
      });
      on(ac, 'updateready', function () {
        if (retriedOffline) {
          retriedOffline = false;
          setUpdateStatus('Updated for offline reading. The entire Biblia Study app works 100% offline.');
        }
        swapOfflineCache();
        updatePending = true;
        offlineSaved(true);
        beginOfflineVerification();
      });
      on(ac, 'error', function () {
        offlineFailed = true;
        offlineFailure();
        if (manualDownload && manualWaiting) {
          finishManualDownload();
        }
        if (!cacheIsSaved()) {
          setUpdateStatus(OFFLINE_HINT);
        } else if (navigator.onLine !== false) {
          setUpdateStatus('Could not check for a new version. The saved copy is still available.');
        }
      });
      on(ac, 'obsolete', function () {
        hadOfflineCopy = false;
        updatePending = false;
        offlineFailure();
        if (manualDownload) {
          finishManualDownload();
          setUpdateStatus('The offline copy is no longer available. Turn Wi-Fi on and try again.');
        }
      });

      if (ac.status === 1) {
        offlineSaved(false);
      } else if (ac.status === 4) {
        swapOfflineCache();
        updatePending = true;
        offlineSaved(true);
      } else if (ac.status === 3) {
        renderOffline('Saving for offline reading...', 'Offline cache: Downloading...');
      } else {
        renderOffline('Checking offline copy...', 'Offline cache: checking...');
      }
      if (retriedOffline) {
        setUpdateStatus(cacheIsSaved() ? 'Saved for offline reading. The entire Biblia Study app works 100% offline.' : 'Saving for offline reading...');
        window.setTimeout(function () {
          if (ac.status === 0) {
            offlineFailed = true;
            offlineFailure();
          }
        }, 3000);
      }
    }
    on(window, 'offline', function () {
      if (cacheIsSaved()) {
        renderOffline('Offline — using saved copy', 'Offline cache: Offline — using saved copy');
      } else if (ac) {
        offlineFailure();
      }
    });
    on(window, 'online', function () {
      if (ac && cacheIsSaved() && ac.status === 1) { offlineSaved(updatePending); }
    });
  }

  function start() {
    initOffline();
    var tab;
    if (started) { return; }
    started = true;
    restoreBible();
    applySize();
    loadVersionLocal();

    on($('tabBible'), 'click', function () { showTab('bible'); });
    on($('tabLibrary'), 'click', function () {
      state.libOpen = '';
      if (lsGet(KEY_LIB_BOOK)) { lsSet(KEY_LIB_BOOK, ''); }
      state.libSection = 'home';
      showTab('library');
    });
    on($('tabUpdate'), 'click', function () { showTab('update'); });
    on($('tabHelp'), 'click', function () { showTab('help'); });
    on($('updateHelp'), 'click', function () { showTab('help'); });
    loadHelp('help.json', null);
    bindPlanner();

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

    showChapter(state.book, state.chapter, true);
    tab = lsGet(KEY_TAB);
    if (tab === 'sounds') {
      state.libSection = 'pronunciation';
      lsSet(KEY_TAB, 'library');
      showTab('library');
    } else if (tab && tab !== 'bible') { showTab(tab); }
    else { showTab('bible', true); }
  }


  /* ---------- v84: Verse Chests and Memorise ---------- */

  var KEY_CHESTS = 'bd_mini_chests_v1';
  var MEM_LEVELS = 6;
  var chestData = null;
  var chestView = { mode: 'list', chestId: null };
  var chestEdit = null;
  var pick = { book: 0, chapter: 1, step: 'book' };
  var mem = null;
  var chestBookCache = {};

  function vcButton(label, cls, fn) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'vc-btn' + (cls ? ' ' + cls : '');
    b.appendChild(textNode(label));
    if (fn) { on(b, 'click', fn); }
    return b;
  }
  function vcEl(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) { el.className = cls; }
    if (text !== undefined && text !== null) { el.appendChild(textNode(text)); }
    return el;
  }
  function vcInput(id, placeholder) {
    var inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'field vc-input';
    inp.id = id;
    inp.setAttribute('autocomplete', 'off');
    if (placeholder) { inp.setAttribute('placeholder', placeholder); }
    return inp;
  }
  function bookIndexByCode(code) {
    return findBook(code);
  }
  function verseRefText(item) {
    var bi = bookIndexByCode(item.b);
    return (bi >= 0 ? BOOKS[bi][1] : item.b) + ' ' + item.c + ':' + item.v;
  }
  function verseKey(item) { return item.b + '.' + item.c + '.' + item.v; }

  function loadChestBook(code, done) {
    var bi = bookIndexByCode(code);
    if (bi < 0) { done('Unknown book', null); return; }
    if (chestBookCache[code]) { done(null, chestBookCache[code]); return; }
    xhrGet('offline-books/' + code + '.txt', function (err, text) {
      var data = null;
      if (!err && text) {
        data = parseJSON(decodeBook(text));
      }
      if (!data || !data.chapters) {
        data = parseJSON(lsGet(BOOK_PREFIX + code) || '');
      }
      if (data && data.chapters) {
        chestBookCache[code] = data;
        done(null, data);
        return;
      }
      done('Could not open ' + BOOKS[bi][1] + ' from the Bible saved on this iPad.', null);
    });
  }

  /* Same text the reader shows: a Psalm heading is not part of the verse. */
  function verseParts(entry) {
    var text, spans, title, shifted = null, cut, k;
    if (typeof entry === 'string') { return { text: entry, spans: null }; }
    if (!entry) { return { text: '', spans: null }; }
    text = entry.t || '';
    spans = entry.r || null;
    title = entry.h || null;
    if (title && text.substring(0, title.length) === title) {
      cut = text.length;
      text = text.substring(title.length).replace(/^\s+/, '');
      cut = cut - text.length;
      if (spans) {
        shifted = [];
        for (k = 0; k < spans.length; k++) {
          shifted.push([spans[k][0] - cut, spans[k][1] - cut]);
        }
        spans = shifted;
      }
    }
    return { text: text, spans: spans };
  }

  function loadVerse(item, done) {
    loadChestBook(item.b, function (err, data) {
      var chapter, entry;
      if (err) { done(err, null); return; }
      chapter = data.chapters[item.c - 1];
      entry = chapter ? chapter[item.v - 1] : null;
      if (entry === undefined || entry === null) { done('This verse is not in the Bible saved on this iPad.', null); return; }
      done(null, verseParts(entry));
    });
  }

  function saveChests() {
    return lsSet(KEY_CHESTS, JSON.stringify(chestData));
  }

  function loadChests() {
    var raw = lsGet(KEY_CHESTS);
    var data = raw ? parseJSON(raw) : null;
    if (data && data.chests && typeof data.chests.length === 'number') {
      chestData = data;
      if (!chestData.levels) { chestData.levels = {}; }
      var levelChanged = false;
      for (var levelKey in chestData.levels) {
        if (chestData.levels.hasOwnProperty(levelKey)) {
          var savedLevel = chestData.levels[levelKey];
          var clampedLevel = clampMemLevel(savedLevel);
          if (savedLevel !== clampedLevel) {
            chestData.levels[levelKey] = clampedLevel;
            levelChanged = true;
          }
        }
      }
      if (levelChanged) { saveChests(); }
      return;
    }
    chestData = {
      chests: [{
        id: 'memorise',
        name: 'Verses to Memorise',
        verses: [{ b: 'GEN', c: 1, v: 1 }, { b: 'REV', c: 22, v: 21 }]
      }],
      levels: {}
    };
    saveChests();
  }

  function findChest(id) {
    var i;
    for (i = 0; i < chestData.chests.length; i++) {
      if (chestData.chests[i].id === id) { return chestData.chests[i]; }
    }
    return null;
  }

  function chestRoot() { return $('chestContent'); }

  function drawChests() {
    if (!chestData) { loadChests(); }
    if (chestView.mode === 'choose' && readerChoice) { drawReaderChoice(); }
    else if (chestView.mode === 'chest' && findChest(chestView.chestId)) { drawChest(); }
    else if (chestView.mode === 'pick' && findChest(chestView.chestId)) { drawPicker(); }
    else if (chestView.mode === 'memorise' && mem && findChest(mem.chestId)) { drawMemorise(); }
    else { chestView.mode = 'list'; drawChestList(); }
  }

  function chestMessage(text, problem) {
    var el = $('chestStatus');
    if (!el) { return; }
    setText(el, text || '');
    el.style.display = text ? 'block' : 'none';
    if (problem) { addClass(el, 'save-problem'); } else { removeClass(el, 'save-problem'); }
  }

  function nameForm(label, value, saveLabel, onSave, onCancel) {
    var box = vcEl('div', 'vc-form');
    var inp = vcInput('vcNameInput', label);
    var row = vcEl('div', 'vc-row');
    box.appendChild(vcEl('label', 'field-label', label)).setAttribute('for', 'vcNameInput');
    inp.value = value || '';
    box.appendChild(inp);
    row.appendChild(vcButton(saveLabel, 'vc-primary', function () { onSave(trimText(inp.value)); }));
    row.appendChild(vcButton('Cancel', '', onCancel));
    box.appendChild(row);
    setTimeout(function () { try { inp.focus(); } catch (e) {} }, 50);
    return box;
  }

  function confirmRow(question, onYes) {
    var row = vcEl('div', 'vc-row vc-confirm');
    row.appendChild(vcEl('span', 'vc-question', question));
    row.appendChild(vcButton('Yes, delete', 'vc-danger', onYes));
    row.appendChild(vcButton('Cancel', '', function () { chestEdit = null; drawChests(); }));
    return row;
  }

  function moveItem(list, index, dir) {
    var j = index + dir, t;
    if (j < 0 || j >= list.length) { return false; }
    t = list[index];
    list[index] = list[j];
    list[j] = t;
    return true;
  }

  function drawChestList() {
    var root = chestRoot();
    var i;
    clearNode(root);
    root.appendChild(vcButton('\u2039 Back to Library', 'vc-back', function () {
      backToLibraryHome();
    }));
    root.appendChild(vcEl('h1', 'chapter-title', 'Verse Chests'));
    root.appendChild(vcEl('p', 'vc-intro', 'Keep verses together in chests, then tap Memorise to learn them.'));
    root.appendChild(vcEl('p', 'status vc-status', '')).id = 'chestStatus';

    if (chestEdit && chestEdit.kind === 'new') {
      root.appendChild(nameForm('Name for the new chest', '', 'Save chest', function (name) {
        if (!name) { chestMessage('Please type a name for the chest.', true); return; }
        chestData.chests.push({ id: newId(), name: name, verses: [] });
        saveChests();
        chestEdit = null;
        drawChestList();
      }, function () { chestEdit = null; drawChestList(); }));
    } else {
      root.appendChild(vcButton('+ New chest', 'vc-primary', function () {
        chestEdit = { kind: 'new' };
        drawChestList();
      }));
    }

    for (i = 0; i < chestData.chests.length; i++) {
      (function (chest, index) {
        var card = vcEl('div', 'vc-chest');
        var open = vcButton('', 'vc-chest-open', function () {
          chestView.mode = 'chest';
          chestView.chestId = chest.id;
          chestEdit = null;
          drawChest();
          setScroll(0);
        });
        var tools = vcEl('div', 'vc-row');
        open.appendChild(vcEl('span', 'vc-chest-name', chest.name));
        open.appendChild(vcEl('span', 'vc-chest-count', countLabel(chest.verses.length, 'verse', 'verses')));
        card.appendChild(open);
        if (chestEdit && chestEdit.id === chest.id && chestEdit.kind === 'rename') {
          card.appendChild(nameForm('New name for this chest', chest.name, 'Save name', function (name) {
            if (!name) { chestMessage('Please type a name for the chest.', true); return; }
            chest.name = name;
            saveChests();
            chestEdit = null;
            drawChestList();
          }, function () { chestEdit = null; drawChestList(); }));
        } else if (chestEdit && chestEdit.id === chest.id && chestEdit.kind === 'delete') {
          card.appendChild(confirmRow('Delete the chest "' + chest.name + '"? The Bible verses themselves stay in the Bible.', function () {
            chestData.chests.splice(index, 1);
            saveChests();
            chestEdit = null;
            drawChestList();
          }));
        } else {
          tools.appendChild(vcButton('Rename', '', function () { chestEdit = { kind: 'rename', id: chest.id }; drawChestList(); }));
          var up = vcButton('Move up', '', function () { if (moveItem(chestData.chests, index, -1)) { saveChests(); drawChestList(); } });
          var down = vcButton('Move down', '', function () { if (moveItem(chestData.chests, index, 1)) { saveChests(); drawChestList(); } });
          up.disabled = index === 0;
          down.disabled = index === chestData.chests.length - 1;
          tools.appendChild(up);
          tools.appendChild(down);
          tools.appendChild(vcButton('Delete', 'vc-danger', function () { chestEdit = { kind: 'delete', id: chest.id }; drawChestList(); }));
          card.appendChild(tools);
        }
        root.appendChild(card);
      })(chestData.chests[i], i);
    }
    if (!chestData.chests.length) {
      root.appendChild(vcEl('p', 'vc-intro', 'No chests yet. Tap + New chest to make one.'));
    }
  }

  function drawChest() {
    var root = chestRoot();
    var chest = findChest(chestView.chestId);
    var i;
    clearNode(root);
    root.appendChild(vcButton('\u2039 All chests', 'vc-back', function () {
      chestView.mode = 'list';
      chestEdit = null;
      drawChestList();
      setScroll(0);
    }));
    root.appendChild(vcEl('h1', 'chapter-title', chest.name));
    root.appendChild(vcEl('p', 'status vc-status', '')).id = 'chestStatus';
    root.appendChild(vcButton('+ Add a verse', 'vc-primary', function () {
      pick = { book: state.book, chapter: state.chapter, step: 'book' };
      chestView.mode = 'pick';
      drawPicker();
      setScroll(0);
    }));
    if (!chest.verses.length) {
      root.appendChild(vcEl('p', 'vc-intro', 'This chest is empty. Tap + Add a verse.'));
    }
    for (i = 0; i < chest.verses.length; i++) {
      (function (item, index) {
        var card = vcEl('div', 'vc-verse');
        var body = vcEl('p', 'vc-verse-text', 'Loading\u2026');
        var tools = vcEl('div', 'vc-row');
        var savedChestLevel = chestData.levels[verseKey(item)];
        var level = savedChestLevel === undefined ? 1 : clampMemLevel(savedChestLevel);
        card.appendChild(vcEl('p', 'vc-verse-ref', verseRefText(item)));
        card.appendChild(body);
        card.appendChild(vcEl('p', 'vc-verse-level', 'Memorise level ' + level + ' of ' + MEM_LEVELS));
        tools.appendChild(vcButton('Memorise', 'vc-primary', function () { startMemorise(chest.id, index); }));
        var up = vcButton('Move up', '', function () { if (moveItem(chest.verses, index, -1)) { saveChests(); drawChest(); } });
        var down = vcButton('Move down', '', function () { if (moveItem(chest.verses, index, 1)) { saveChests(); drawChest(); } });
        up.disabled = index === 0;
        down.disabled = index === chest.verses.length - 1;
        tools.appendChild(up);
        tools.appendChild(down);
        tools.appendChild(vcButton('Remove', 'vc-danger', function () {
          chest.verses.splice(index, 1);
          saveChests();
          drawChest();
        }));
        card.appendChild(tools);
        root.appendChild(card);
        loadVerse(item, function (err, parts) {
          if (err) { setText(body, err); return; }
          clearNode(body);
          addVerseText(body, parts.text, parts.spans);
        });
      })(chest.verses[i], i);
    }
  }

  function drawPicker() {
    var root = chestRoot();
    var chest = findChest(chestView.chestId);
    clearNode(root);
    root.appendChild(vcButton('\u2039 Back to ' + chest.name, 'vc-back', function () {
      chestView.mode = 'chest';
      drawChest();
    }));
    root.appendChild(vcEl('h1', 'chapter-title', 'Add a verse'));
    root.appendChild(vcEl('p', 'status vc-status', '')).id = 'chestStatus';
    if (pick.step === 'book') { drawPickBooks(root); }
    else if (pick.step === 'chapter') { drawPickChapters(root); }
    else { drawPickVerses(root, chest); }
  }

  function pickGrid(root, count, labelFn, currentFn, fn) {
    var grid = vcEl('div', 'vc-grid');
    var i;
    for (i = 1; i <= count; i++) {
      (function (n) {
        var b = vcButton(labelFn(n), 'vc-choice', function () { fn(n); });
        if (currentFn && currentFn(n)) { addClass(b, 'vc-current'); }
        grid.appendChild(b);
      })(i);
    }
    root.appendChild(grid);
  }

  function drawPickBooks(root) {
    var grid, i;
    root.appendChild(vcEl('p', 'vc-intro', 'Choose a book.'));
    function group(title, start, end) {
      root.appendChild(vcEl('h2', 'group-title', title));
      grid = vcEl('div', 'vc-grid');
      for (i = start; i < end; i++) {
        (function (bi) {
          grid.appendChild(vcButton(BOOKS[bi][1], 'vc-choice', function () {
            pick.book = bi;
            pick.step = 'chapter';
            drawPicker();
            setScroll(0);
          }));
        })(i);
      }
      root.appendChild(grid);
    }
    group('Old Testament', 0, 39);
    group('New Testament', 39, BOOKS.length);
  }

  function drawPickChapters(root) {
    root.appendChild(vcButton('\u2039 Choose another book', 'vc-back', function () { pick.step = 'book'; drawPicker(); }));
    root.appendChild(vcEl('p', 'vc-intro', BOOKS[pick.book][1] + ': choose a chapter.'));
    pickGrid(root, BOOKS[pick.book][2], function (n) { return String(n); }, null, function (n) {
      pick.chapter = n;
      pick.step = 'verse';
      drawPicker();
      setScroll(0);
    });
  }

  var pickerReaderVerse = null;

  function rememberPickerVerse() {
    var chosen = typeof readerMenuVerse !== 'undefined' ? readerMenuVerse : null;
    var verses, i, rect;
    var top = $('tabs') ? $('tabs').getBoundingClientRect().bottom : 0;
    if (!chosen) { chosen = document.querySelector('#verses .reader-verse-marked'); }
    if (!chosen && $('verses')) {
      verses = $('verses').querySelectorAll('p.verse');
      for (i = 0; i < verses.length; i++) {
        rect = verses[i].getBoundingClientRect();
        if (rect.bottom > top + 8) { chosen = verses[i]; break; }
      }
    }
    if (chosen) {
      pickerReaderVerse = {
        b: chosen.getAttribute('data-book'),
        c: parseInt(chosen.getAttribute('data-chapter'), 10),
        v: parseInt(chosen.getAttribute('data-verse'), 10)
      };
    }
  }

  /* Each column is a units digit: 1 and 11 share a column; 10, 20 and 30 start the next rows. */
  function pickVerseGrid(holder, count, chest) {
    var grid = vcEl('div', 'vc-verse-grid');
    var row = null, cell, i, book = BOOKS[pick.book][0], chapter = pick.chapter;
    var hasCurrent = false, hasSaved = false, legend;
    for (i = 0; i <= count || (row && i % 10 !== 0); i++) {
      if (i % 10 === 0) {
        if (i > count) { break; }
        row = vcEl('div', 'vc-verse-grid-row');
        grid.appendChild(row);
      }
      cell = vcEl('span', 'vc-verse-cell');
      row.appendChild(cell);
      if (i === 0 || i > count) {
        cell.setAttribute('aria-hidden', 'true');
        continue;
      }
      (function (n, parent) {
        var item = { b: book, c: chapter, v: n };
        var saved = chestHasVerse(chest, item);
        var current = !!(pickerReaderVerse && pickerReaderVerse.b === book &&
          pickerReaderVerse.c === chapter && pickerReaderVerse.v === n);
        var b = vcButton(String(n), 'vc-verse-choice', function () {
          addVerseToChest(chest, item);
        });
        var label = 'Verse ' + n;
        if (saved) {
          addClass(b, 'vc-verse-saved');
          label += ', already in this chest';
          hasSaved = true;
        }
        if (current) {
          addClass(b, 'vc-verse-current');
          b.setAttribute('aria-current', 'true');
          label += ', current verse';
          hasCurrent = true;
        }
        b.setAttribute('aria-label', label);
        parent.appendChild(b);
      })(i, cell);
    }
    if (hasCurrent || hasSaved) {
      legend = vcEl('p', 'vc-intro vc-verse-legend');
      if (hasCurrent) {
        legend.appendChild(vcEl('span', 'vc-verse-key vc-verse-key-current', 'Yellow box'));
        legend.appendChild(textNode(' Current verse'));
      }
      if (hasCurrent && hasSaved) { legend.appendChild(textNode('    ')); }
      if (hasSaved) {
        legend.appendChild(vcEl('span', 'vc-verse-key vc-verse-key-saved', 'Blue box'));
        legend.appendChild(textNode(' In this chest'));
      }
      holder.appendChild(legend);
    }
    holder.appendChild(grid);
  }

  function drawPickVerses(root, chest) {
    var holder = vcEl('div', '');
    root.appendChild(vcButton('\u2039 Choose another chapter', 'vc-back', function () { pick.step = 'chapter'; drawPicker(); }));
    root.appendChild(vcEl('p', 'vc-intro', BOOKS[pick.book][1] + ' ' + pick.chapter + ': tap a verse to add it.'));
    root.appendChild(holder);
    loadChestBook(BOOKS[pick.book][0], function (err, data) {
      var chapter, list = vcEl('div', 'vc-pick-list'), i;
      if (chestView.mode !== 'pick') { return; }
      if (err) { holder.appendChild(vcEl('p', 'vc-intro', err)); return; }
      chapter = data.chapters[pick.chapter - 1] || [];
      pickVerseGrid(holder, chapter.length, chest);
      for (i = 0; i < chapter.length; i++) {
        (function (n) {
          var parts = verseParts(chapter[n - 1]);
          var row = vcButton('', 'vc-pick-verse', function () {
            addVerseToChest(chest, { b: BOOKS[pick.book][0], c: pick.chapter, v: n });
          });
          var body = vcEl('span', 'vc-verse-text');
          row.appendChild(vcEl('span', 'vc-verse-ref', String(n)));
          addVerseText(body, parts.text, parts.spans);
          row.appendChild(body);
          list.appendChild(row);
        })(i + 1);
      }
      holder.appendChild(list);
    });
  }

  function chestHasVerse(chest, item) {
    var i;
    for (i = 0; i < chest.verses.length; i++) {
      if (verseKey(chest.verses[i]) === verseKey(item)) { return true; }
    }
    return false;
  }

  function addVerseToChest(chest, item) {
    if (chestHasVerse(chest, item)) {
      chestMessage(verseRefText(item) + ' is already in this chest.', false);
      return;
    }
    chest.verses.push(item);
    if (!saveChests()) {
      chest.verses.pop();
      chestMessage('Could not save. Storage on this iPad is full.', true);
      return;
    }
    chestView.mode = 'chest';
    drawChest();
    chestMessage('Added ' + verseRefText(item) + '.', false);
    setScroll(0);
  }

  /* ----- Memorise (word bank only) ----- */

  function splitWords(parts) {
    var re = /\S+/g, m, words = [], spans = parts.spans || [], k, red;
    while ((m = re.exec(parts.text))) {
      red = false;
      for (k = 0; k < spans.length; k++) {
        if (m.index < spans[k][1] && m.index + m[0].length > spans[k][0]) { red = true; }
      }
      words.push({ text: m[0], red: red });
    }
    return words;
  }

  var MEM_PERCENT = [2.5, 5, 10, 20, 50, 75];
  var MEM_SMALL_WORDS = {};
  (function () {
    var list = ('a an the and or nor but if of to in on at by for from unto into upon with as is are am art was were be been being ' +
      'it its he she they we ye you i me my mine thy thine thee him his her hers them their us our this that these those which who whom ' +
      'there then also so than shall will wilt shalt hath had has have hast do did doth does lo o yea which when while').split(/ +/);
    var i;
    for (i = 0; i < list.length; i++) { MEM_SMALL_WORDS[list[i]] = true; }
  })();

  function clampMemLevel(level) {
    var value = Number(level);
    if (!isFinite(value) || value < 1) { return 1; }
    value = Math.floor(value);
    if (value > MEM_LEVELS) { return MEM_LEVELS; }
    return value;
  }

  function memHiddenCount(n, level) {
    var l, count = 0, wanted;
    if (n <= 1) { return 0; }
    level = clampMemLevel(level);
    for (l = 1; l <= level; l++) {
      /* Percentages in tenths avoid floating-point errors at whole numbers. */
      wanted = Math.ceil(n * Math.round(MEM_PERCENT[l - 1] * 10) / 1000);
      if (wanted < 1) { wanted = 1; }
      if (l > 1 && wanted <= count) { wanted = count + 1; }
      if (wanted > n - 1) { wanted = n - 1; }
      count = wanted;
    }
    return count;
  }

  function memSmallWord(word) {
    var clean = String(word.text).toLowerCase().replace(/[^a-z]/g, '');
    return clean.length <= 3 || MEM_SMALL_WORDS[clean] === true;
  }

  function hiddenForLevel(words, level) {
    var n = words.length;
    var count = memHiddenCount(n, level);
    var chooseVisible = count * 2 > n;
    var parts = chooseVisible ? n - count : count;
    var picked = [], out = [];
    var k, i, start, end, centre, best, bestScore, score, left, right;
    if (n <= 1 || count < 1) { return out; }
    level = clampMemLevel(level);
    /* Divide the verse into equal stretches. At high levels, spread out the
       words that remain visible instead. */
    for (k = 0; k < parts; k++) {
      start = Math.floor(k * n / parts);
      end = Math.floor((k + 1) * n / parts);
      centre = (start + end - 1) / 2;
      best = start;
      bestScore = Infinity;
      for (i = start; i < end; i++) {
        score = Math.abs(i - centre) / Math.max(1, end - start);
        if (!chooseVisible && memSmallWord(words[i])) {
          if (level <= 3) { score += 2; }
          else { score += 0.75; }
        } else if (chooseVisible && !memSmallWord(words[i])) {
          score += 0.1;
        }
        if (k > 0 && i === picked[k - 1] + 1 && parts * 2 <= n) {
          score += 3;
        }
        if (score < bestScore) {
          bestScore = score;
          best = i;
        }
      }
      picked.push(best);
    }
    if (!chooseVisible) {
      /* If a low-level stretch contained only tiny words, move that blank to
         a nearby content word when this keeps the blanks apart. */
      if (level <= 4) {
        for (k = 0; k < picked.length; k++) {
          if (!memSmallWord(words[picked[k]])) { continue; }
          left = k > 0 ? picked[k - 1] + 2 : 0;
          right = k < picked.length - 1 ? picked[k + 1] - 2 : n - 1;
          best = -1;
          for (i = Math.max(left, picked[k] - 2); i <= Math.min(right, picked[k] + 2); i++) {
            if (!memSmallWord(words[i]) && (best < 0 || Math.abs(i - picked[k]) < Math.abs(best - picked[k]))) {
              best = i;
            }
          }
          if (best >= 0) { picked[k] = best; }
        }
      }
      return picked;
    }
    k = 0;
    for (i = 0; i < n; i++) {
      if (k < picked.length && picked[k] === i) { k++; }
      else { out.push(i); }
    }
    return out;
  }

  function shuffledBank(words, hidden, seedText) {
    var bank = [], i, j, t, seed = 7;
    for (i = 0; i < seedText.length; i++) { seed = (seed * 31 + seedText.charCodeAt(i)) % 233280; }
    for (i = 0; i < hidden.length; i++) { bank.push({ text: words[hidden[i]].text, used: false }); }
    for (i = bank.length - 1; i > 0; i--) {
      seed = (seed * 9301 + 49297) % 233280;
      j = seed % (i + 1);
      t = bank[i]; bank[i] = bank[j]; bank[j] = t;
    }
    if (bank.length > 1) {
      var same = true;
      for (i = 0; i < bank.length; i++) { if (bank[i].text !== words[hidden[i]].text) { same = false; } }
      if (same && bank[0].text !== bank[bank.length - 1].text) { t = bank[0]; bank[0] = bank[bank.length - 1]; bank[bank.length - 1] = t; }
    }
    return bank;
  }

  function startMemorise(chestId, index) {
    var chest = findChest(chestId);
    var item = chest.verses[index];
    mem = { chestId: chestId, index: index, item: item, words: null, level: chestData.levels[verseKey(item)] === undefined ? 1 : clampMemLevel(chestData.levels[verseKey(item)]), filled: 0, hidden: [], bank: [], error: null };
    chestView.mode = 'memorise';
    loadVerse(item, function (err, parts) {
      if (!mem || mem.item !== item) { return; }
      if (err) { mem.error = err; }
      else { mem.words = splitWords(parts); }
      setupMemLevel();
      if (chestView.mode === 'memorise') { drawMemorise(); }
    });
    drawMemorise();
    setScroll(0);
  }

  function setupMemLevel() {
    if (!mem || !mem.words) { return; }
    mem.level = clampMemLevel(mem.level);
    var bi = bookIndexByCode(mem.item.b);
    var combined, hidden, i;
    mem.hidden = hiddenForLevel(mem.words, mem.level);
    mem.reference = [
      { text: bi >= 0 ? BOOKS[bi][1] : String(mem.item.b), hidden: true },
      { text: String(mem.item.c), hidden: true },
      { text: String(mem.item.v), hidden: true }
    ];
    mem.referenceHidden = [];
    combined = mem.words.slice();
    hidden = mem.hidden.slice();
    for (i = 0; i < mem.reference.length; i++) {
      if (mem.reference[i].hidden) {
        mem.referenceHidden.push(i);
        hidden.push(combined.length);
        combined.push({ text: mem.reference[i].text });
      }
    }
    mem.total = hidden.length;
    mem.bank = shuffledBank(combined, hidden, verseKey(mem.item) + ':' + mem.level);
    mem.filled = 0;
  }

  function setMemLevel(level) {
    if (!mem) { return; }
    mem.level = level;
    setupMemLevel();
    if (mem.words) {
      chestData.levels[verseKey(mem.item)] = mem.level;
      saveChests();
    }
    drawMemorise();
  }


  /* ---------- v86.4: Memorise introduction drop-down ---------- */
  var KEY_MEM_INTRO_READ = PREFIX + 'memoriseIntroRead';
  var memIntroText = null;
  var memIntroLoading = false;
  var memIntroOpen = null;
  var memIntroShown = false;

  function memIntroIsRead() {
    return lsGet(KEY_MEM_INTRO_READ) === '1';
  }

  function markMemIntroRead() {
    if (!memIntroShown) { return; }
    lsSet(KEY_MEM_INTRO_READ, '1');
  }

  function loadMemIntro(done) {
    if (memIntroText !== null) { done(); return; }
    if (memIntroLoading) { return; }
    memIntroLoading = true;
    xhrGet('memorise-intro.md', function (err, text) {
      memIntroLoading = false;
      if (!err && text) { memIntroText = text; }
      if (done) { done(); }
      if (chestView.mode === 'memorise' && memIntroText !== null) {
        var host = $('memIntro');
        if (host && !host.firstChild) { fillMemIntro(host); }
      }
    });
  }

  function appendIntroText(parent, text) {
    var reds = [
      'It is written, Man shall not live by bread alone, but by every word that proceedeth out of the mouth of God.',
      'But the Comforter, which is the Holy Ghost, whom the Father will send in my name, he shall teach you all things, and bring all things to your remembrance, whatsoever I have said unto you.'
    ];
    var i, at, best = -1, which = -1, span;
    while (text.length) {
      best = -1;
      which = -1;
      for (i = 0; i < reds.length; i++) {
        at = text.indexOf(reds[i]);
        if (at !== -1 && (best === -1 || at < best)) { best = at; which = i; }
      }
      if (best === -1) {
        parent.appendChild(textNode(text));
        return;
      }
      if (best > 0) { parent.appendChild(textNode(text.substring(0, best))); }
      span = document.createElement('span');
      span.className = 'jesus-words';
      span.appendChild(textNode(reds[which]));
      parent.appendChild(span);
      text = text.substring(best + reds[which].length);
    }
  }

  function fillMemIntro(host) {
    var lines, i, line, el, body, toggle, title = 'Why Learn Verses by Heart?';
    clearNode(host);
    if (memIntroText === null) {
      loadMemIntro(function () {});
      return;
    }
    if (memIntroOpen === null) { memIntroOpen = !memIntroIsRead(); }
    lines = memIntroText.replace(/\r/g, '').split('\n');
    toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'mem-intro-toggle';
    toggle.id = 'memIntroToggle';
    toggle.setAttribute('aria-controls', 'memIntroBody');
    toggle.setAttribute('aria-expanded', memIntroOpen ? 'true' : 'false');
    toggle.appendChild(textNode(title + (memIntroOpen ? ' \u25b4' : ' \u25be')));
    on(toggle, 'click', function () {
      memIntroOpen = !memIntroOpen;
      if (!memIntroOpen) { lsSet(KEY_MEM_INTRO_READ, '1'); }
      fillMemIntro(host);
    });
    host.appendChild(toggle);
    body = document.createElement('div');
    body.id = 'memIntroBody';
    body.className = 'mem-intro-body';
    if (!memIntroOpen) { body.style.display = 'none'; }
    for (i = 0; i < lines.length; i++) {
      line = lines[i];
      if (!line.replace(/^\s+|\s+$/g, '')) { continue; }
      if (line.indexOf('# ') === 0) {
        continue;
      }
      if (line.indexOf('## ') === 0) {
        el = document.createElement('h2');
        el.className = 'mem-intro-heading';
        appendIntroText(el, line.substring(3));
        body.appendChild(el);
        continue;
      }
      if (line.indexOf('> ') === 0) { line = line.substring(2); }
      el = document.createElement('p');
      el.className = 'mem-intro-line';
      appendIntroText(el, line);
      body.appendChild(el);
    }
    host.appendChild(body);
    memIntroShown = true;
  }

  function addMemIntro(root) {
    var host = document.createElement('div');
    host.id = 'memIntro';
    host.className = 'mem-intro';
    root.appendChild(host);
    fillMemIntro(host);
  }

  function drawMemorise() {
    var root = chestRoot();
    var chest = findChest(mem.chestId);
    var row, i, verse, hiddenMap = {}, filledMap = {}, bank, progress;
    clearNode(root);
    root.appendChild(vcButton('\u2039 Back to ' + chest.name, 'vc-back', function () {
      markMemIntroRead();
      chestView.mode = 'chest';
      chestView.chestId = chest.id;
      mem = null;
      drawChest();
      setScroll(0);
    }));
    root.appendChild(vcEl('h1', 'chapter-title', 'Memorise'));
    addMemIntro(root);
    /* Keep the reference under the verse so the heading does not reveal hidden pieces. */
    root.appendChild(vcEl('p', 'vc-mem-position', 'Verse ' + (mem.index + 1) + ' of ' + chest.verses.length + ' in this chest'));
    if (mem.error) {
      root.appendChild(vcEl('p', 'vc-intro', mem.error));
      return;
    }
    if (!mem.words) {
      root.appendChild(vcEl('p', 'vc-intro', 'Loading\u2026'));
      return;
    }

    row = vcEl('div', 'vc-row vc-levels');
    var down = vcButton('Level \u2212', '', function () { setMemLevel(mem.level - 1); });
    var up = vcButton('Level +', '', function () { setMemLevel(mem.level + 1); });
    down.disabled = mem.level <= 1;
    up.disabled = mem.level >= MEM_LEVELS;
    row.appendChild(down);
    row.appendChild(vcEl('span', 'vc-level-label', 'Level ' + mem.level + ' of ' + MEM_LEVELS));
    row.appendChild(up);
    root.appendChild(row);

    for (i = 0; i < mem.hidden.length; i++) {
      hiddenMap[mem.hidden[i]] = true;
      if (i < mem.filled) { filledMap[mem.hidden[i]] = true; }
    }
    verse = vcEl('p', 'vc-mem-verse');
    verse.id = 'memVerse';
    for (i = 0; i < mem.words.length; i++) {
      var w = mem.words[i], span;
      if (hiddenMap[i] && !filledMap[i]) {
        span = vcEl('span', 'vc-blank', '\u00a0');
        span.setAttribute('aria-label', 'missing word');
      } else if (hiddenMap[i]) {
        span = vcEl('span', 'vc-filled', w.text);
      } else {
        span = vcEl('span', 'vc-word', w.text);
      }
      if (w.red) { addClass(span, 'red'); }
      verse.appendChild(span);
      verse.appendChild(textNode(' '));
    }
    var reference = vcEl('span', 'vc-mem-reference');
    var refSpan, refPiece, refOrder = 0;
    reference.id = 'memReference';
    reference.setAttribute('aria-label', 'Verse reference');
    for (i = 0; i < mem.reference.length; i++) {
      refPiece = mem.reference[i];
      if (i === 1) { reference.appendChild(textNode(' ')); }
      if (i === 2) { reference.appendChild(textNode(':')); }
      if (refPiece.hidden) {
        if (mem.filled > mem.hidden.length + refOrder) {
          refSpan = vcEl('span', 'vc-filled', refPiece.text);
        } else {
          refSpan = vcEl('span', 'vc-blank', '\u00a0');
          refSpan.setAttribute('aria-label', ['missing book name', 'missing chapter number', 'missing verse number'][i]);
        }
        refOrder++;
      } else {
        refSpan = vcEl('span', 'vc-word', refPiece.text);
      }
      reference.appendChild(refSpan);
    }
    verse.appendChild(reference);
    root.appendChild(verse);

    progress = vcEl('p', 'vc-progress');
    progress.id = 'memProgress';
    root.appendChild(progress);

    if (mem.total) {
      bank = vcEl('div', 'vc-bank');
      bank.id = 'memBank';
      for (i = 0; i < mem.bank.length; i++) {
        (function (chip) {
          var b = vcButton(chip.text, 'vc-chip', function () { tapChip(chip, b); });
          if (chip.used) { b.style.display = 'none'; }
          bank.appendChild(b);
        })(mem.bank[i]);
      }
      root.appendChild(bank);
      root.appendChild(vcButton('Restart level', '', function () { setupMemLevel(); drawMemorise(); }));
    }
    updateMemProgress();

    row = vcEl('div', 'vc-row vc-nav');
    var prev = vcButton('\u2039 Previous verse', '', function () { startMemorise(chest.id, mem.index - 1); });
    var next = vcButton('Next verse \u203a', '', function () { startMemorise(chest.id, mem.index + 1); });
    prev.disabled = mem.index <= 0;
    next.disabled = mem.index >= chest.verses.length - 1;
    row.appendChild(prev);
    row.appendChild(next);
    root.appendChild(row);
  }

  function updateMemProgress() {
    var el = $('memProgress');
    if (!el || !mem) { return; }
    if (!mem.total) {
      setText(el, 'This verse is too short to hide any words.');
    } else if (mem.filled >= mem.total) {
      setText(el, mem.total === 1 ? 'Well done! The missing word is filled in.' : 'Well done! All ' + mem.total + ' missing pieces are filled in.');
    } else {
      setText(el, mem.filled + ' of ' + mem.total + (mem.total === 1 ? ' missing piece' : ' missing pieces') + ' filled in');
    }
  }

  /* Fill every missing verse word in order, then the reference from left to right:
     book name, chapter number, verse number. */
  function tapChip(chip, button) {
    var want, refIndex;
    if (!mem || chip.used || mem.filled >= mem.total) { return; }
    if (mem.filled < mem.hidden.length) {
      want = mem.words[mem.hidden[mem.filled]].text;
    } else {
      refIndex = mem.referenceHidden[mem.filled - mem.hidden.length];
      want = mem.reference[refIndex].text;
    }
    if (chip.text === want) {
      chip.used = true;
      mem.filled += 1;
      drawMemorise();
      return;
    }
    removeClass(button, 'vc-shake');
    void button.offsetWidth;
    addClass(button, 'vc-shake');
  }

  /* ---------- v86.1: tap a verse number to add that verse to a chest ---------- */
  var readerMenu = null;
  var readerMenuVerse = null;
  var readerChoice = null;
  var readerReturn = null;

  function readerAncestor(el, cls, until) {
    while (el && el !== until) {
      if (el.nodeType === 1 && hasClass(el, cls)) { return el; }
      el = el.parentNode;
    }
    return null;
  }

  function clearReaderHighlight() {
    var marked = document.querySelectorAll('#verses .reader-verse-marked');
    var i;
    for (i = 0; i < marked.length; i++) {
      removeClass(marked[i], 'reader-verse-marked');
      marked[i].style.outline = '';
    }
  }

  function markReaderVerse(el) {
    clearReaderHighlight();
    if (el) {
      addClass(el, 'reader-verse-marked');
      el.style.outline = '2px solid #FACC15';
    }
  }

  function closeReaderMenu() {
    if (readerMenu && readerMenu.parentNode) { readerMenu.parentNode.removeChild(readerMenu); }
    if (readerMenuVerse) {
      var oldNumber = readerMenuVerse.querySelector('.verse-number');
      if (oldNumber) { oldNumber.setAttribute('aria-expanded', 'false'); }
    }
    readerMenu = null;
    readerMenuVerse = null;
    clearReaderHighlight();
  }

  function openReaderMenu(verse) {
    var item = { b: verse.getAttribute('data-book'), c: parseInt(verse.getAttribute('data-chapter'), 10), v: parseInt(verse.getAttribute('data-verse'), 10) };
    var number = verse.querySelector('.verse-number');
    var button, rect, bottom, tabs;
    closeReaderMenu();
    readerMenuVerse = verse;
    readerMenu = vcEl('span', 'verse-number-action');
    readerMenu.id = 'verseNumberAction';
    button = vcButton('Add to verse chest', 'verse-number-add vc-primary', function () {
      readerChoice = { item: item, scroll: scrollY(), message: '', problem: false, done: false, newChest: false };
      chestView.mode = 'choose';
      chestView.chestId = null;
      chestEdit = null;
      state.libSection = 'chests';
      showTab('library');
      setScroll(0);
    });
    readerMenu.appendChild(button);
    verse.insertBefore(readerMenu, number.nextSibling);
    number.setAttribute('aria-expanded', 'true');
    markReaderVerse(verse);
    rect = readerMenu.getBoundingClientRect();
    bottom = (window.innerHeight || document.documentElement.clientHeight) - 50;
    tabs = $('tabs');
    if (rect.bottom > bottom) {
      setScroll(scrollY() + Math.min(rect.bottom - bottom, Math.max(0, rect.top - ((tabs ? tabs.getBoundingClientRect().bottom : 0) + 8))));
    }
  }

  function findReaderVerse(item) {
    var verses = $('verses').querySelectorAll('p.verse');
    var i, v;
    for (i = 0; i < verses.length; i++) {
      v = verses[i];
      if (v.getAttribute('data-book') === item.b && v.getAttribute('data-chapter') === String(item.c) && v.getAttribute('data-verse') === String(item.v)) {
        return v;
      }
    }
    return null;
  }

  function restoreReaderChoice(choice) {
    var el = findReaderVerse(choice.item);
    var rect, top;
    if (!el || state.tab !== 'bible') { return; }
    clearReaderHighlight();
    setScroll(choice.scroll);
    rect = el.getBoundingClientRect();
    top = $('tabs') ? $('tabs').getBoundingClientRect().bottom : 0;
    if (rect.top < top || rect.top > (window.innerHeight || document.documentElement.clientHeight) - 60) {
      setScroll(Math.max(0, scrollY() + rect.top - top - 16));
    }
    markReaderVerse(el);
    lsSet(KEY_SCROLL, scrollY());
  }

  function finishReaderReturn() {
    var choice = readerReturn;
    readerReturn = null;
    if (choice) { restoreReaderChoice(choice); }
  }

  function backToReaderVerse() {
    var choice = readerChoice;
    var bi;
    if (!choice) { return; }
    bi = findBook(choice.item.b);
    showTab('bible', true);
    if (findReaderVerse(choice.item)) {
      restoreReaderChoice(choice);
    } else if (bi >= 0) {
      readerReturn = choice;
      showChapter(bi, choice.item.c, false);
    }
  }

  function endReaderChoice() {
    if (!readerChoice) { return; }
    readerChoice = null;
    if (chestView.mode === 'choose') {
      chestView.mode = 'list';
      chestView.chestId = null;
    }
  }

  function drawReaderChoice() {
    var choice = readerChoice;
    var root = chestRoot();
    var list, preview, status, i, ordered = [];
    clearNode(root);
    if (!choice) { chestView.mode = 'list'; drawChestList(); return; }

    function backButton() {
      var b = vcButton('Back to ' + verseRefText(choice.item), 'vc-primary reader-choice-back', backToReaderVerse);
      b.id = 'readerChoiceBack';
      on(b, 'click', function (e) { e.stopPropagation(); });
      return b;
    }

    root.appendChild(backButton());
    root.appendChild(vcEl('h1', 'chapter-title', 'Add ' + verseRefText(choice.item) + ' to a chest'));
    preview = vcEl('div', 'vc-verse-text reader-choice-preview');
    preview.appendChild(textNode(findReaderVerse(choice.item) ? findReaderVerse(choice.item).querySelector('.verse-text').textContent : ''));
    root.appendChild(preview);

    if (choice.message) {
      status = vcEl('p', 'reader-choice-status', choice.message);
      status.id = 'readerChoiceStatus';
      status.setAttribute('role', 'status');
      root.appendChild(status);
    }
    if (choice.done) {
      root.appendChild(vcButton('Choose another chest', 'reader-choice-again', function () {
        choice.done = false;
        choice.message = '';
        choice.problem = false;
        drawReaderChoice();
      }));
      return;
    }

    function addTo(chest) {
      var item = { b: choice.item.b, c: choice.item.c, v: choice.item.v };
      choice.problem = false;
      if (chestHasVerse(chest, item)) {
        choice.message = 'Already in ' + chest.name;
        choice.done = true;
      } else {
        chest.verses.push(item);
        if (saveChests()) {
          choice.message = 'Added to ' + chest.name;
          choice.done = true;
        } else {
          chest.verses.pop();
          choice.message = 'Could not save. Storage on this iPad is full.';
          choice.problem = true;
        }
      }
      drawReaderChoice();
      setScroll(0);
    }

    list = vcEl('div', 'reader-choice-list');
    if (choice.newChest) {
      list.appendChild(nameForm('Name for the new chest', '', 'Save chest and add verse', function (name) {
        var chest;
        if (!name) { chestMessage('Please type a name for the chest.', true); return; }
        chest = { id: newId(), name: name, verses: [{ b: choice.item.b, c: choice.item.c, v: choice.item.v }] };
        chestData.chests.push(chest);
        if (!saveChests()) {
          chestData.chests.pop();
          chestMessage('Could not save. Storage on this iPad is full.', true);
          return;
        }
        choice.newChest = false;
        choice.message = 'Added to ' + chest.name;
        choice.done = true;
        drawReaderChoice();
        setScroll(0);
      }, function () {
        choice.newChest = false;
        drawReaderChoice();
      }));
      list.appendChild(vcEl('p', 'status vc-status', '')).id = 'chestStatus';
      root.appendChild(list);
      return;
    }

    list.appendChild(vcButton('+ New chest', 'reader-choice-new', function () {
      choice.newChest = true;
      choice.message = '';
      drawReaderChoice();
    }));
    for (i = 0; i < chestData.chests.length; i++) {
      if (chestData.chests[i].id === 'memorise') { ordered.push(chestData.chests[i]); }
    }
    for (i = 0; i < chestData.chests.length; i++) {
      if (chestData.chests[i].id !== 'memorise') { ordered.push(chestData.chests[i]); }
    }
    for (i = 0; i < ordered.length; i++) {
      (function (chest) {
        var b = vcButton(chest.name, 'reader-choice-chest', function () { addTo(chest); });
        b.setAttribute('data-chest', chest.id);
        list.appendChild(b);
      })(ordered[i]);
    }
    root.appendChild(list);
  }

  function toggleReaderNumber(number) {
    var verse = readerAncestor(number, 'verse', $('verses'));
    if (!verse) { return; }
    if (readerMenu && readerMenuVerse === verse) { closeReaderMenu(); }
    else { openReaderMenu(verse); }
  }

  on(document, 'click', function (e) {
    var target = e.target || e.srcElement;
    var number;
    if (!target || !$('verses')) { return; }
    if (target.nodeType !== 1) { target = target.parentNode; }
    if (!target) { return; }
    if (readerMenu && readerAncestor(target, 'verse-number-action', null) === readerMenu) { return; }
    number = readerAncestor(target, 'verse-number', $('verses'));
    if (number) { toggleReaderNumber(number); return; }
    if (readerMenu || document.querySelector('#verses .reader-verse-marked')) { closeReaderMenu(); }
  });
  on(document, 'keydown', function (e) {
    var key = e.keyCode || e.which;
    var target = e.target || e.srcElement;
    if (target && target.nodeType === 1 && hasClass(target, 'verse-number') && (key === 13 || key === 32)) {
      if (e.preventDefault) { e.preventDefault(); }
      toggleReaderNumber(target);
    } else if (key === 27 && readerMenu) {
      closeReaderMenu();
    }
  });

  on(window, 'resize', function () { equaliseLibraryTiles(); });
  on(window, 'orientationchange', function () { setTimeout(equaliseLibraryTiles, 300); });
  on(window, 'load', function () { equaliseLibraryTiles(); });
  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener('loadingdone', equaliseLibraryTiles);
  }

  /* One-time cleanup of the retired storage test. Only its own data is removed. */
  function cleanRetiredStorageTest() {
    var prefix = 'biblia-storage-test-v1-';
    var doneKey = 'miniStudy.retiredStorageCleanup';
    var store, i, keys = [];
    try {
      store = window.localStorage;
      if (store.getItem(doneKey) === '1') { return; }
    } catch (ignore) { return; }
    if (window !== window.top || navigator.onLine === false) { return; }

    var path = window.location.pathname.replace(/[^/]*$/, '');
    var bases = [path + 'storage-test/'];
    if (/\/mini-study-test\/$/.test(path)) {
      bases.push(path.replace(/mini-study-test\/$/, '') + 'storage-test/');
    }
    var tiers = [10, 25, 50, 100, 125, 150, 175, 200, 300, 500, 750, 1000, 1500, 2000];
    var jobs = [], b, failed = false;

    function requestManifest(url, done) {
      var x, timer, ended = false;
      function end(status) {
        if (ended) { return; }
        ended = true;
        clearTimeout(timer);
        done(status);
      }
      try {
        x = new XMLHttpRequest();
        timer = setTimeout(function () {
          end(0);
          try { x.abort(); } catch (ignore) {}
        }, 8000);
        x.open('GET', url + '?retired=' + new Date().getTime(), true);
        x.onreadystatechange = function () {
          if (x.readyState === 4) { end(x.status); }
        };
        x.send(null);
      } catch (ignore) { end(0); }
    }

    function clearDatabaseSQL(done) {
      if (typeof window.openDatabase !== 'function') { done(true); return; }
      var ended = false, timer;
      function end(ok) {
        if (ended) { return; }
        ended = true;
        clearTimeout(timer);
        done(ok);
      }
      try {
        timer = setTimeout(function () { end(false); }, 120000);
        var db = window.openDatabase('biblia-storage-test-v1-websql', '1.0', 'Biblia storage test', 1);
        db.transaction(function (tx) {
          tx.executeSql('DROP TABLE IF EXISTS filler');
        }, function () { end(false); }, function () { db = null; end(true); });
      } catch (ignore) { end(false); }
    }

    function clearDatabaseIDB(done) {
      var factory = null, ended = false, timer;
      function end(ok) {
        if (ended) { return; }
        ended = true;
        clearTimeout(timer);
        done(ok);
      }
      try {
        factory = window.indexedDB || window.webkitIndexedDB || null;
        if (!factory || !factory.deleteDatabase) { done(true); return; }
        timer = setTimeout(function () { end(false); }, 5000);
        var req = factory.deleteDatabase('biblia-storage-test-v1-indexeddb');
        req.onsuccess = function () { end(true); };
        req.onerror = function () { end(false); };
        req.onblocked = function () { end(false); };
      } catch (ignore) { end(false); }
    }

    function cleanFrame(job, done) {
      var f = null, timer = null, ended = false, started = new Date().getTime();
      function end(ok) {
        if (ended) { return; }
        ended = true;
        clearTimeout(timer);
        if (f && f.parentNode) { f.parentNode.removeChild(f); }
        done(ok);
      }
      function check() {
        if (ended) { return; }
        try {
          var w = f.contentWindow;
          var d = w && w.document;
          if (d && d.URL && d.URL.split('#')[0] === job.page) {
            var cache = w.applicationCache;
            var manifest = d.documentElement && d.documentElement.getAttribute('manifest');
            if (cache && cache.status === 5) { end(true); return; }
            if (!manifest && (!cache || cache.status === 0) && d.readyState === 'complete') {
              /* The server's 404 page means there was no cached copy to reopen. */
              end(true);
              return;
            }
          }
        } catch (ignore) {}
        if (new Date().getTime() - started > 10000 || navigator.onLine === false) {
          end(false);
          return;
        }
        timer = setTimeout(check, 250);
      }
      requestManifest(job.manifest, function (status) {
        if (status !== 404 && status !== 410) { end(false); return; }
        if (navigator.onLine === false) { end(false); return; }
        try {
          f = document.createElement('iframe');
          f.setAttribute('aria-hidden', 'true');
          f.setAttribute('tabindex', '-1');
          f.setAttribute('data-retired-storage-cleanup', '1');
          f.style.cssText = 'position:absolute;left:-10000px;top:0;width:1px;height:1px;border:0;visibility:hidden;';
          f.src = job.page;
          started = new Date().getTime();
          document.body.appendChild(f);
          check();
        } catch (ignore) { end(false); }
      });
    }

    requestManifest(bases[0] + '10.appcache', function (status) {
      if (status !== 404 && status !== 410) { return; }
      if (navigator.onLine === false) { return; }

      var remaining = 3;
      function part(ok) {
        if (!ok) { failed = true; }
        remaining--;
        if (remaining !== 0) { return; }
        if (failed || navigator.onLine === false) { return; }
        try {
          keys = [];
          for (i = 0; i < store.length; i++) {
            var key = store.key(i);
            if (key && key.indexOf(prefix) === 0) { keys.push(key); }
          }
          for (i = 0; i < keys.length; i++) { store.removeItem(keys[i]); }
          store.setItem(doneKey, '1');
        } catch (ignore) {}
      }

      clearDatabaseSQL(part);
      clearDatabaseIDB(part);

      if (!window.applicationCache) { part(true); return; }
      for (b = 0; b < bases.length; b++) {
        for (i = 0; i < tiers.length; i++) {
          var base = bases[b];
          var absoluteBase = window.location.protocol + '//' + window.location.host + base;
          jobs.push({
            page: absoluteBase + tiers[i] + '.html',
            manifest: base + tiers[i] + '.appcache'
          });
        }
      }
      var next = 0, active = 0, completed = 0, cachesOK = true;
      function launch() {
        while (active < 4 && next < jobs.length) {
          active++;
          cleanFrame(jobs[next++], function (ok) {
            active--;
            completed++;
            if (!ok) { cachesOK = false; }
            if (completed === jobs.length) { part(cachesOK); }
            else { launch(); }
          });
        }
      }
      launch();
    });
  }

  function scheduleRetiredStorageCleanup() {
    setTimeout(function () {
      try { cleanRetiredStorageTest(); } catch (ignore) {}
    }, 1500);
  }
  if (document.readyState === 'complete') {
    scheduleRetiredStorageCleanup();
  } else {
    window.addEventListener('load', scheduleRetiredStorageCleanup, false);
  }

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    start();
  } else {
    on(document, 'DOMContentLoaded', start);
  }
})();

// v83.7: stop pinch zoom (iOS 9 gesture events); the viewport tag stops double-tap zoom.
(function () {
  function stop(e) { e.preventDefault(); }
  document.addEventListener('gesturestart', stop, false);
  document.addEventListener('gesturechange', stop, false);
})();
