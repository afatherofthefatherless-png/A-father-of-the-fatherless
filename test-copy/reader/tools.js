(function () {
  'use strict';
  var script = document.currentScript;
  var readerBase = new URL('./', script.src);
  var siteBase = new URL('../../', readerBase);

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

  var style = document.createElement('style');
  style.textContent =
    '.app-header,header.top{position:relative}' +
    'header.top{position:sticky}' +
    '#toolsBtn{display:inline-flex;align-items:center;justify-content:center;gap:6px;box-sizing:border-box;min-height:48px;min-width:48px;margin:0;padding:4px 12px;border:2px solid #fff;border-radius:6px;background:#000;color:#fff;font:400 16px/1.3 "OpenDyslexic",system-ui,sans-serif;white-space:nowrap;cursor:pointer;flex:0 0 auto;touch-action:manipulation}' +
    '#toolsBtn[aria-expanded="true"]{background:#222}' +
    '#toolsMenu{position:absolute;z-index:100;top:calc(100% + 6px);right:12px;box-sizing:border-box;width:max-content;max-width:calc(100% - 24px);max-height:calc(100dvh - 160px);overflow:auto;padding:10px;background:#000;color:#fff;border:2px solid #fff;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.65);font:400 16px/1.4 "OpenDyslexic",system-ui,sans-serif;text-align:left;letter-spacing:.02em}' +
    '#toolsMenu[hidden]{display:none!important}' +
    '#toolsMenu .tc-tools-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 0 8px 6px;margin-bottom:8px;border-bottom:1px solid #555;font-weight:700}' +
    '#toolsMenu .tc-tools-close{box-sizing:border-box;min-height:44px;min-width:64px;margin:0;padding:4px 12px;border:1px solid #fff;border-radius:6px;background:#000;color:#fff;font:400 15px/1.3 "OpenDyslexic",system-ui,sans-serif;cursor:pointer}' +
    '#toolsMenu ul{list-style:none;display:grid;gap:6px;margin:0;padding:0}' +
    '#toolsMenu li{margin:0;padding:0}' +
    '#toolsMenu a{display:flex;align-items:center;justify-content:space-between;gap:8px;box-sizing:border-box;min-height:48px;padding:6px 12px;border:1px solid #666;border-radius:6px;background:#111;color:#fff;text-decoration:none;font:400 16px/1.4 "OpenDyslexic",system-ui,sans-serif}' +
    '#toolsMenu a:hover,#toolsMenu a[aria-current="page"]{border-color:#fff;background:#222}' +
    '#toolsMenu a[aria-current="page"]{font-weight:700}' +
    '#toolsBtn:focus-visible,#toolsMenu a:focus-visible,#toolsMenu button:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
    '#toolsMenu ul{display:flex;flex-direction:column;align-items:flex-start;gap:6px}' +
    '#toolsMenu a{width:auto;max-width:100%;min-height:46px;padding:4px 12px;justify-content:flex-start;gap:6px}' +
    '.app-header .reader-header-tools{justify-self:end;gap:6px}' +
    '.app-header .reader-account-btn{min-height:48px;min-width:44px;padding:4px 12px;font-size:16px;width:auto}' +
    '@media(max-width:620px){#toolsBtn{padding:4px 10px}}';
  document.head.appendChild(style);

  var button, panel, open = false;

  function setOpen(value, restoreFocus) {
    open = value;
    if (panel) panel.hidden = !value;
    if (button) {
      button.setAttribute('aria-expanded', String(value));
      button.querySelector('.tc-tools-arrow').textContent = value ? '▴' : '▾';
    }
    if (!value && restoreFocus && button) button.focus({preventScroll:true});
  }

  function ensure() {
    var readerHeader = document.querySelector('.app-header');
    var trackerHeader = document.querySelector('header.top');
    var header = readerHeader || trackerHeader;
    if (!header) return;
    var host = readerHeader ? readerHeader.querySelector('.reader-header-tools') : trackerHeader.querySelector('.row');
    if (!host) return;
    if (button && button.parentNode === host && panel && panel.parentNode === header) return;

    if (button) button.remove();
    if (panel) panel.remove();

    button = document.createElement('button');
    button.type = 'button';
    button.id = 'toolsBtn';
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
      ['Library', new URL('library-test/', siteBase)],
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
    button.addEventListener('click', function () { setOpen(!open, false); });
    panel.querySelector('.tc-tools-close').addEventListener('click', function () { setOpen(false, true); });
    host.appendChild(button);
    header.appendChild(panel);
  }

  document.addEventListener('click', function (event) {
    if (open && !panel.contains(event.target) && !button.contains(event.target)) setOpen(false, false);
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
