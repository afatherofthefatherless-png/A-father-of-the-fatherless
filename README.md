# A Father of the Fatherless (test side)

This repository is the test side of the Biblia Dyslexia project. It is served at:

https://afatherofthefatherless-png.github.io/A-father-of-the-fatherless/test-copy/reader/

## Folders

- `test-copy/` — the Test Copy: a mirror of the live site bibliadyslexia.com, and the sandbox where changes are tried and tested first.
  - `test-copy/reader/` — the Bible reader (homepage, book and chapter pages).
  - `test-copy/reader/tracker/` — the Reading Tracker, joined into the Test Copy.
  - `test-copy/reader/pronunciation/` — the Pronunciation Cards, joined into the Test Copy.
  - `test-copy/reader/library/` — the Library, joined into the Test Copy.
- `mini-study-test/` — the iPad mini study tablet test.
- `mini-reader/` — the iPad mini reader mirror.
- `psalm23/` — the Psalm 23 Rhythm Map.
- `concordance-of-even/` — the Concordance of Even page.
- `cross-refs/` — the Cross-References page.
- `js/red-letter.js`, `data/red-letter.json`, `assets/logo/` — root files that the Cross-References and Concordance pages load.

## Redirect stubs

These old addresses now hold only a small redirect page, so older links still work:

- `library-test/` — redirects to `test-copy/reader/library/`.
- `library-test/bede.html` — redirects to `test-copy/reader/library/bede.html`.
- `pronunciation-test/` — redirects to `test-copy/reader/pronunciation/`.

The live site itself is in the separate `biblia-dyslexia` repository.

## How new pages are built

1. Any new page is built here, alongside the Test Copy.
2. It is then merged into the Test Copy and tested there.
3. Only after it is proven working there, and only with Robin's yes, does it go live on bibliadyslexia.com.

Nothing is published or deleted without Robin's explicit yes.
