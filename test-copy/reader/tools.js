(function () {
  'use strict';
  /* Biblia Dyslexia Test Copy: ONE shared top bar for every Test Copy page.
     Robin's sketch (29 Dec): the bar holds only a "Home" tab on the left and a
     "Tools" button on the right. Tools lists Tracker, Library,
     Concordance, then the collapsible Font picker, then Buy me a coffee, then a
     row of small icon links (YouTube, X and three empty spaces for later).
     Plain ES5 and inline-block layout for old Safari.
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


  /* ---- Pages: Home on the bar; the others live in Tools ---- */
  var HOME = ['home', 'Home', new URL('../', readerBase).href];
  var MENU_PAGES = [
    ['tracker', 'Tracker', new URL('tracker/', readerBase).href],
    ['library', 'Library', new URL('library/', readerBase).href],
    ['concordance', 'Concordance', 'https://afatherofthefatherless-png.github.io/biblia-dyslexia-test/concordance/']
  ];
  var COFFEE = 'https://buymeacoffee.com/bibliadyslexia';
  var ICONS = [
    ['youtube', 'YouTube', 'https://www.youtube.com/@BibliaDyslexia'],
    ['x', 'X', 'https://x.com/BibliaDyslexia']
  ];
  var EMPTY_SPACES = 3;

  function currentPage() {
    var p = location.pathname;
    var siteRoot = new URL('../', readerBase).pathname;
    if (p === siteRoot || p === siteRoot + 'index.html' || p === siteRoot.slice(0, -1)) return 'home';
    var base = readerBase.pathname;
    if (p.indexOf(base) !== 0) return '';
    var rest = p.slice(base.length);
    if (rest.indexOf('tracker/') === 0 || rest === 'tracker') return 'tracker';
    if (rest.indexOf('library/') === 0 || rest === 'library') return 'library';
    /* Pronunciation lives inside the Library (Robin, 29 Dec), so Library is marked there. */
    if (rest.indexOf('pronunciation/') === 0 || rest === 'pronunciation') return 'library';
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
    /* Top bar: Home left, Tools right */
    '.bd-topbar{position:relative;z-index:60;box-sizing:border-box;width:100%;background:#000;border-bottom:2px solid #2A2A2A;padding:6px 8px;text-align:left;font:400 16px/1.3 "OpenDyslexic",sans-serif}' +
    '.bd-topbar:after{content:"";display:block;clear:both}' +
    '.bd-home{float:left}' +
    '.bd-tools-btn{float:right}' +
    '.bd-tab,.bd-tools-btn{display:inline-block;vertical-align:middle;box-sizing:border-box;height:40px;line-height:36px;margin:2px 3px;padding:0 12px;border:2px solid #3A3A3A;border-radius:10px;background:#111;color:#fff;font:400 16px/36px "OpenDyslexic",sans-serif;text-decoration:none;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:rgba(242,193,78,.35);-webkit-appearance:none;appearance:none}' +
    '.bd-tools-btn{border-color:#fff;background:#000}' +
    '.bd-tab:hover{border-color:#777}' +
    '.bd-tab.current{border-color:#F2C14E;color:#F2C14E}' +
    '.bd-tab:focus,.bd-tools-btn:focus,.bd-tools-menu button:focus,.bd-tools-menu a:focus{outline:3px solid #FACC15;outline-offset:2px}' +
    '.bd-tools-btn[aria-expanded="true"]{background:#222;border-color:#F2C14E;color:#F2C14E}' +
    /* Tools menu */
    '.bd-tools-menu{position:absolute;z-index:70;top:100%;right:8px;box-sizing:border-box;width:270px;max-width:calc(100% - 16px);max-height:82vh;overflow:auto;margin:4px 0 0;padding:8px;background:#000;color:#fff;border:2px solid #fff;border-radius:10px;text-align:left;font:400 16px/1.4 "OpenDyslexic",sans-serif}' +
    '.bd-tools-menu[hidden],.bd-font-list[hidden],.bd-storage-note[hidden]{display:none!important}' +
    '.bd-tools-menu a.bd-menu-link,.bd-tools-menu button,.bd-tools-menu a.bd-coffee{display:block;box-sizing:border-box;width:100%;min-height:40px;margin:0 0 6px;padding:6px 10px;border:1px solid #666;border-radius:8px;background:#111;color:#fff;font:400 16px/1.4 "OpenDyslexic",sans-serif;text-align:left;text-decoration:none;cursor:pointer;-webkit-appearance:none;appearance:none}' +
    '.bd-tools-menu a.bd-menu-link:hover,.bd-tools-menu button:hover,.bd-tools-menu a.bd-coffee:hover{border-color:#fff;background:#222}' +
    '.bd-tools-menu a.bd-menu-link.current{border-color:#F2C14E;color:#F2C14E;font-weight:700}' +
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
    /* Buy me a coffee, after a gap */
    '.bd-tools-menu a.bd-coffee{margin-top:22px;border:2px solid #FACC15;text-align:center;font-weight:700}' +
    /* Icon row */
    '.bd-icon-row{box-sizing:border-box;margin:8px 0 0;padding:6px;border:2px solid #666;border-radius:8px;text-align:center;white-space:nowrap}' +
    '.bd-icon,.bd-icon-space{display:inline-block;vertical-align:middle;box-sizing:border-box;width:40px;height:40px;margin:2px 3px;border:1px solid #888;border-radius:8px;background:#111;color:#fff;text-align:center;line-height:38px;text-decoration:none}' +
    '.bd-icon:hover{border-color:#fff;background:#222}' +
    '.bd-icon svg{display:inline-block;vertical-align:middle;width:22px;height:22px;fill:#fff}' +
    '.bd-icon-space{border-style:solid;background:#000;cursor:default}' +
    '.bd-search-row{box-sizing:border-box;width:100%;max-width:1320px;margin:0 auto;padding:8px 12px;text-align:center;background:#000}' +
    '.bd-search-row .search-box{display:inline-block;vertical-align:middle;box-sizing:border-box;width:70%;max-width:760px;margin:2px 6px 2px 0;text-align:left}' +
    '.bd-search-row .reader-account-btn{display:inline-flex!important;vertical-align:middle;margin:2px 0}' +
    '@media (max-width:480px){.bd-search-row .search-box{width:100%;margin-right:0}}';
  (document.head || root).appendChild(style);

  var bar = null, homeLink = null, toolsBtn = null, menu = null, fontToggle = null, fontList = null;
  var open = false, fontOpen = false;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.appendChild(document.createTextNode(text));
    return e;
  }

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var ICON_PATHS = {
    youtube: 'M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z',
    x: 'M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.4 22H3.3l7.3-8.3L1.2 2h6.4l4.4 5.9L18.9 2zm-1.1 18.1h1.7L6.7 3.8H4.9l12.9 16.3z'
  };
  function iconSvg(name) {
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', ICON_PATHS[name]);
    svg.appendChild(path);
    return svg;
  }

  function build() {
    bar = el('nav', 'bd-topbar');
    bar.id = 'bd-topbar';
    bar.setAttribute('aria-label', 'Main pages');

    homeLink = el('a', 'bd-tab bd-home', HOME[1]);
    homeLink.href = HOME[2];
    homeLink.setAttribute('data-tab', HOME[0]);
    bar.appendChild(homeLink);

    toolsBtn = el('button', 'bd-tools-btn');
    toolsBtn.type = 'button';
    toolsBtn.id = 'bdToolsBtn';
    toolsBtn.setAttribute('aria-controls', 'bdToolsMenu');
    toolsBtn.setAttribute('aria-expanded', 'false');
    toolsBtn.appendChild(document.createTextNode('Tools '));
    var arrow = el('span', 'bd-tools-arrow', '\u25BE');
    arrow.setAttribute('aria-hidden', 'true');
    toolsBtn.appendChild(arrow);
    bar.appendChild(toolsBtn);

    menu = el('div', 'bd-tools-menu');
    menu.id = 'bdToolsMenu';
    menu.setAttribute('role', 'group');
    menu.setAttribute('aria-label', 'Tools');
    menu.hidden = true;

    for (var i = 0; i < MENU_PAGES.length; i++) {
      var a = el('a', 'bd-menu-link', MENU_PAGES[i][1]);
      a.href = MENU_PAGES[i][2];
      a.setAttribute('data-tab', MENU_PAGES[i][0]);
      menu.appendChild(a);
    }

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

    var coffee = el('a', 'bd-coffee', 'Buy me a coffee');
    coffee.href = COFFEE;
    coffee.target = '_blank';
    coffee.rel = 'noopener noreferrer';
    menu.appendChild(coffee);

    var row = el('div', 'bd-icon-row');
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'Outside links');
    for (var k = 0; k < ICONS.length; k++) {
      var ic = el('a', 'bd-icon bd-icon-' + ICONS[k][0]);
      ic.href = ICONS[k][2];
      ic.target = '_blank';
      ic.rel = 'noopener noreferrer';
      ic.setAttribute('aria-label', ICONS[k][1]);
      ic.title = ICONS[k][1];
      ic.appendChild(iconSvg(ICONS[k][0]));
      row.appendChild(ic);
    }
    for (var s = 0; s < EMPTY_SPACES; s++) {
      var sp = el('span', 'bd-icon-space');
      sp.setAttribute('aria-hidden', 'true');
      row.appendChild(sp);
    }
    menu.appendChild(row);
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

  function mark(node, on) {
    if (on) {
      if (node.className.indexOf('current') === -1) node.className += ' current';
      node.setAttribute('aria-current', 'page');
    } else {
      node.className = node.className.replace(/\s*current\b/, '');
      node.removeAttribute('aria-current');
    }
  }

  function paintCurrent() {
    if (!bar) return;
    var cur = currentPage();
    mark(homeLink, cur === 'home');
    var links = menu.querySelectorAll('.bd-menu-link');
    for (var i = 0; i < links.length; i++) mark(links[i], links[i].getAttribute('data-tab') === cur);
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
    paintCurrent();
    paintFont();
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
  function syncFont() { applyFont(savedFont()); paintFont(); }
  window.addEventListener('storage', function (event) {
    if (event.key === KEY || event.key === null) syncFont();
  });
  window.addEventListener('pageshow', function () { syncFont(); });

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(function () { scheduled = false; ensure(); }, 0);
  }
  function start() {
    ensure();
    new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener('popstate', schedule);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
