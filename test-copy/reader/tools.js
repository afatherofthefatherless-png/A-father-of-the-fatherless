(function () {
  'use strict';
  /* Biblia Dyslexia Test Copy: ONE shared top bar for every Test Copy page.
     A plain row of tabs for the site's own pages, modelled on the Biblia Study
     iPad mini tab bar, plus one "Tools" dropdown on the right that holds only
     Font and outside links. Plain ES5 and inline-block layout for old Safari.
     Loaded by Home, Bible Reader books and chapters, Reading Tracker (via
     assets/reading-progress.js), Pronunciation and every Library page. */
  var script = document.currentScript;
  var readerBase = new URL('./', script.src);
  var root = document.documentElement;

  /* ---- Font choice: one localStorage key shared by every section ---- */
  var KEY = 'bd-font';
  var FONTS = [
    ['opendyslexic', 'OpenDyslexic'],
    ['atkinson', 'Atkinson Hyperlegible'],
    ['comic-neue', 'Comic Neue'],
    ['lexend', 'Lexend']
  ];
  function valid(font) {
    for (var i = 0; i < FONTS.length; i++) if (FONTS[i][0] === font) return true;
    return false;
  }
  function savedFont() {
    try {
      var value = localStorage.getItem(KEY);
      return valid(value) ? value : 'opendyslexic';
    } catch (error) { return 'opendyslexic'; }
  }
  function applyFont(font) { root.setAttribute('data-font', font); }
  applyFont(savedFont());

  var fontDir = new URL('library/fonts/', readerBase).href;
  var stacks = {
    'atkinson': '"Atkinson Hyperlegible Next",system-ui,-apple-system,sans-serif',
    'comic-neue': '"Comic Neue",system-ui,-apple-system,sans-serif',
    'lexend': '"Lexend",system-ui,-apple-system,sans-serif'
  };
  /* Places that name OpenDyslexic directly; they follow the chosen font too.
     The Library letter specimens (.letter-specimen-pair) stay OpenDyslexic on purpose,
     because they are shown beside the handwriting samples. */
  var pinned = ['.test-copy-banner', '.search-summary', '.app-attribution', '.tracker-foot',
    '.ipa', '.poem-card', '.step .poem-card > summary', '.poem-body', '.poem-body *'];
  var fontCss = '';
  for (var sk in stacks) {
    if (!Object.prototype.hasOwnProperty.call(stacks, sk)) continue;
    var sel = 'html[data-font="' + sk + '"] ';
    fontCss += sel + 'body,' + sel + 'body button,' + sel + 'body input,' + sel + 'body select,' + sel + 'body textarea{' +
      'font-family:' + stacks[sk] + '!important}';
    var pin = [];
    for (var pi = 0; pi < pinned.length; pi++) pin.push(sel + pinned[pi]);
    fontCss += pin.join(',') + '{font-family:' + stacks[sk] + '!important}';
  }

  /* ---- Tabs: the site's own main pages ---- */
  var TABS = [
    ['home', 'Home', new URL('../', readerBase).href, false],
    ['tracker', 'Tracker', new URL('tracker/', readerBase).href, false],
    ['library', 'Library', new URL('library/', readerBase).href, false],
    ['pronunciation', 'Pronunciation', new URL('pronunciation/', readerBase).href, false],
    ['concordance', 'Concordance', 'https://afatherofthefatherless-png.github.io/biblia-dyslexia-test/concordance/', true]
  ];
  /* ---- Outside links in Tools ---- */
  var OUTSIDE = [
    ['Buy Me a Coffee', 'https://buymeacoffee.com/bibliadyslexia'],
    ['YouTube', 'https://www.youtube.com/@BibliaDyslexia'],
    ['X', 'https://x.com/BibliaDyslexia']
  ];

  function currentTab() {
    var p = location.pathname;
    var siteRoot = new URL('../', readerBase).pathname;
    if (p === siteRoot || p === siteRoot + 'index.html' || p === siteRoot.slice(0, -1)) return 'home';
    var base = readerBase.pathname;
    if (p.indexOf(base) !== 0) return '';
    var rest = p.slice(base.length);
    if (rest.indexOf('tracker/') === 0 || rest === 'tracker') return 'tracker';
    if (rest.indexOf('library/') === 0 || rest === 'library') return 'library';
    if (rest.indexOf('pronunciation/') === 0 || rest === 'pronunciation') return 'pronunciation';
    return 'home';
  }

  var style = document.createElement('style');
  style.id = 'bd-topbar-style';
  style.textContent =
    '@font-face{font-family:"Atkinson Hyperlegible Next";src:url("' + fontDir + 'atkinson-hyperlegible-next.woff2") format("woff2");font-weight:200 800;font-style:normal;font-display:swap}' +
    '@font-face{font-family:"Lexend";src:url("' + fontDir + 'lexend.woff2") format("woff2");font-weight:100 900;font-style:normal;font-display:swap}' +
    '@font-face{font-family:"Comic Neue";src:url("' + fontDir + 'comic-neue-400.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}' +
    '@font-face{font-family:"Comic Neue";src:url("' + fontDir + 'comic-neue-700.woff2") format("woff2");font-weight:700;font-style:normal;font-display:swap}' +
    fontCss +
    /* Top bar */
    '.bd-topbar{position:relative;z-index:60;box-sizing:border-box;width:100%;background:#000;border-bottom:2px solid #2A2A2A;padding:6px 104px 6px 6px;text-align:center;font:400 16px/1.3 "OpenDyslexic",sans-serif}' +
    '.bd-topbar-tabs{display:block;box-sizing:border-box;text-align:center;white-space:nowrap}' +
    '.bd-tab{display:inline-block;vertical-align:middle;box-sizing:border-box;height:40px;line-height:36px;margin:2px 3px;padding:0 10px;border:2px solid #3A3A3A;border-radius:10px;background:#111;color:#fff;font:400 16px/36px "OpenDyslexic",sans-serif;text-decoration:none;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:rgba(242,193,78,.35)}' +
    '.bd-tab:hover{border-color:#777}' +
    '.bd-tab.current{border-color:#F2C14E;color:#F2C14E}' +
    '.bd-tab:focus,.bd-tools-btn:focus,.bd-tools-menu button:focus,.bd-tools-menu a:focus{outline:3px solid #FACC15;outline-offset:2px}' +
    '.bd-tools-btn{position:absolute;right:8px;top:6px;display:inline-block;vertical-align:middle;box-sizing:border-box;height:40px;line-height:36px;margin:2px 3px;padding:0 10px;border:2px solid #fff;border-radius:10px;background:#000;color:#fff;font:400 16px/36px "OpenDyslexic",sans-serif;white-space:nowrap;cursor:pointer;-webkit-appearance:none;appearance:none}' +
    '.bd-tools-btn[aria-expanded="true"]{background:#222;border-color:#F2C14E;color:#F2C14E}' +
    '.bd-topbar.bd-tools-right{padding-left:112px;padding-right:112px}' +
    '.bd-topbar.bd-tools-right .bd-tools-btn{position:absolute;right:8px;top:6px;margin:2px 0}' +
    '.bd-topbar.bd-scroll{padding-right:112px;padding-left:4px}.bd-topbar.bd-scroll .bd-topbar-tabs{overflow-x:auto;-webkit-overflow-scrolling:touch;text-align:left;padding:0 2px}.bd-topbar.bd-scroll .bd-tools-btn{position:absolute;right:6px;top:6px;margin:2px 0}.bd-topbar.bd-compact .bd-tab,.bd-topbar.bd-compact .bd-tools-btn{font-size:15px;padding:0 7px;margin:2px 2px}' +
    /* Tools menu */
    '.bd-tools-menu{position:absolute;z-index:70;top:100%;right:8px;box-sizing:border-box;width:270px;max-width:calc(100% - 16px);max-height:80vh;overflow:auto;margin:4px 0 0;padding:8px;background:#000;color:#fff;border:2px solid #fff;border-radius:10px;text-align:left;font:400 16px/1.4 "OpenDyslexic",sans-serif}' +
    '.bd-tools-menu[hidden],.bd-font-list[hidden],.bd-storage-note[hidden]{display:none!important}' +
    '.bd-tools-menu .bd-menu-label{margin:2px 4px 6px;color:#F2C14E;font-weight:700}' +
    '.bd-tools-menu .bd-menu-sep{margin:8px 0;border:0;border-top:1px solid #555}' +
    '.bd-tools-menu button,.bd-tools-menu a.bd-outside{display:block;box-sizing:border-box;width:100%;min-height:40px;margin:0 0 6px;padding:6px 10px;border:1px solid #666;border-radius:8px;background:#111;color:#fff;font:400 16px/1.4 "OpenDyslexic",sans-serif;text-align:left;text-decoration:none;cursor:pointer;-webkit-appearance:none;appearance:none}' +
    '.bd-tools-menu button:hover,.bd-tools-menu a.bd-outside:hover{border-color:#fff;background:#222}' +
    '.bd-font-toggle .bd-font-arrow{float:right}' +
    '.bd-font-list{margin:0 0 6px 12px;padding:0 0 0 8px;border-left:2px solid #555}' +
    '.bd-tools-menu .bd-font-choice{background:#000}' +
    '.bd-tools-menu .bd-font-choice[aria-pressed="true"]{background:#fff;color:#000;border-color:#fff;font-weight:700}' +
    '.bd-font-tick{float:right;visibility:hidden;font-weight:700}' +
    '.bd-font-choice[aria-pressed="true"] .bd-font-tick{visibility:visible}' +
    '.bd-font-choice[data-set="atkinson"] .bd-font-name{font-family:"Atkinson Hyperlegible Next",sans-serif!important;font-size:18px}' +
    '.bd-font-choice[data-set="comic-neue"] .bd-font-name{font-family:"Comic Neue",sans-serif!important;font-size:19px}' +
    '.bd-font-choice[data-set="lexend"] .bd-font-name{font-family:"Lexend",sans-serif!important;font-size:17px}' +
    '.bd-font-choice[data-set="opendyslexic"] .bd-font-name{font-family:"OpenDyslexic",sans-serif!important}' +
    '.bd-storage-note{margin:4px 0 6px;color:#ccc;font-size:14px}' +
    '.bd-outside-mark{float:right;color:#bbb}' +
    '.bd-search-row{box-sizing:border-box;width:100%;max-width:1320px;margin:0 auto;padding:8px 12px;text-align:center;background:#000}' +
    '.bd-search-row .search-box{display:inline-block;vertical-align:middle;box-sizing:border-box;width:70%;max-width:760px;margin:2px 6px 2px 0;text-align:left}' +
    '.bd-search-row .reader-account-btn{display:inline-flex!important;vertical-align:middle;margin:2px 0}' +
    '@media (max-width:480px){.bd-search-row .search-box{width:100%;margin-right:0}}' ;
  (document.head || root).appendChild(style);

  var bar = null, tabsBox = null, toolsBtn = null, menu = null, fontToggle = null, fontList = null;
  var open = false, fontOpen = false;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.appendChild(document.createTextNode(text));
    return e;
  }

  function build() {
    bar = el('nav', 'bd-topbar');
    bar.id = 'bd-topbar';
    bar.setAttribute('aria-label', 'Main pages');
    tabsBox = el('div', 'bd-topbar-tabs');
    for (var i = 0; i < TABS.length; i++) {
      var a = el('a', 'bd-tab', TABS[i][1]);
      a.href = TABS[i][2];
      a.setAttribute('data-tab', TABS[i][0]);
      if (TABS[i][3]) a.setAttribute('data-long', 'Super Concordance');
      tabsBox.appendChild(a);
    }
    toolsBtn = el('button', 'bd-tools-btn');
    toolsBtn.type = 'button';
    toolsBtn.id = 'bdToolsBtn';
    toolsBtn.setAttribute('aria-controls', 'bdToolsMenu');
    toolsBtn.setAttribute('aria-expanded', 'false');
    toolsBtn.appendChild(document.createTextNode('Tools '));
    var arrow = el('span', 'bd-tools-arrow', '\u25BE');
    arrow.setAttribute('aria-hidden', 'true');
    toolsBtn.appendChild(arrow);
    bar.appendChild(tabsBox);
    bar.appendChild(toolsBtn);

    menu = el('div', 'bd-tools-menu');
    menu.id = 'bdToolsMenu';
    menu.setAttribute('role', 'group');
    menu.setAttribute('aria-label', 'Tools');
    menu.hidden = true;

    fontToggle = el('button', 'bd-font-toggle');
    fontToggle.type = 'button';
    fontToggle.id = 'bdFontBtn';
    fontToggle.setAttribute('aria-controls', 'bdFontList');
    fontToggle.setAttribute('aria-expanded', 'false');
    fontToggle.appendChild(document.createTextNode('Font '));
    var fa = el('span', 'bd-font-arrow', '\u25BE');
    fa.setAttribute('aria-hidden', 'true');
    fontToggle.appendChild(fa);
    menu.appendChild(fontToggle);

    fontList = el('div', 'bd-font-list');
    fontList.id = 'bdFontList';
    fontList.setAttribute('role', 'group');
    fontList.setAttribute('aria-label', 'Font');
    fontList.hidden = true;
    for (var f = 0; f < FONTS.length; f++) {
      var b = el('button', 'bd-font-choice');
      b.type = 'button';
      b.setAttribute('data-set', FONTS[f][0]);
      b.setAttribute('aria-pressed', 'false');
      b.appendChild(el('span', 'bd-font-name', FONTS[f][1]));
      var tick = el('span', 'bd-font-tick', '\u2713');
      tick.setAttribute('aria-hidden', 'true');
      b.appendChild(tick);
      b.onclick = (function (key) { return function () { chooseFont(key); }; })(FONTS[f][0]);
      fontList.appendChild(b);
    }
    menu.appendChild(fontList);
    var note = el('p', 'bd-storage-note');
    note.setAttribute('role', 'status');
    note.hidden = true;
    menu.appendChild(note);

    var sep = document.createElement('hr');
    sep.className = 'bd-menu-sep';
    menu.appendChild(sep);
    menu.appendChild(el('p', 'bd-menu-label', 'Outside links'));
    for (var o = 0; o < OUTSIDE.length; o++) {
      var link = el('a', 'bd-outside', OUTSIDE[o][0]);
      link.href = OUTSIDE[o][1];
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      var mark = el('span', 'bd-outside-mark', '\u2197');
      mark.setAttribute('aria-hidden', 'true');
      link.appendChild(mark);
      menu.appendChild(link);
    }
    bar.appendChild(menu);

    toolsBtn.onclick = function () { setOpen(!open, false); };
    fontToggle.onclick = function () { setFontOpen(!fontOpen); };
  }

  function setFontOpen(value) {
    fontOpen = value;
    if (!fontList) return;
    fontList.hidden = !value;
    fontToggle.setAttribute('aria-expanded', String(value));
    fontToggle.querySelector('.bd-font-arrow').firstChild.nodeValue = value ? '\u25B4' : '\u25BE';
  }

  function setOpen(value, restoreFocus) {
    open = value;
    if (!menu) return;
    menu.hidden = !value;
    toolsBtn.setAttribute('aria-expanded', String(value));
    toolsBtn.querySelector('.bd-tools-arrow').firstChild.nodeValue = value ? '\u25B4' : '\u25BE';
    if (!value) setFontOpen(false);
    if (!value && restoreFocus) toolsBtn.focus();
  }

  function paintFont() {
    if (!menu) return;
    var current = root.getAttribute('data-font');
    var bs = menu.querySelectorAll('.bd-font-choice');
    for (var i = 0; i < bs.length; i++) {
      bs[i].setAttribute('aria-pressed', String(bs[i].getAttribute('data-set') === current));
    }
  }

  function chooseFont(font) {
    if (!valid(font)) return;
    applyFont(font);
    var note = menu && menu.querySelector('.bd-storage-note');
    try {
      localStorage.setItem(KEY, font);
      if (note) { note.hidden = true; note.firstChild && (note.removeChild(note.firstChild)); }
    } catch (error) {
      if (note) {
        note.textContent = 'This browser could not save your font choice. It will apply until you leave this page.';
        note.hidden = false;
      }
    }
    paintFont();
  }

  function paintTabs() {
    if (!bar) return;
    var cur = currentTab();
    var tabs = bar.querySelectorAll('.bd-tab');
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute('data-tab') === cur;
      if (on) {
        if (tabs[i].className.indexOf('current') === -1) tabs[i].className += ' current';
        tabs[i].setAttribute('aria-current', 'page');
      } else {
        tabs[i].className = tabs[i].className.replace(/\s*current\b/, '');
        tabs[i].removeAttribute('aria-current');
      }
    }
  }

  /* Lay out: long concordance label if it fits; Tools on the right if the row
     fits beside it; otherwise one sideways-scrolling row. */
  function layout() {
    if (!bar || !bar.parentNode) return;
    var conc = bar.querySelector('.bd-tab[data-tab="concordance"]');
    var fits = function () { return tabsBox.scrollWidth <= tabsBox.clientWidth + 1; };
    var tries = [
      ['bd-topbar bd-tools-right', 'Super Concordance'],
      ['bd-topbar bd-tools-right bd-compact', 'Super Concordance'],
      ['bd-topbar bd-tools-right bd-compact', 'Concordance'],
      ['bd-topbar', 'Super Concordance'],
      ['bd-topbar bd-compact', 'Super Concordance'],
      ['bd-topbar bd-compact', 'Concordance']
    ];
    for (var i = 0; i < tries.length; i++) {
      bar.className = tries[i][0];
      conc.firstChild.nodeValue = tries[i][1];
      if (fits()) { revealCurrent(); return; }
    }
    /* Still too narrow: tabs scroll sideways on one row, Tools stays pinned right. */
    conc.firstChild.nodeValue = 'Concordance';
    bar.className = 'bd-topbar bd-scroll bd-compact';
    revealCurrent();
  }

  function revealCurrent() {
    if (bar.className.indexOf('bd-scroll') === -1) { tabsBox.scrollLeft = 0; return; }
    var cur = tabsBox.querySelector('.bd-tab.current');
    if (!cur) return;
    var left = cur.offsetLeft - tabsBox.offsetLeft;
    if (left < tabsBox.scrollLeft) tabsBox.scrollLeft = left;
    else if (left + cur.offsetWidth > tabsBox.scrollLeft + tabsBox.clientWidth) tabsBox.scrollLeft = left + cur.offsetWidth - tabsBox.clientWidth;
  }

  function placeBar() {
    if (!bar) build();
    if (bar.parentNode === document.body && isPlaced()) return;
    var banner = document.querySelector('body > .test-copy-banner');
    if (banner) {
      if (banner.nextSibling !== bar) document.body.insertBefore(bar, banner.nextSibling);
    } else if (document.body.firstChild !== bar) {
      document.body.insertBefore(bar, document.body.firstChild);
    }
  }
  function isPlaced() {
    var banner = document.querySelector('body > .test-copy-banner');
    if (banner) return banner.nextSibling === bar;
    return document.body.firstChild === bar;
  }

  function ensure() {
    if (!document.body) return;
    placeBar();
    paintTabs();
    paintFont();
    layout();
  }

  document.addEventListener('click', function (event) {
    if (!open || !menu || !toolsBtn) return;
    var t = event.target;
    if (menu.contains(t) || toolsBtn.contains(t)) return;
    setOpen(false, false);
  }, false);
  document.addEventListener('keydown', function (event) {
    var key = event.key || event.keyCode;
    if ((key === 'Escape' || key === 'Esc' || key === 27) && open) {
      event.preventDefault();
      setOpen(false, true);
    }
  }, false);
  /* Close Tools when a tab is chosen (same-page anchors included). */
  function syncFont() { applyFont(savedFont()); paintFont(); }
  window.addEventListener('storage', function (event) {
    if (event.key === KEY || event.key === null) syncFont();
  });
  window.addEventListener('pageshow', function () { syncFont(); });
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layout, 80);
  });
  window.addEventListener('orientationchange', function () { setTimeout(layout, 150); });

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(function () { scheduled = false; ensure(); }, 0);
  }
  function start() {
    ensure();
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(function () { layout(); });
    }
    new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener('popstate', schedule);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
