(function () {
  'use strict';
  var KEY = 'bd-font';
  var FONTS = ['opendyslexic', 'atkinson', 'comic-neue', 'lexend'];
  var root = document.documentElement;

  function valid(font) { return FONTS.indexOf(font) !== -1; }
  function savedFont() {
    try {
      var value = localStorage.getItem(KEY);
      return valid(value) ? value : 'opendyslexic';
    } catch (error) {
      return 'opendyslexic';
    }
  }
  root.setAttribute('data-font', savedFont());

  function list(nodes) { return Array.prototype.slice.call(nodes); }

  function init() {
    /* Tools and Font are run by the shared site-wide ../tools.js. */
    list(document.querySelectorAll('button.card-action')).forEach(function (button) {
      button.addEventListener('click', function () {
        var notice = document.getElementById(button.getAttribute('aria-controls'));
        var open = button.getAttribute('aria-expanded') !== 'true';
        button.setAttribute('aria-expanded', String(open));
        notice.hidden = !open;
        notice.textContent = open ? 'This is a preview. This study page is not included in the mockup.' : '';
      });
    });

    var form = document.getElementById('searchForm');
    if (!form) return;
    var input = document.getElementById('library-search');
    var toggle = document.getElementById('librarySearchBtn');
    var shelves = list(document.querySelectorAll('.shelf'));
    var empty = document.getElementById('emptyState');
    var status = document.getElementById('searchStatus');
    var isOpen = false;

    shelves.forEach(function (shelf) {
      list(shelf.querySelectorAll('.card')).forEach(function (card) {
        card._fields = list(card.querySelectorAll('h3, .blurb, .tags li')).map(function (element) {
          return { element: element, text: element.textContent };
        });
      });
    });

    function normalise(text) {
      return text.toLowerCase().replace(/[’‘]/g, "'");
    }

    function highlight(field, query) {
      var text = field.text;
      var element = field.element;
      element.textContent = '';
      if (!query) {
        element.textContent = text;
        return;
      }
      var lower = normalise(text);
      var start = 0;
      var index = lower.indexOf(query);
      while (index !== -1) {
        element.appendChild(document.createTextNode(text.slice(start, index)));
        var mark = document.createElement('mark');
        mark.className = 'hl';
        mark.textContent = text.slice(index, index + query.length);
        element.appendChild(mark);
        start = index + query.length;
        index = lower.indexOf(query, start);
      }
      element.appendChild(document.createTextNode(text.slice(start)));
    }

    function apply() {
      var query = normalise(input.value.trim());
      var total = 0;
      shelves.forEach(function (shelf) {
        var count = 0;
        list(shelf.querySelectorAll('.card')).forEach(function (card) {
          var visible = !query || card._fields.some(function (field) {
            return normalise(field.text).indexOf(query) !== -1;
          });
          card.hidden = !visible;
          if (visible) count++;
          card._fields.forEach(function (field) { highlight(field, query); });
        });
        shelf.hidden = count === 0;
        total += count;
      });
      empty.hidden = total !== 0;
      status.textContent = total === 0
        ? 'We found nothing for that search. Try another word or close Search.'
        : total + (total === 1 ? ' item found.' : ' items found.');
    }

    function setSearchOpen(value, restoreFocus) {
      isOpen = value;
      form.hidden = !value;
      toggle.setAttribute('aria-expanded', String(value));
      if (value) {
        input.focus();
      } else {
        input.value = '';
        apply();
        if (restoreFocus) toggle.focus();
      }
    }

    toggle.addEventListener('click', function () { setSearchOpen(!isOpen, false); });
    input.addEventListener('input', apply);
    input.addEventListener('search', apply);
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      apply();
    });
    document.addEventListener('keydown', function (event) {
      var key = event.key || event.keyCode;
      if ((key === 'Escape' || key === 'Esc' || key === 27) && isOpen) {
        var tools = document.getElementById('bdToolsMenu');
        if (tools && !tools.hidden) return;
        event.preventDefault();
        setSearchOpen(false, true);
      }
    });
    window.addEventListener('pageshow', function (event) {
      if (event.persisted) setSearchOpen(false, false);
      else apply();
    });
    list(document.querySelectorAll('.jump a')).forEach(function (link) {
      link.addEventListener('click', function () {
        var shelf = document.getElementById(link.getAttribute('href').slice(1));
        if (shelf && shelf.hidden) setSearchOpen(false, false);
      });
    });
    apply();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
