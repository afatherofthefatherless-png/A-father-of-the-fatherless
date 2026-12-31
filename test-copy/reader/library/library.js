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
    var topInput = document.getElementById('library-top-search');
    var topForm = document.getElementById('library-top-search-form');
    var deepStarted = false;
    var deepPending = 0;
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
          var visible = !query || (!!card._deep && card._deep.indexOf(query) !== -1) || card._fields.some(function (field) {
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
      if (deepPending && total === 0 && query) {
        empty.hidden = true;
        status.textContent = 'Searching…';
        return;
      }
      status.textContent = total === 0
        ? 'We found nothing for that search. Try another word or close Search.'
        : total + (total === 1 ? ' item found.' : ' items found.');
    }

    function loadDeepSearch() {
      if (deepStarted || !window.fetch || !window.DOMParser) return;
      deepStarted = true;
      var cache = {};
      function get(url) {
        var href = new URL(url, window.location.href).href;
        if (!cache[href]) {
          cache[href] = window.fetch(href).then(function (response) {
            if (!response.ok) throw new Error('Could not load ' + href);
            return response.text();
          });
        }
        return cache[href];
      }
      function mainText(text, url, card) {
        var doc = new DOMParser().parseFromString(text, 'text/html');
        var main = doc.querySelector('main');
        if (!main) return [];
        list(main.querySelectorAll('script,style,.mini-back,.back')).forEach(function (node) {
          if (node.parentNode) node.parentNode.removeChild(node);
        });
        card._deep += ' ' + normalise(main.textContent || '');
        var tasks = [];
        var decks = {
          'grammar': 'mini/grammar.json?v=82',
          'root-patterns': 'mini/root-patterns.json?v=82',
          'etymology': 'mini/etymology.json?v=82',
          'research': 'mini/the-singing-religion.md',
          'sources': 'mini/sources.json?v=9'
        };
        var kind = doc.body.getAttribute('data-mini-page');
        if (kind && decks[kind]) {
          tasks.push(get(decks[kind]).then(function (data) {
            var words = [];
            function collect(value, key) {
              if (typeof value === 'string') {
                if (!/^(id|deck_id|url|source|file|src|image|audio)$/.test(key || '')) words.push(value);
              } else if (Array.isArray(value)) {
                value.forEach(function (item) { collect(item, key); });
              } else if (value && typeof value === 'object') {
                Object.keys(value).forEach(function (k) {
                  if (k !== 'sources' && k !== 'disclaimer') collect(value[k], k);
                });
              }
            }
            if (/\.md$/.test(decks[kind])) card._deep += ' ' + normalise(data);
            else {
              collect(JSON.parse(data), '');
              card._deep += ' ' + normalise(words.join(' '));
            }
          }));
        }
        if (/(^|\/)old-friends\.html$/.test(url)) {
          list(main.querySelectorAll('#skeat-word-cards a[href]')).forEach(function (link) {
            var target = link.getAttribute('href');
            tasks.push(get(target).then(function (child) {
              return Promise.all(mainText(child, target, card));
            }));
          });
        }
        return tasks;
      }
      var all = [];
      shelves.forEach(function (shelf) {
        list(shelf.querySelectorAll('.card')).forEach(function (card) {
          var link = card.querySelector('a.card-action[href]');
          if (!link) return;
          var url = link.getAttribute('href');
          card._deep = '';
          all.push(get(url).then(function (text) {
            return Promise.all(mainText(text, url, card));
          }).catch(function () {
            card._deepFailed = true;
          }));
        });
      });
      deepPending = 1;
      Promise.all(all).then(function () {
        deepPending = 0;
        apply();
      });
    }

    function setSearchOpen(value, restoreFocus) {
      isOpen = value;
      form.hidden = !value;
      toggle.setAttribute('aria-expanded', String(value));
      if (value) {
        input.focus();
      } else {
        input.value = '';
        if (topInput) topInput.value = '';
        apply();
        if (restoreFocus) toggle.focus();
      }
    }

    toggle.addEventListener('click', function () { setSearchOpen(!isOpen, false); });
    function syncFrom(source) {
      if (source === topInput) input.value = topInput.value;
      else if (topInput) topInput.value = input.value;
      if (input.value.trim()) loadDeepSearch();
      apply();
    }
    input.addEventListener('input', function () { syncFrom(input); });
    input.addEventListener('search', function () { syncFrom(input); });
    input.addEventListener('focus', loadDeepSearch);
    if (topInput && topForm) {
      ['input', 'search'].forEach(function (type) {
        topInput.addEventListener(type, function () { syncFrom(topInput); });
      });
      topInput.addEventListener('focus', loadDeepSearch);
      topForm.addEventListener('submit', function (event) {
        event.preventDefault();
        syncFrom(topInput);
      });
      topInput.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' || event.key === 'Esc') {
          topInput.value = '';
          syncFrom(topInput);
          setSearchOpen(false, false);
        }
      });
    }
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
