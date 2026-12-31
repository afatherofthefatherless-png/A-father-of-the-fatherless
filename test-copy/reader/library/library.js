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
    function setFolder(button, open) {
      button.setAttribute('aria-expanded', String(open));
      document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
    }
    list(document.querySelectorAll('.tree-toggle')).forEach(function (button) {
      button.addEventListener('click', function () {
        setFolder(button, button.getAttribute('aria-expanded') !== 'true');
      });
    });

    var form = document.getElementById('library-top-search-form');
    if (!form) return;
    var input = document.getElementById('library-top-search');
    var deepStarted = false;
    var deepPending = 0;
    var shelves = list(document.querySelectorAll('.tree'));
    var empty = document.getElementById('emptyState');
    var status = document.getElementById('searchStatus');
    var wasSearching = false;

    shelves.forEach(function (shelf) {
      list(shelf.querySelectorAll('.tree-item')).forEach(function (card) {
        card._fields = list(card.querySelectorAll('.tree-label')).map(function (element) {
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
        list(shelf.querySelectorAll('.tree-item')).forEach(function (card) {
          var visible = !query || (!!card._deep && card._deep.indexOf(query) !== -1) || card._fields.some(function (field) {
            return normalise(field.text).indexOf(query) !== -1;
          });
          card.hidden = !visible;
          if (visible) count++;
          card._fields.forEach(function (field) { highlight(field, query); });
        });
        list(shelf.querySelectorAll('.tree-group')).forEach(function (group) {
          group.hidden = !list(group.querySelectorAll('.tree-item')).some(function (item) { return !item.hidden; });
        });
        var rows = list(shelf.querySelectorAll('.tree-group>.tree-group-inner,.tree-item'));
        rows.forEach(function (row) { row.classList.remove('tree-last'); });
        var shown = rows.filter(function (row) { return !row.hidden; });
        if (shown.length) shown[shown.length - 1].classList.add('tree-last');
        var toggle = shelf.querySelector('.tree-toggle');
        if (toggle) {
          if (query && !wasSearching) {
            shelf._wasOpen = toggle.getAttribute('aria-expanded') === 'true';
            setFolder(toggle, true);
          } else if (!query && wasSearching) {
            setFolder(toggle, shelf._wasOpen !== false);
          }
        }
        shelf.hidden = count === 0;
        total += count;
      });
      wasSearching = !!query;
      empty.hidden = total !== 0;
      if (deepPending && total === 0 && query) {
        empty.hidden = true;
        status.textContent = 'Searching…';
        return;
      }
      status.textContent = total === 0
        ? 'We found nothing for that search. Try another word or clear the search.'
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
        if (/(^|\/)(old-friends|grammar)\.html$/.test(url)) {
          list(main.querySelectorAll('#skeat-word-cards a[href],a.related-deck[href]')).forEach(function (link) {
            var target = link.getAttribute('href');
            tasks.push(get(target).then(function (child) {
              return Promise.all(mainText(child, target, card));
            }));
          });
        }
        if (/(^|\/)further-reading\.html$/.test(url)) {
          list(main.querySelectorAll('.tree-related a[href="sources.html"]')).forEach(function (link) {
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
        list(shelf.querySelectorAll('.tree-item')).forEach(function (card) {
          var link = card.querySelector('a.tree-row[href]');
          if (!link) return;
          var url = link.getAttribute('href');
          if (/^https?:/.test(url)) return;
          card._deep = '';
          all.push(get(url).then(function (text) {
            return Promise.all(mainText(text, url, card));
          }).catch(function () {
            return null;
          }));
        });
      });
      deepPending = 1;
      Promise.all(all).then(function () {
        deepPending = 0;
        apply();
      });
    }

    function update() {
      if (input.value.trim()) loadDeepSearch();
      apply();
    }
    function clearSearch() {
      input.value = '';
      apply();
    }
    input.addEventListener('input', update);
    input.addEventListener('search', update);
    input.addEventListener('focus', loadDeepSearch);
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      update();
    });
    input.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' || event.key === 'Esc') clearSearch();
    });
    window.addEventListener('pageshow', function (event) {
      if (event.persisted) clearSearch();
      else apply();
    });
    apply();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
