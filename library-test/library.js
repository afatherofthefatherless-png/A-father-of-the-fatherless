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

  function init() {
    var toolsButton = document.getElementById('toolsBtn');
    var toolsMenu = document.getElementById('toolsMenu');
    var fontButtons = Array.from(toolsMenu.querySelectorAll('[data-set]'));
    var storageNote = document.getElementById('storageNote');

    function setTools(open, restoreFocus) {
      toolsMenu.hidden = !open;
      toolsButton.setAttribute('aria-expanded', String(open));
      if (!open && restoreFocus) toolsButton.focus({preventScroll:true});
    }
    function paintFont() {
      var current = root.getAttribute('data-font');
      fontButtons.forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.getAttribute('data-set') === current));
      });
    }
    toolsButton.addEventListener('click', function () {
      setTools(toolsMenu.hidden, false);
    });
    document.getElementById('toolsClose').addEventListener('click', function () {
      setTools(false, true);
    });
    fontButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        var font = button.getAttribute('data-set');
        if (!valid(font)) return;
        root.setAttribute('data-font', font);
        try {
          localStorage.setItem(KEY, font);
          storageNote.hidden = true;
          storageNote.textContent = '';
        } catch (error) {
          storageNote.textContent = 'This browser could not save your font choice. It will apply until you leave this page.';
          storageNote.hidden = false;
        }
        paintFont();
      });
    });
    document.addEventListener('click', function (event) {
      if (!toolsMenu.hidden && !toolsMenu.contains(event.target) && !toolsButton.contains(event.target)) {
        setTools(false, false);
      }
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !toolsMenu.hidden) {
        event.preventDefault();
        setTools(false, true);
      } else if (event.key === 'ArrowDown' && event.target === toolsButton) {
        event.preventDefault();
        setTools(true, false);
        toolsMenu.querySelector('a').focus();
      }
    });
    function syncFont() {
      root.setAttribute('data-font', savedFont());
      paintFont();
    }
    window.addEventListener('storage', function (event) {
      if (event.key === KEY || event.key === null) syncFont();
    });
    window.addEventListener('pageshow', function (event) {
      if (event.persisted) syncFont();
    });
    paintFont();

    var supportButton = document.getElementById('supportButton');
    var supportNote = document.getElementById('supportNote');
    supportButton.addEventListener('click', function () {
      supportNote.textContent = 'Mockup note: the Buy Me a Coffee link will be added once Robin confirms the address.';
    });

    document.querySelectorAll('button.card-action').forEach(function (button) {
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
    var clear = document.getElementById('clearSearch');
    var filters = Array.from(document.querySelectorAll('[data-filter]'));
    var shelves = Array.from(document.querySelectorAll('.shelf'));
    var empty = document.getElementById('emptyState');
    var status = document.getElementById('searchStatus');
    var selected = 'All';

    shelves.forEach(function (shelf) {
      shelf.querySelectorAll('.card').forEach(function (card) {
        card._fields = Array.from(card.querySelectorAll('h3, .blurb, .tags li')).map(function (element) {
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
        shelf.querySelectorAll('.card').forEach(function (card) {
          var tags = card.getAttribute('data-tags').split('|');
          var matchesText = !query || card._fields.some(function (field) {
            return normalise(field.text).indexOf(query) !== -1;
          });
          var visible = matchesText && (selected === 'All' || tags.indexOf(selected) !== -1);
          card.hidden = !visible;
          if (visible) count++;
          card._fields.forEach(function (field) { highlight(field, query); });
        });
        shelf.hidden = count === 0;
        total += count;
      });
      empty.hidden = total !== 0;
      filters.forEach(function (button) {
        var active = button.getAttribute('data-filter') === selected;
        button.setAttribute('aria-pressed', String(active));
        var existing = button.querySelector('.tick');
        if (existing) existing.remove();
        if (active) {
          var ns = 'http://www.w3.org/2000/svg';
          var svg = document.createElementNS(ns, 'svg');
          svg.setAttribute('class', 'tick');
          svg.setAttribute('viewBox', '0 0 24 24');
          svg.setAttribute('fill', 'none');
          svg.setAttribute('stroke', 'currentColor');
          svg.setAttribute('stroke-width', '3.5');
          svg.setAttribute('stroke-linecap', 'round');
          svg.setAttribute('stroke-linejoin', 'round');
          svg.setAttribute('aria-hidden', 'true');
          var path = document.createElementNS(ns, 'path');
          path.setAttribute('d', 'M4 12.5l5 5L20 6');
          svg.appendChild(path);
          button.prepend(svg);
        }
      });
      status.textContent = total === 0
        ? 'We found nothing for that search. Try another word or clear your search.'
        : total + (total === 1 ? ' item found.' : ' items found.');
    }

    function reset() {
      input.value = '';
      selected = 'All';
      apply();
    }
    input.addEventListener('input', apply);
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      apply();
    });
    clear.addEventListener('click', function () {
      reset();
      input.focus();
    });
    filters.forEach(function (button) {
      button.addEventListener('click', function () {
        selected = button.getAttribute('data-filter');
        apply();
      });
    });
    document.querySelectorAll('.jump a').forEach(function (link) {
      link.addEventListener('click', function () {
        var shelf = document.getElementById(link.getAttribute('href').slice(1));
        if (shelf && shelf.hidden) reset();
      });
    });
    apply();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
