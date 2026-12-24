(function () {
  "use strict";

  var SUBGROUPS = ["Short vowels", "Long vowels", "Diphthongs", "Consonants — pairs", "Consonants — single sounds"];
  var state = { data: null, cards: [], group: "all", query: "", view: "browse", practiceIndex: 0, flipped: {}, manifest: {} };

  var grid = document.getElementById("card-grid");
  var filtersEl = document.getElementById("filters");
  var searchEl = document.getElementById("search");
  var clearEl = document.getElementById("clear-search");
  var countEl = document.getElementById("result-count");
  var emptyEl = document.getElementById("empty");
  var browseBtn = document.getElementById("view-browse");
  var practiceBtn = document.getElementById("view-practice");
  var navEl = document.getElementById("practice-nav");
  var prevBtn = document.getElementById("prev-card");
  var nextBtn = document.getElementById("next-card");
  var posEl = document.getElementById("practice-pos");
  var speechMsg = document.getElementById("speech-msg");

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function getJSON(url) {
    if (location.protocol === "file:" || typeof fetch !== "function") return Promise.reject(new Error("no fetch"));
    return fetch(url, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
  }

  function loadData() {
    var embedded = window.PRONUNCIATION_CARDS && Array.isArray(window.PRONUNCIATION_CARDS.cards) ? window.PRONUNCIATION_CARDS : null;
    return getJSON("data/cards.json").catch(function () { return embedded; });
  }

  /* audio/manifest.json lists Robin's recordings that have been copied in from Drive,
     keyed by name without extension, e.g. "01-short-vowel-sit-front": "01-short-vowel-sit-front.m4a".
     If it cannot be read, every side simply falls back as if no recording exists yet. */
  function loadManifest() {
    return getJSON("audio/manifest.json").then(function (m) {
      return m && m.recordings && typeof m.recordings === "object" ? m.recordings : {};
    }).catch(function () { return {}; });
  }

  /* ---------- Speech ---------- */
  var synth = (typeof window.speechSynthesis !== "undefined" && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === "function") ? window.speechSynthesis : null;
  var voices = [];
  var speakingBtn = null;
  var speakToken = 0;

  function refreshVoices() {
    if (!synth) return;
    try { voices = synth.getVoices() || []; } catch (e) { voices = []; }
  }
  if (synth) {
    refreshVoices();
    if (typeof synth.addEventListener === "function") synth.addEventListener("voiceschanged", refreshVoices);
    else synth.onvoiceschanged = refreshVoices;
  }

  function pickGBVoice() {
    refreshVoices();
    var gb = voices.filter(function (v) { return v.lang && v.lang.replace("_", "-").toLowerCase().indexOf("en-gb") === 0; });
    if (!gb.length) return null;
    var local = gb.filter(function (v) { try { return v.localService; } catch (e) { return false; } });
    return (local[0] || gb[0]);
  }

  function setSpeaking(btn, on) {
    if (!btn) return;
    btn.classList.toggle("speaking", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  }

  function showSpeechMsg(text) {
    speechMsg.textContent = text;
    speechMsg.hidden = !text;
  }

  function speechText(card) {
    return card.anchor + ". " + card.anchorWords.join(", ") + ".";
  }

  var currentAudio = null;
  var audioToken = 0;

  function stopAudio() {
    audioToken++;
    if (!currentAudio) return;
    var a = currentAudio;
    currentAudio = null;
    a.onended = a.onerror = a.onpause = null;
    try { a.pause(); } catch (e) {}
    try { a.removeAttribute("src"); a.load(); } catch (e) {}
  }

  function stopSpeech() {
    stopAudio();
    speakToken++;
    if (synth) { try { synth.cancel(); } catch (e) {} }
    if (speakingBtn) setSpeaking(speakingBtn, false);
    speakingBtn = null;
  }

  /* Fallback for a front with no recording of Robin's, when the UK English clip itself cannot load or play:
     the browser's own en-GB voice, as on the live page. */
  function speak(card, btn) {
    if (!synth) {
      showSpeechMsg("This browser cannot speak the words aloud. Read the anchor words and the everyday words on the card instead.");
      setSpeaking(btn, false);
      if (speakingBtn === btn) speakingBtn = null;
      return;
    }
    speakToken++;
    var token = speakToken;
    try { synth.cancel(); } catch (e) {}
    var u = new window.SpeechSynthesisUtterance(speechText(card));
    u.lang = "en-GB";
    var v = pickGBVoice();
    if (v) { try { u.voice = v; } catch (e) { /* lang en-GB still applies */ } }
    u.rate = 0.85;
    var done = function () {
      if (token !== speakToken) return;
      setSpeaking(btn, false);
      if (speakingBtn === btn) speakingBtn = null;
    };
    u.onend = done;
    u.onerror = function (ev) {
      done();
      if (ev && (ev.error === "canceled" || ev.error === "interrupted")) return;
      showSpeechMsg("The browser could not play the sound. Check the volume, or read the words on the card.");
    };
    speakingBtn = btn;
    setSpeaking(btn, true);
    synth.speak(u);
  }

  /* What Listen plays for one side of a card:
     - Robin's recording for that side, if the manifest lists it;
     - otherwise, on the front only, the existing UK English clip (Ryan, en-GB-RyanNeural) for that card;
     - otherwise (a back with no recording yet) nothing: the Listen spot is shown greyed out. */
  function listenSource(card, side) {
    var key = side === "back" ? card.backAudio : card.frontAudio;
    var file = state.manifest[key];
    if (file) return { kind: "robin", src: "audio/" + file };
    if (side === "front") return { kind: "ryan", src: card.ryanClip };
    return null;
  }

  function playListen(card, side, btn) {
    if (speakingBtn === btn) {
      stopSpeech();
      showSpeechMsg("");
      return;
    }
    stopSpeech();
    showSpeechMsg("");
    var src = listenSource(card, side);
    if (!src) return;
    if (typeof window.Audio !== "function") {
      if (src.kind === "ryan") speak(card, btn);
      return;
    }
    var token = ++audioToken;
    var a;
    try { a = new window.Audio(src.src); } catch (e) { if (src.kind === "ryan") speak(card, btn); return; }
    a.preload = "auto";
    currentAudio = a;
    speakingBtn = btn;
    setSpeaking(btn, true);

    var failed = false;
    var fail = function () {
      if (token !== audioToken || failed) return;
      failed = true;
      stopAudio();
      if (src.kind === "ryan") { speak(card, btn); return; }
      setSpeaking(btn, false);
      if (speakingBtn === btn) speakingBtn = null;
      showSpeechMsg("The recording could not be played. Check the volume, or read the words on the card.");
    };
    var finish = function () {
      if (token !== audioToken) return;
      currentAudio = null;
      setSpeaking(btn, false);
      if (speakingBtn === btn) speakingBtn = null;
    };
    a.onended = finish;
    a.onerror = fail;
    a.onpause = function () {
      if (token !== audioToken || a.ended) return;
      finish();
    };
    /* play() is called inside the tap, so iPhone and iPad Safari allow it. */
    var p;
    try { p = a.play(); } catch (e) { fail(); return; }
    if (p && typeof p.then === "function") p.then(null, function () { fail(); });
  }

  /* ---------- Rendering ---------- */
  function sideWord(side) { return side === "back" ? "back" : "front"; }

  function frontText(c) {
    return "Card " + c.number + " of 44, " + c.subgroup + ", front. Sound symbol " + c.ipa + ", " + c.plainCue +
      ". Anchor words: " + c.anchorWords.join(", ") + ". Common spellings: " + c.spellings +
      ". How to say it: " + c.howToSay + " Everyday words: " + c.everydayWords.join(", ") +
      ". King James Bible: \u201C" + c.kjbPhrase + "\u201D " + c.kjbRef + ".";
  }
  function backText(c) {
    return "Card " + c.number + " of 44, " + c.subgroup + ", back. " + c.ipa + " " + c.plainCue + ". " +
      c.backVerses.map(function (v) { return v.ref + ": " + v.text; }).join(" ");
  }

  function listenButton(c, side) {
    var src = listenSource(c, side);
    var n = c.number;
    var label;
    if (!src) {
      label = "Listen: no recording yet for the " + sideWord(side) + " of card " + n;
      return '<button type="button" class="spot spot-listen spot-off" data-listen="' + n + '" data-side="' + side + '" aria-disabled="true" aria-label="' + esc(label) + '"></button>';
    }
    label = src.kind === "robin"
      ? "Listen to Robin reading the " + sideWord(side) + " of card " + n
      : "Listen to the UK English voice reading card " + n + ": " + c.anchorWords.join(", ");
    return '<button type="button" class="spot spot-listen" data-listen="' + n + '" data-side="' + side + '" data-source="' + src.kind + '" aria-pressed="false" aria-label="' + esc(label) + '"></button>';
  }

  function flipButton(c, side) {
    var to = side === "back" ? "front" : "back";
    return '<button type="button" class="spot spot-flip" data-flip="' + c.number + '" aria-label="Flip card ' + c.number + ' to the ' + to + '"></button>';
  }

  function faceHTML(c, side, showing) {
    var hidden = showing ? "" : ' aria-hidden="true"';
    var tab = showing ? "" : ' tabindex="-1"';
    var listen = listenButton(c, side).replace("<button ", "<button " + tab);
    var flip = flipButton(c, side).replace("<button ", "<button " + tab);
    return '<div class="face face-' + side + '"' + hidden + '>' +
      '<img class="card-img" src="' + esc(side === "back" ? c.back : c.front) + '" width="1200" height="800" alt="' + esc(side === "back" ? backText(c) : frontText(c)) + '" decoding="async"' + (side === "back" ? ' loading="lazy"' : '') + '>' +
      listen + flip +
    '</div>';
  }

  function cardHTML(c) {
    var n = c.number;
    var back = !!state.flipped[n];
    return '<article class="card' + (back ? " is-flipped" : "") + '" data-number="' + n + '" data-sub="' + esc(c.subgroup) + '" aria-labelledby="card-' + n + '-title">' +
      '<h3 class="sr-only" id="card-' + n + '-title">Card ' + n + ' of 44: ' + esc(c.plainCue) + ', ' + esc(c.subgroup) + '</h3>' +
      '<div class="flip">' +
        '<div class="flip-inner">' +
          faceHTML(c, "front", !back) +
          faceHTML(c, "back", back) +
        '</div>' +
      '</div>' +
      '<p class="sr-only card-side-msg" aria-live="polite"></p>' +
    '</article>';
  }

  function norm(s) { return String(s).toLowerCase().replace(/[\u201C\u201D"\u2019']/g, "").trim(); }

  function matches(c, q) {
    if (!q) return true;
    var hay = [c.ipa, c.ipa.replace(/\//g, ""), c.plainCue, c.anchor, c.anchorWords.join(" "), c.spellings, c.everydayWords.join(" "),
      c.kjbPhrase, c.kjbRef, c.subgroup, "card " + c.number, c.backVerses.map(function (v) { return v.ref + " " + v.text; }).join(" ")]
      .map(norm).join(" | ");
    return q.split(/\s+/).every(function (part) { return hay.indexOf(part) !== -1; });
  }

  function filtered() {
    var q = norm(state.query);
    return state.cards.filter(function (c) {
      return (state.group === "all" || c.subgroup === state.group) && matches(c, q);
    });
  }

  function renderFilters() {
    var html = '<button type="button" class="btn filter-btn" data-group="all" aria-pressed="' + (state.group === "all") + '">All 44</button>';
    SUBGROUPS.forEach(function (s) {
      var n = state.cards.filter(function (c) { return c.subgroup === s; }).length;
      html += '<button type="button" class="btn filter-btn" data-group="' + esc(s) + '" style="--acc:' + colourFor(s) + '" aria-pressed="' + (state.group === s) + '"><span class="dot" aria-hidden="true"></span>' + esc(s) + ' (' + n + ')</button>';
    });
    filtersEl.innerHTML = html;
  }
  function colourFor(s) {
    return { "Short vowels": "var(--short)", "Long vowels": "var(--long)", "Diphthongs": "var(--diph)", "Consonants — pairs": "var(--pairs)", "Consonants — single sounds": "var(--single)" }[s] || "var(--short)";
  }

  function render() {
    var list = filtered();
    var practice = state.view === "practice";
    grid.className = "card-grid " + (practice ? "practice" : "browse");
    browseBtn.setAttribute("aria-pressed", String(!practice));
    practiceBtn.setAttribute("aria-pressed", String(practice));
    navEl.hidden = !practice;

    if (practice && list.length) {
      if (state.practiceIndex >= list.length) state.practiceIndex = list.length - 1;
      if (state.practiceIndex < 0) state.practiceIndex = 0;
      var c = list[state.practiceIndex];
      grid.innerHTML = cardHTML(c);
      posEl.textContent = (state.practiceIndex + 1) + " of " + list.length + " \u00B7 Card " + c.number;
      prevBtn.disabled = state.practiceIndex === 0;
      nextBtn.disabled = state.practiceIndex === list.length - 1;
    } else {
      grid.innerHTML = list.map(cardHTML).join("");
      posEl.textContent = "";
      prevBtn.disabled = nextBtn.disabled = true;
    }
    emptyEl.hidden = list.length !== 0;

    var total = state.cards.length;
    var groupTxt = state.group === "all" ? "" : " in " + state.group;
    var qTxt = state.query.trim() ? ' for \u201C' + state.query.trim() + '\u201D' : "";
    countEl.textContent = list.length === total && !qTxt ? "Showing all " + total + " cards." : "Showing " + list.length + " of " + total + " cards" + groupTxt + qTxt + ".";

    Array.prototype.forEach.call(filtersEl.querySelectorAll(".filter-btn"), function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-group") === state.group));
    });
  }

  function byNumber(n) { return state.cards.filter(function (c) { return c.number === Number(n); })[0]; }

  /* Flip: turn the card over in place, keeping keyboard focus on the Flip spot of the side now showing. */
  function flipCard(n, fromKeyboard) {
    var card = grid.querySelector('.card[data-number="' + n + '"]');
    if (!card) return;
    stopSpeech();
    var toBack = !state.flipped[n];
    state.flipped[n] = toBack;
    card.classList.toggle("is-flipped", toBack);
    var front = card.querySelector(".face-front");
    var back = card.querySelector(".face-back");
    var shown = toBack ? back : front;
    var hiddenFace = toBack ? front : back;
    shown.removeAttribute("aria-hidden");
    hiddenFace.setAttribute("aria-hidden", "true");
    Array.prototype.forEach.call(shown.querySelectorAll("button"), function (b) { b.removeAttribute("tabindex"); });
    Array.prototype.forEach.call(hiddenFace.querySelectorAll("button"), function (b) { b.setAttribute("tabindex", "-1"); });
    var msg = card.querySelector(".card-side-msg");
    if (msg) msg.textContent = "Card " + n + ", " + (toBack ? "back" : "front") + " showing.";
    var target = shown.querySelector(".spot-flip");
    if (target && (fromKeyboard || document.activeElement !== target)) {
      try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
    }
  }

  function resetFlips() { state.flipped = {}; }

  grid.addEventListener("click", function (e) {
    var flip = e.target.closest("[data-flip]");
    if (flip) { flipCard(flip.getAttribute("data-flip"), e.detail === 0); return; }
    var listen = e.target.closest("[data-listen]");
    if (listen) {
      if (listen.getAttribute("aria-disabled") === "true") return;
      var card = byNumber(listen.getAttribute("data-listen"));
      if (card) playListen(card, listen.getAttribute("data-side"), listen);
    }
  });

  filtersEl.addEventListener("click", function (e) {
    var b = e.target.closest(".filter-btn");
    if (!b) return;
    stopSpeech();
    resetFlips();
    state.group = b.getAttribute("data-group");
    state.practiceIndex = 0;
    render();
  });
  searchEl.addEventListener("input", function () { state.query = searchEl.value; state.practiceIndex = 0; resetFlips(); render(); });
  clearEl.addEventListener("click", function () { searchEl.value = ""; state.query = ""; state.practiceIndex = 0; resetFlips(); render(); searchEl.focus(); });

  function setView(v) {
    stopSpeech();
    state.view = v;
    state.practiceIndex = 0;
    resetFlips();
    render();
  }
  browseBtn.addEventListener("click", function () { setView("browse"); });
  practiceBtn.addEventListener("click", function () { setView("practice"); });
  prevBtn.addEventListener("click", function () { stopSpeech(); resetFlips(); state.practiceIndex--; render(); });
  nextBtn.addEventListener("click", function () { stopSpeech(); resetFlips(); state.practiceIndex++; render(); });

  /* Jump links to steps open that step */
  document.addEventListener("click", function (e) {
    var a = e.target.closest('.step-links a[href^="#step-"]');
    if (!a) return;
    var d = document.querySelector(a.getAttribute("href"));
    if (d && d.tagName === "DETAILS") d.open = true;
  });

  Promise.all([loadData(), loadManifest()]).then(function (res) {
    var data = res[0];
    state.manifest = res[1] || {};
    if (!data || !Array.isArray(data.cards)) {
      grid.innerHTML = '<p class="empty">The card data did not load. Reload the page.</p>';
      return;
    }
    state.data = data;
    state.cards = data.cards.slice().sort(function (a, b) { return a.number - b.number; });
    renderFilters();
    render();
    document.body.setAttribute("data-cards-ready", String(state.cards.length));
  });
})();
