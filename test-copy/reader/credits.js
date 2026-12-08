/* Live reader credits (from streak-test, commit 026f09e): first line of glory, Armorer moved into the Credits
   block (reworded, name and link kept), Freepik line removed, licence noted.
   The live reader script rebuilds the footer, so this reapplies after render. */
(function () {
  'use strict';

  var MARK = 'bd-credits-v1';
  var LICENSE_HREF = '/A-father-of-the-fatherless/test-copy/reader/LICENSE-ARMORER.txt';
  var ARMORER_HREF = 'https://armorer.io';

  function kjvLine() {
    return 'King James Version text from the Biblia Dyslexia verified repository. Public domain.';
  }

  function creditsHTML() {
    return '<h2>Credits</h2>' +
      '<p>All credit and glory goes to our Lord and Saviour Jesus Christ.</p>' +
      '<p>This is based on <a href="' + ARMORER_HREF + '">Armorer</a> by Jon Winsley. Used under the <a href="' + LICENSE_HREF + '">Common Grace License 1.0</a>.</p>' +
      '<p>' + kjvLine() + '</p>';
  }

  function apply() {
    var footer = document.querySelector('footer.home-footer');
    if (footer) {
      var block = footer.querySelector(':scope > div') || footer.querySelector('div');
      if (block && block.getAttribute('data-bd-credits') !== MARK) {
        block.innerHTML = creditsHTML();
        block.setAttribute('data-bd-credits', MARK);
      }
      /* Remove any leftover Freepik / Flaticon credit. */
      Array.prototype.forEach.call(footer.querySelectorAll('a'), function (a) {
        var href = a.getAttribute('href') || '';
        var text = a.textContent || '';
        if (/flaticon|freepik/i.test(href + ' ' + text)) a.remove();
      });
    }
    var attr = document.querySelector('p.app-attribution');
    if (attr) attr.remove();
  }

  var mo = new MutationObserver(function () { apply(); });
  function start() {
    apply();
    mo.observe(document.documentElement, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
