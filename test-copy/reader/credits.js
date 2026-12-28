/* Live reader credits (from streak-test, commit 026f09e): first line of glory, Armorer moved into the Credits
   block (reworded, name and link kept), Freepik line removed, licence noted.
   The live reader script rebuilds the footer, so this reapplies after render.
   24 Dec 2026: Robin's two closing lines added after the King James line (homepage Credits only), and the
   check now compares contents so the app's redraw cannot leave only the King James line.
   28 Dec 2026: Robin's approved Credits wording, boxed email button and Psalm 68:5 (homepage only). */
(function () {
  'use strict';

  var MARK = 'bd-credits-v1';
  var LICENSE_HREF = '/A-father-of-the-fatherless/test-copy/reader/LICENSE-ARMORER.txt';
  var ARMORER_HREF = 'https://armorer.io';

  function kjvLine() {
    return 'King James Bible text is from the Biblia Dyslexia verified repository. Public Domain.';
  }

  function creditsHTML() {
    return '<h2>Credits</h2>' +
      '<p>All credit and glory to our Lord and Saviour Jesus Christ.</p>' +
      '<p>Based on <a href="' + ARMORER_HREF + '">Armorer</a> by Jon Winsley, under <a href="' + LICENSE_HREF + '">CGL 1.0</a>.</p>' +
      '<p>' + kjvLine() + '</p>' +
      '<p>We do our best to check our sources and we share our work. Spot a mistake? Email us <span class="credits-email-group"><a class="credits-email" href="mailto:afatherofthefatherless@gmail.com">here</a>,</span> and we will look together.</p>' +
      '<blockquote class="credits-verse"><p>"A father of the fatherless, and a judge of the widows, is God in his holy habitation." <cite>Psalm 68:5</cite></p></blockquote>';
  }

  function apply() {
    var footer = document.querySelector('footer.home-footer');
    if (footer) {
      var block = footer.querySelector(':scope > div') || footer.querySelector('div');
      /* The reader app redraws this block with its own single King James line and keeps the
         data-bd-credits mark from the saved page, so checking the mark alone left only that line.
         Compare the contents instead, and put the full Credits back whenever they differ. */
      if (block && (block.getAttribute('data-bd-credits') !== MARK || block.innerHTML !== creditsHTML())) {
        if (block.innerHTML !== creditsHTML()) block.innerHTML = creditsHTML();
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
