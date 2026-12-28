(function () {
  'use strict';
  /* Biblia Dyslexia — ONE shared site-wide Tools ∨ menu with the collapsible Font ▾ sub-menu.
     Loaded by Home, Bible Reader chapters, Reading Tracker (via assets/reading-progress.js),
     Pronunciation and every Library page. Any new page joins by loading this one file. */
  var script = document.currentScript;
  var readerBase = new URL('./', script.src);
  var siteBase = new URL('../../', readerBase);
  var root = document.documentElement;

  /* ---- Font choice: one localStorage key shared by every section ---- */
  var KEY = 'bd-font';
  var FONTS = [
    ['opendyslexic', 'OpenDyslexic'],
    ['atkinson', 'Atkinson Hyperlegible'],
    ['comic-neue', 'Comic Neue'],
    ['lexend', 'Lexend']
  ];
  function valid(font) { return FONTS.some(function (f) { return f[0] === font; }); }
  function savedFont() {
    try {
      var value = localStorage.getItem(KEY);
      return valid(value) ? value : 'opendyslexic';
    } catch (error) { return 'opendyslexic'; }
  }
  function applyFont(font) { root.setAttribute('data-font', font); }
  applyFont(savedFont());

  function relative(target) {
    var from = location.pathname.split('/').filter(Boolean);
    if (from.length && !location.pathname.endsWith('/')) from.pop();
    var to = target.pathname.split('/').filter(Boolean);
    var common = 0;
    while (common < from.length && common < to.length && from[common] === to[common]) common++;
    var parts = [];
    for (var i = common; i < from.length; i++) parts.push('..');
    parts = parts.concat(to.slice(common));
    var result = parts.join('/');
    if (!result) return './';
    return result + '/';
  }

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
  Object.keys(stacks).forEach(function (key) {
    var sel = 'html[data-font="' + key + '"] ';
    fontCss += sel + 'body,' + sel + 'body button,' + sel + 'body input,' + sel + 'body select,' + sel + 'body textarea{' +
      'font-family:' + stacks[key] + '!important}';
    fontCss += pinned.map(function (p) { return sel + p; }).join(',') + '{font-family:' + stacks[key] + '!important}';
  });

  var style = document.createElement('style');
  style.id = 'bd-tools-style';
  style.textContent =
    '@font-face{font-family:"Atkinson Hyperlegible Next";src:url("' + fontDir + 'atkinson-hyperlegible-next.woff2") format("woff2");font-weight:200 800;font-style:normal;font-display:swap}' +
    '@font-face{font-family:"Lexend";src:url("' + fontDir + 'lexend.woff2") format("woff2");font-weight:100 900;font-style:normal;font-display:swap}' +
    '@font-face{font-family:"Comic Neue";src:url("' + fontDir + 'comic-neue-400.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}' +
    '@font-face{font-family:"Comic Neue";src:url("' + fontDir + 'comic-neue-700.woff2") format("woff2");font-weight:700;font-style:normal;font-display:swap}' +
    fontCss +
    '.app-header,header.top,header.site-header,header.site-head{position:relative}' +
    'header.top{position:sticky}' +
    '.site-head .home-nav.bd-tools-host{display:flex;align-items:center;gap:8px;flex-wrap:wrap}' +
    '#toolsBtn{display:inline-flex;align-items:center;justify-content:center;gap:6px;box-sizing:border-box;min-height:48px;min-width:48px;margin:0;padding:4px 12px;border:2px solid #fff;border-radius:6px;background:#000;color:#fff;font:400 16px/1.3 "OpenDyslexic",system-ui,sans-serif;white-space:nowrap;cursor:pointer;flex:0 0 auto;touch-action:manipulation}' +
    '#toolsBtn[aria-expanded="true"]{background:#222}' +
    '#toolsMenu{position:absolute;z-index:100;top:calc(100% + 6px);right:12px;box-sizing:border-box;width:max-content;max-width:calc(100% - 24px);max-height:calc(100dvh - 160px);overflow:auto;padding:10px;background:#000;color:#fff;border:2px solid #fff;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.65);font:400 16px/1.4 "OpenDyslexic",system-ui,sans-serif;text-align:left;letter-spacing:.02em}' +
    'header.site-head #toolsMenu{left:24px;right:auto}' +
    '#toolsMenu[hidden],#toolsFontList[hidden]{display:none!important}' +
    '#toolsMenu .tc-tools-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 0 8px 6px;margin-bottom:8px;border-bottom:1px solid #555;font-weight:700}' +
    '#toolsMenu .tc-tools-close{box-sizing:border-box;min-height:44px;min-width:64px;margin:0;padding:4px 12px;border:1px solid #fff;border-radius:6px;background:#000;color:#fff;font:400 15px/1.3 "OpenDyslexic",system-ui,sans-serif;cursor:pointer}' +
    '#toolsMenu ul{list-style:none;display:flex;flex-direction:column;align-items:flex-start;gap:6px;margin:0;padding:0}' +
    '#toolsMenu li{margin:0;padding:0;max-width:100%}' +
    '#toolsMenu a,#toolsMenu .tc-font-toggle,#toolsMenu .tc-font-choice{display:flex;align-items:center;justify-content:flex-start;gap:6px;box-sizing:border-box;width:auto;max-width:100%;min-height:46px;min-width:44px;margin:0;padding:4px 12px;border:1px solid #666;border-radius:6px;background:#111;color:#fff;text-decoration:none;font:400 16px/1.4 "OpenDyslexic",system-ui,sans-serif;text-align:left;cursor:pointer;touch-action:manipulation}' +
    '#toolsMenu a:hover,#toolsMenu a[aria-current="page"],#toolsMenu .tc-font-toggle:hover,#toolsMenu .tc-font-choice:hover{border-color:#fff;background:#222}' +
    '#toolsMenu a[aria-current="page"]{font-weight:700}' +
    '#toolsMenu li.tc-font-section{align-self:stretch;margin-top:4px;padding-top:8px;border-top:1px solid #555}' +
    '#toolsMenu .tc-font-toggle{width:100%;justify-content:space-between;gap:14px}' +
    '#toolsMenu .tc-font-toggle[aria-expanded="true"]{border-color:#fff;background:#222}' +
    '#toolsMenu .tc-font-list{display:flex;flex-direction:column;align-items:flex-start;gap:6px;margin:6px 0 0 12px;padding:0 0 0 10px;border-left:2px solid #555}' +
    '#toolsMenu .tc-font-choice{justify-content:space-between;gap:12px;background:#000}' +
    '#toolsMenu .tc-font-choice[aria-pressed="true"]{background:#fff;color:#000;border-color:#fff;font-weight:700}' +
    '#toolsMenu .tc-font-tick{visibility:hidden;font-weight:700}' +
    '#toolsMenu .tc-font-choice[aria-pressed="true"] .tc-font-tick{visibility:visible}' +
    '#toolsMenu .tc-font-choice[data-set="atkinson"] span:first-child{font-family:"Atkinson Hyperlegible Next",sans-serif!important;font-size:18px}' +
    '#toolsMenu .tc-font-choice[data-set="comic-neue"] span:first-child{font-family:"Comic Neue",sans-serif!important;font-size:19px}' +
    '#toolsMenu .tc-font-choice[data-set="lexend"] span:first-child{font-family:"Lexend",sans-serif!important;font-size:17px}' +
    '#toolsMenu .tc-font-choice[data-set="opendyslexic"] span:first-child{font-family:"OpenDyslexic",sans-serif!important}' +
    '#toolsMenu .tc-storage-note{margin:6px 0 0 12px;max-width:240px;color:#ccc;font-size:14px}' +
    '#toolsBtn:focus-visible,#toolsMenu a:focus-visible,#toolsMenu button:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
    '.app-header .reader-header-tools{justify-self:end;gap:6px}' +
    '.app-header .reader-account-btn{min-height:48px;min-width:44px;padding:4px 12px;font-size:16px;width:auto}' +
    '@media(max-width:620px){#toolsBtn{padding:4px 10px}header.site-head #toolsMenu{left:14px}}';
  (document.head || root).appendChild(style);

  var button, panel, fontToggle, fontList, open = false, fontOpen = false;

  function setFontOpen(value) {
    fontOpen = value;
    if (fontList) fontList.hidden = !value;
    if (fontToggle) {
      fontToggle.setAttribute('aria-expanded', String(value));
      fontToggle.querySelector('.tc-font-arrow').textContent = value ? '▴' : '▾';
    }
  }

  function setOpen(value, restoreFocus) {
    open = value;
    if (panel) panel.hidden = !value;
    if (button) {
      button.setAttribute('aria-expanded', String(value));
      button.querySelector('.tc-tools-arrow').textContent = value ? '▴' : '▾';
    }
    if (!value) setFontOpen(false); /* next time Tools opens, Font starts closed */
    if (!value && restoreFocus && button) button.focus({preventScroll:true});
  }

  function paintFont() {
    if (!panel) return;
    var current = root.getAttribute('data-font');
    panel.querySelectorAll('.tc-font-choice').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-set') === current));
    });
  }

  function chooseFont(font) {
    if (!valid(font)) return;
    applyFont(font);
    var note = panel && panel.querySelector('.tc-storage-note');
    try {
      localStorage.setItem(KEY, font);
      if (note) { note.hidden = true; note.textContent = ''; }
    } catch (error) {
      if (note) {
        note.textContent = 'This browser could not save your font choice. It will apply until you leave this page.';
        note.hidden = false;
      }
    }
    paintFont();
  }

  function findHost() {
    var readerHeader = document.querySelector('.app-header');
    if (readerHeader) {
      var rh = readerHeader.querySelector('.reader-header-tools');
      return rh ? { header: readerHeader, host: rh } : null;
    }
    var trackerHeader = document.querySelector('header.top');
    if (trackerHeader) {
      var row = trackerHeader.querySelector('.row');
      return row ? { header: trackerHeader, host: row } : null;
    }
    var libHeader = document.querySelector('header.site-header');
    if (libHeader) {
      var actions = libHeader.querySelector('.header-actions');
      return actions ? { header: libHeader, host: actions } : null;
    }
    var pronHeader = document.querySelector('header.site-head');
    if (pronHeader) {
      var nav = pronHeader.querySelector('.home-nav');
      if (!nav) {
        nav = document.createElement('nav');
        nav.className = 'home-nav';
        pronHeader.insertBefore(nav, pronHeader.firstChild);
      }
      nav.classList.add('bd-tools-host');
      return { header: pronHeader, host: nav };
    }
    return null;
  }

  function ensure() {
    var place = findHost();
    if (!place) return;
    var header = place.header, host = place.host;
    if (button && button.parentNode === host && panel && panel.parentNode === header) return;

    /* Drop any older page-specific Tools markup so only this shared menu remains. */
    Array.prototype.forEach.call(document.querySelectorAll('#toolsBtn'), function (el) { if (el !== button) el.remove(); });
    Array.prototype.forEach.call(document.querySelectorAll('#toolsMenu'), function (el) { if (el !== panel) el.remove(); });
    if (button) button.remove();
    if (panel) panel.remove();

    button = document.createElement('button');
    button.type = 'button';
    button.id = 'toolsBtn';
    button.className = 'bd-tools-btn';
    button.setAttribute('aria-controls', 'toolsMenu');
    button.setAttribute('aria-expanded', String(open));
    button.innerHTML = 'Tools <span class="tc-tools-arrow" aria-hidden="true">' + (open ? '▴' : '▾') + '</span>';

    panel = document.createElement('nav');
    panel.id = 'toolsMenu';
    panel.setAttribute('aria-label', 'Tools');
    panel.hidden = !open;
    panel.innerHTML = '<div class="tc-tools-head"><span>Tools</span><button type="button" class="tc-tools-close" aria-label="Close Tools">Close</button></div><ul></ul>';
    var list = panel.querySelector('ul');
    var entries = [
      ['Bible reader', readerBase],
      ['Tracker', new URL('tracker/', readerBase)],
      ['Concordance', new URL('concordance-of-even/', siteBase)],
      ['Library', new URL('library/', readerBase)],
      ['Pronunciation Cards', new URL('pronunciation/', readerBase)]
    ];
    entries.forEach(function (entry) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = relative(entry[1]);
      a.textContent = entry[0];
      var current = location.pathname.replace(/index\.html$/, '');
      if (current === entry[1].pathname) {
        a.setAttribute('aria-current', 'page');
        var mark = document.createElement('span');
        mark.textContent = '✓';
        mark.setAttribute('aria-hidden', 'true');
        a.appendChild(mark);
      }
      a.addEventListener('click', function (event) {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        location.assign(a.href);
      });
      li.appendChild(a);
      list.appendChild(li);
    });

    /* Font ▾ — its own collapsible sub-dropdown at the bottom of Tools */
    var section = document.createElement('li');
    section.className = 'tc-font-section';
    fontToggle = document.createElement('button');
    fontToggle.type = 'button';
    fontToggle.className = 'tc-font-toggle';
    fontToggle.id = 'toolsFontBtn';
    fontToggle.setAttribute('aria-controls', 'toolsFontList');
    fontToggle.innerHTML = '<span>Font</span><span class="tc-font-arrow" aria-hidden="true">▾</span>';
    fontList = document.createElement('div');
    fontList.className = 'tc-font-list';
    fontList.id = 'toolsFontList';
    fontList.setAttribute('role', 'group');
    fontList.setAttribute('aria-label', 'Font');
    FONTS.forEach(function (f) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tc-font-choice';
      b.setAttribute('data-set', f[0]);
      b.innerHTML = '<span></span><span class="tc-font-tick" aria-hidden="true">✓</span>';
      b.firstChild.textContent = f[1];
      b.addEventListener('click', function () { chooseFont(f[0]); });
      fontList.appendChild(b);
    });
    var note = document.createElement('p');
    note.className = 'tc-storage-note';
    note.setAttribute('role', 'status');
    note.hidden = true;
    section.appendChild(fontToggle);
    section.appendChild(fontList);
    section.appendChild(note);
    list.appendChild(section);
    fontToggle.addEventListener('click', function () { setFontOpen(!fontOpen); });
    setFontOpen(open && fontOpen);
    paintFont();

    button.addEventListener('click', function () { setOpen(!open, false); });
    panel.querySelector('.tc-tools-close').addEventListener('click', function () { setOpen(false, true); });
    host.appendChild(button);
    header.appendChild(panel);
  }

  document.addEventListener('click', function (event) {
    if (open && panel && button && !panel.contains(event.target) && !button.contains(event.target)) setOpen(false, false);
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false, true);
    } else if (event.key === 'ArrowDown' && event.target === button) {
      event.preventDefault();
      setOpen(true, false);
      panel.querySelector('a').focus({preventScroll:true});
    }
  });
  function syncFont() { applyFont(savedFont()); paintFont(); }
  window.addEventListener('storage', function (event) {
    if (event.key === KEY || event.key === null) syncFont();
  });
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) syncFont();
  });

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () { scheduled = false; ensure(); });
  }
  function start() {
    ensure();
    new MutationObserver(schedule).observe(document.documentElement, {childList:true,subtree:true});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
