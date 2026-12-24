/* Transparency note (Robin, 24 Dec 2026).
   The reader locks html/body scrolling (overflow:hidden), so a note left at the end of <body>
   cannot be seen. This moves the note into the page's own scrolling area, at the bottom:
   - chapter pages: inside .reader, just before the tall .reader-end-space
   - home, book and error pages: at the end of #site-content
   - Reading Tracker (page scrolls normally): left at the end of <body>
   The reader redraws its views when moving between pages, so the note is put back after each redraw. */
(function () {
  'use strict';
  var ID = 'site-transparency-note';
  var TEXT = 'We do our best to get it right. We check our sources and we share our findings. If we have made an error, please point out where, so we might investigate together.';
  var TEXT2 = 'All glory to God the most high our Lord and Saviour Jesus Christ.';

  function note() {
    var n = document.getElementById(ID);
    if (!n) {
      n = document.createElement('footer');
      n.id = ID;
      n.className = 'site-transparency-note';
      var p = document.createElement('p');
      p.textContent = TEXT;
      n.appendChild(p);
      var p2 = document.createElement('p');
      p2.textContent = TEXT2;
      n.appendChild(p2);
    }
    return n;
  }

  function place() {
    var content = document.getElementById('site-content');
    if (!content) return; /* Tracker and any page that scrolls normally: leave it at the end of <body>. */
    var n = note();
    var reader = content.querySelector('.reader');
    if (reader) {
      var end = reader.querySelector(':scope > .reader-end-space');
      if (end) {
        if (n.parentNode !== reader || n.nextSibling !== end) reader.insertBefore(n, end);
      } else if (n.parentNode !== reader || n.nextSibling !== null) {
        reader.appendChild(n);
      }
      return;
    }
    if (n.parentNode !== content || n.nextSibling !== null) content.appendChild(n);
  }

  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    setTimeout(function () { queued = false; place(); }, 0);
  }

  function start() {
    place();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
