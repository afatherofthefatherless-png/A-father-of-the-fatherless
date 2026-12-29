/* Biblia Dyslexia Test Copy Library: card decks, Research and Sources brought over
   from the Biblia Study iPad mini Library (mini-study-test v81). ES5 only.
   Each page sets data-mini-page on <body>: pronunciation | grammar | root-patterns | etymology | research | sources */
(function () {
  'use strict';
  var body = document.body;
  var page = body.getAttribute('data-mini-page');
  var root = document.getElementById('miniContent');
  if (!page || !root) { return; }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text !== undefined && text !== null && text !== '') { e.appendChild(document.createTextNode(String(text))); }
    return e;
  }
  function has(v) { return v !== undefined && v !== null && String(v) !== ''; }
  function isArray(v) { return Object.prototype.toString.call(v) === '[object Array]'; }
  function getJSON(url, done) {
    var x = new XMLHttpRequest();
    x.open('GET', url, true);
    x.onreadystatechange = function () {
      if (x.readyState !== 4) { return; }
      if (x.status >= 200 && x.status < 300) {
        try { done(null, JSON.parse(x.responseText)); } catch (e) { done(e); }
      } else { done(new Error('HTTP ' + x.status)); }
    };
    x.send(null);
  }
  function getText(url, done) {
    var x = new XMLHttpRequest();
    x.open('GET', url, true);
    x.onreadystatechange = function () {
      if (x.readyState !== 4) { return; }
      if ((x.status >= 200 && x.status < 300) || (x.status === 0 && x.responseText)) { done(null, x.responseText); }
      else { done(new Error('HTTP ' + x.status)); }
    };
    x.send(null);
  }
  function fail(msg) {
    root.innerHTML = '';
    root.appendChild(el('p', 'status', msg));
  }

  /* Inline markdown: **bold**, *italic*, [text](url). Links are real links on the website. */
  function inline(parent, text) {
    var re = /\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(([^)]+)\)/g;
    var last = 0, m, node;
    text = String(text);
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) { parent.appendChild(document.createTextNode(text.substring(last, m.index))); }
      if (m[1] !== undefined) {
        node = document.createElement('strong');
        inline(node, m[1]);
      } else if (m[2] !== undefined) {
        node = document.createElement('em');
        inline(node, m[2]);
      } else {
        node = document.createElement('a');
        node.href = m[4];
        node.appendChild(document.createTextNode(m[3]));
      }
      parent.appendChild(node);
      last = re.lastIndex;
    }
    if (last < text.length) { parent.appendChild(document.createTextNode(text.substring(last))); }
  }

  /* Marked spans (grammar and sound highlights): yellow underline, letters stay readable. */
  function marked(parent, text, marks) {
    text = String(text);
    if (!isArray(marks) || !marks.length) { parent.appendChild(document.createTextNode(text)); return; }
    var list = [], i, pos = 0;
    for (i = 0; i < marks.length; i++) {
      if (isArray(marks[i]) && marks[i].length === 2) { list.push([marks[i][0], marks[i][1]]); }
      else if (marks[i] && typeof marks[i] === 'object' && typeof marks[i].start === 'number') { list.push([marks[i].start, marks[i].end]); }
    }
    list.sort(function (a, b) { return a[0] - b[0]; });
    for (i = 0; i < list.length; i++) {
      var s = list[i][0], e = list[i][1];
      if (s < pos || e <= s || e > text.length) { continue; }
      if (s > pos) { parent.appendChild(document.createTextNode(text.substring(pos, s))); }
      parent.appendChild(el('span', 'mini-mark', text.substring(s, e)));
      pos = e;
    }
    if (pos < text.length) { parent.appendChild(document.createTextNode(text.substring(pos))); }
  }

  function side(card, label) {
    var s = el('div', 'mini-side mini-side-' + label.toLowerCase());
    s.appendChild(el('p', 'mini-side-label', label));
    card.appendChild(s);
    return s;
  }
  /* One visible face at a time; the card's height follows that face. */
  function addFlip(card, number) {
    var front = card.querySelector('.mini-side-front');
    var back = card.querySelector('.mini-side-back');
    var footer = el('div', 'mini-flip-row');
    var button = el('button', 'mini-flip', 'Flip');
    front.id = card.id + '-front';
    back.id = card.id + '-back';
    front.setAttribute('role', 'region');
    back.setAttribute('role', 'region');
    front.setAttribute('aria-label', 'Card ' + number + ', front');
    back.setAttribute('aria-label', 'Card ' + number + ', back');
    button.type = 'button';
    function setSide(isBack) {
      var hidden = isBack ? front : back;
      var media = hidden.querySelectorAll('audio, video');
      for (var i = 0; i < media.length; i++) {
        if (typeof media[i].pause === 'function') { media[i].pause(); }
      }
      front.hidden = isBack;
      card.className = card.className.replace(/ ?mini-showing-back/g, '') + (isBack ? ' mini-showing-back' : '');
      back.hidden = !isBack;
      button.setAttribute('aria-pressed', isBack ? 'true' : 'false');
      button.setAttribute('aria-controls', isBack ? back.id : front.id);
      button.setAttribute('aria-label', 'Flip card ' + number + '. Showing ' + (isBack ? 'back' : 'front') + '.');
      button.title = isBack ? 'Flip to front' : 'Flip to back';
    }
    setSide(false);
    button.addEventListener('click', function (event) {
      event.stopPropagation();
      setSide(!front.hidden);
    });
    footer.appendChild(button);
    card.appendChild(footer);
  }

  function para(parent, cls, text) {
    if (!has(text)) { return null; }
    var p = el('p', cls);
    p.appendChild(document.createTextNode(String(text)));
    parent.appendChild(p);
    return p;
  }
  function examples(parent, list) {
    if (!isArray(list) || !list.length) { return; }
    var ul = el('ul', 'mini-examples');
    for (var i = 0; i < list.length; i++) { ul.appendChild(el('li', '', list[i])); }
    parent.appendChild(ul);
  }

  /* ---------- Study decks: Grammar, Root Patterns, Old Friends ---------- */
  var DECKS = {
    'grammar': { file: 'mini/grammar.json?v=82', title: 'Grammar Cards' },
    'root-patterns': { file: 'mini/root-patterns.json?v=82', title: 'Core English Root Patterns' },
    'etymology': { file: 'mini/etymology.json?v=82', title: 'King James Bible Old Friends' }
  };
  function groupClass(deck, group) {
    if (deck === 'grammar') {
      if (group === 'Parts of Speech') { return 'g-yellow'; }
      if (group === 'Sentence Building') { return 'g-terracotta'; }
      if (group === 'Punctuation') { return 'g-sky'; }
      if (group === 'Tenses and Time') { return 'g-lavender'; }
    }
    if (deck === 'root-patterns') { return 'g-sky'; }
    if (deck === 'etymology') { return 'g-terracotta'; }
    return '';
  }
  function versesOf(back) {
    if (isArray(back.kjb_verses) && back.kjb_verses.length) { return back.kjb_verses; }
    if (has(back.kjb_quote) || has(back.kjb_ref)) {
      return [{ quote: back.kjb_quote, ref: back.kjb_ref, quote_marks: back.kjb_quote_marks, note: back.verse_note }];
    }
    return [];
  }
  function drawStudyDeck(deck, data) {
    var cards = isArray(data.cards) ? data.cards : [];
    root.innerHTML = '';
    var groups = isArray(data.groups) ? data.groups : [];
    var status = el('p', 'status mini-status', cards.length + ' cards, ' + (cards.length * 2) + ' card sides');
    root.appendChild(status);
    var lastGroup = null;
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      var group = c.group || '';
      if (group !== lastGroup) {
        var h = el('h2', 'mini-group-title ' + groupClass(deck, group), group);
        root.appendChild(h);
        for (var g = 0; g < groups.length; g++) {
          if ((groups[g].title || groups[g].name) === group && has(groups[g].intro)) {
            root.appendChild(el('p', 'mini-group-intro', groups[g].intro));
          }
        }
        lastGroup = group;
      }
      var card = el('article', 'mini-card ' + groupClass(deck, group));
      card.id = c.id || (deck + '-' + (i + 1));
      var front = c.front || {};
      var f = side(card, 'Front');
      para(f, 'mini-card-top', 'Card ' + (i + 1) + ' of ' + cards.length);
      if (has(front.title)) { f.appendChild(el('h3', 'mini-card-title', front.title)); }
      para(f, 'mini-prompt', front.prompt);
      if (has(front.explanation)) {
        var fp = el('p', 'mini-text');
        marked(fp, front.explanation, deck === 'grammar' ? front.explanation_marks : null);
        f.appendChild(fp);
      }
      examples(f, front.examples);

      var back = c.back || {};
      var b = side(card, 'Back');
      if (has(back.explanation) && !(front && has(front.explanation))) { para(b, 'mini-text', back.explanation); }
      examples(b, back.examples);
      var verses = versesOf(back);
      if (verses.length) { b.appendChild(el('p', 'mini-label', 'King James Bible')); }
      for (var v = 0; v < verses.length; v++) {
        var verse = verses[v];
        if (!verse) { continue; }
        if (has(verse.quote)) {
          var q = el('blockquote', 'mini-quote');
          marked(q, verse.quote, deck === 'grammar' ? verse.quote_marks : null);
          b.appendChild(q);
        }
        para(b, 'mini-ref', verse.ref);
        para(b, 'mini-note', verse.note);
      }
      if (has(back.explanation) && front && has(front.explanation)) { para(b, 'mini-text', back.explanation); }
      if (has(c.source)) { para(b, 'mini-source', 'Source: ' + c.source); }
      addFlip(card, i + 1);
      root.appendChild(card);
    }
  }

  /* ---------- Pronunciation Cards ---------- */
  function soundClass(card) {
    var g = card.group || '', sub = card.subgroup || '';
    if (g === 'Short vowel') { return 'g-yellow'; }
    if (g === 'Long vowel') { return 'g-terracotta'; }
    if (g === 'Diphthong') { return 'g-lavender'; }
    if (sub.indexOf('pairs') !== -1) { return 'g-sage'; }
    return 'g-sky';
  }
  function wordList(parent, label, words, marks) {
    if (!isArray(words) || !words.length) { return; }
    parent.appendChild(el('p', 'mini-label', label));
    var ul = el('ul', 'mini-words');
    for (var i = 0; i < words.length; i++) {
      var li = el('li');
      marked(li, words[i], isArray(marks) ? marks[i] : null);
      ul.appendChild(li);
    }
    parent.appendChild(ul);
  }
  function drawSounds(data) {
    var cards = isArray(data.cards) ? data.cards : [];
    root.innerHTML = '';
    root.appendChild(el('p', 'status mini-status', cards.length + ' cards, ' + (cards.length * 2) + ' card sides' + (data.accent ? ' \u00b7 ' + data.accent : '')));
    var last = null;
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      var sub = c.subgroup || c.group || '';
      var cls = soundClass(c);
      if (sub !== last) {
        root.appendChild(el('h2', 'mini-group-title ' + cls, sub));
        last = sub;
      }
      var card = el('article', 'mini-card mini-sound ' + cls);
      card.id = c.slug || ('sound-' + (i + 1));
      var fm = c.frontMarks || {};
      var f = side(card, 'Front');
      para(f, 'mini-card-top', 'Card ' + (c.number || (i + 1)) + ' of ' + cards.length);
      var head = el('h3', 'mini-card-title');
      marked(head, c.plainCue || '', fm.cue);
      if (has(c.ipa)) { head.appendChild(el('span', 'mini-ipa', ' ' + c.ipa)); }
      f.appendChild(head);
      wordList(f, 'Anchor words', c.anchorWords, fm.anchors);
      if (has(c.spellings)) { para(f, 'mini-text', 'Spellings: ' + c.spellings); }
      if (has(c.howToSay)) {
        f.appendChild(el('p', 'mini-label', 'How to say it'));
        var hp = el('p', 'mini-text');
        marked(hp, c.howToSay, fm.how);
        f.appendChild(hp);
      }
      wordList(f, 'Everyday words', c.everydayWords, fm.everyday);
      if (has(c.kjbPhrase)) {
        f.appendChild(el('p', 'mini-label', 'King James Bible'));
        var kp = el('p', 'mini-quote');
        marked(kp, c.kjbPhrase, fm.kjb);
        f.appendChild(kp);
        para(f, 'mini-ref', c.kjbRef);
      }
      var b = side(card, 'Back');
      var bv = isArray(c.backVerses) ? c.backVerses : [];
      if (bv.length) { b.appendChild(el('p', 'mini-label', 'King James Bible')); }
      for (var v = 0; v < bv.length; v++) {
        var q = el('blockquote', 'mini-quote');
        marked(q, bv[v].text || '', isArray(c.backMarks) ? c.backMarks[v] : null);
        b.appendChild(q);
        para(b, 'mini-ref', bv[v].ref);
      }
      addFlip(card, c.number || (i + 1));
      root.appendChild(card);
    }
  }

  /* ---------- Research: The Singing Religion ---------- */
  var RESEARCH_DISCLAIMER = 'We do our best to check our sources and we share our work.';
  function drawResearch(text) {
    var blocks = text.replace(/\r\n?/g, '\n').split(/\n\s*\n/);
    root.innerHTML = '';
    for (var i = 0; i < blocks.length; i++) {
      var block = blocks[i].replace(/^\s+|\s+$/g, '');
      if (!block) { continue; }
      if (block.indexOf(RESEARCH_DISCLAIMER) === 0) { continue; } /* the page footer carries the disclaimer */
      if (block.indexOf('Sources: ') === 0) { continue; } /* sources live on the Sources page */
      var lines = block.split('\n');
      var heading = /^(#{1,6})\s+(.*)$/.exec(block);
      var node;
      if (heading && lines.length === 1) {
        node = el(i === 0 ? 'h1' : 'h2', i === 0 ? 'research-title' : 'research-section');
        inline(node, heading[2]);
      } else if (/^>\s?/.test(block)) {
        node = el('blockquote', 'research-p');
        inline(node, block.replace(/^>\s?/gm, '').replace(/\n/g, ' '));
      } else if (/^(?:[-*+]|\d+\.)\s+/.test(block)) {
        node = el(/^\d+\./.test(block) ? 'ol' : 'ul');
        for (var j = 0; j < lines.length; j++) {
          var li = el('li', 'research-p');
          inline(li, lines[j].replace(/^(?:[-*+]|\d+\.)\s+/, ''));
          node.appendChild(li);
        }
      } else {
        node = el('p', 'research-p');
        inline(node, lines.join(' '));
      }
      root.appendChild(node);
    }
    var note = el('p', 'research-p research-sources-note');
    note.appendChild(document.createTextNode('Sources are in the Library under '));
    var a = el('a', 'hl', 'Sources');
    a.href = 'sources.html';
    note.appendChild(a);
    note.appendChild(document.createTextNode('.'));
    root.appendChild(note);
  }

  /* ---------- Sources ---------- */
  function drawSources(data) {
    root.innerHTML = '';
    root.appendChild(el('h1', 'research-title', 'Sources'));
    if (data.contact) {
      var box = el('div', 'sources-contact');
      box.appendChild(el('h2', 'sources-contact-heading', data.contact.heading || 'Contact'));
      var lines = isArray(data.contact.lines) ? data.contact.lines : [];
      for (var c = 0; c < lines.length; c++) {
        var p = el('p', 'sources-contact-line');
        var line = String(lines[c]);
        if (line.indexOf('@') !== -1) {
          var m = el('a', 'credits-email', line);
          m.href = 'mailto:' + line;
          p.appendChild(m);
        } else {
          p.appendChild(document.createTextNode(line));
        }
        box.appendChild(p);
      }
      root.appendChild(box);
    }
    var groups = isArray(data.groups) ? data.groups : [];
    for (var i = 0; i < groups.length; i++) {
      var g = el('section', 'sources-group');
      var h = el('h2', 'sources-heading');
      var link = el('a', '', groups[i].title || '');
      link.href = 'research.html';
      h.appendChild(link);
      g.appendChild(h);
      var list = isArray(groups[i].sources) ? groups[i].sources : [];
      if (isArray(groups[i].sections)) {
        var sections = groups[i].sections;
        for (var k = 0; k < sections.length; k++) {
          var part = el('div', 'sources-line sources-section');
          part.appendChild(el('h3', 'sources-part sources-section-title', sections[k].section));
          var ul = el('ul', 'sources-link-list');
          var entries = isArray(sections[k].sources) ? sections[k].sources : [];
          for (var e = 0; e < entries.length; e++) {
            var entry = entries[e];
            var li = el('li', '');
            if (typeof entry.url === 'string' && /^https?:\/\//i.test(entry.url)) {
              var a = el('a', 'source-link');
              a.href = entry.url;
              a.target = '_blank';
              a.rel = 'noopener';
              inline(a, String(entry.label));
              li.appendChild(a);
            } else {
              var plain = el('span', 'source-plain');
              inline(plain, String(entry.label));
              li.appendChild(plain);
            }
            ul.appendChild(li);
          }
          part.appendChild(ul);
          g.appendChild(part);
        }
        list = [];
      }
      for (var s = 0; s < list.length; s++) {
        var sp = el('p', 'sources-line');
        sp.appendChild(el('span', 'sources-part', 'Part ' + (s + 1) + '. '));
        inline(sp, list[s]);
        g.appendChild(sp);
      }
      root.appendChild(g);
    }
  }

  if (DECKS[page]) {
    getJSON(DECKS[page].file, function (err, data) {
      if (err) { fail('These cards could not be loaded. Please try again.'); return; }
      drawStudyDeck(page, data);
    });
  } else if (page === 'pronunciation') {
    getJSON('mini/sounds.json', function (err, data) {
      if (err) { fail('These cards could not be loaded. Please try again.'); return; }
      drawSounds(data);
    });
  } else if (page === 'research') {
    getText('mini/the-singing-religion.md', function (err, text) {
      if (err) { fail('This article could not be loaded. Please try again.'); return; }
      drawResearch(text);
      document.title = 'The Singing Religion | Library | Biblia Dyslexia';
    });
  } else if (page === 'sources') {
    getJSON('mini/sources.json?v=9', function (err, data) {
      if (err) { fail('The sources could not be loaded. Please try again.'); return; }
      drawSources(data);
    });
  }
})();
