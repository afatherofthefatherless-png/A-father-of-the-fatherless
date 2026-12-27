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

  var VERSION = "18";
  function v(url) { return url + "?v=" + VERSION; }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function getJSON(url) {
    if (location.protocol === "file:" || typeof fetch !== "function") return Promise.reject(new Error("no fetch"));
    return fetch(v(url), { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
  }

  function loadData() {
    var embedded = window.PRONUNCIATION_CARDS && Array.isArray(window.PRONUNCIATION_CARDS.cards) ? window.PRONUNCIATION_CARDS : null;
    return getJSON("data/cards.json").catch(function () { return embedded; });
  }

  /* audio/manifest.json lists Robin's approved recordings copied into this repository,
     keyed by name without extension, e.g. "01-short-vowel-sit-front": "01-short-vowel-sit-front.mp3".
     The card data also lists them, so the page still works when opened straight from a file. */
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

  function audioStatus(card, side) {
    var src = listenSource(card, side);
    if (!src) return '<p class="audio-soon">Audio coming soon</p>';
    return '<div class="audio-controls">' +
      '<button type="button" class="btn audio-toggle" data-listen="' + card.number + '" data-side="' + side +
      '" data-source="' + src.kind + '" aria-pressed="false" aria-label="' + esc(listenLabel(card.number, side, false)) + '">Listen to ' + sideWord(side) + '</button>' +
      '<p class="audio-status" role="status" aria-live="polite">Stopped</p>' +
      '</div>';
  }

  function listenLabel(n, side, on) {
    return on ? "Stop Robin reading the " + sideWord(side) + " of card " + n
              : "Listen to Robin reading the " + sideWord(side) + " of card " + n;
  }

  function setSpeaking(btn, on, message) {
    if (!btn) return;
    var card = btn.closest(".card");
    var n = btn.getAttribute("data-listen");
    var side = btn.getAttribute("data-side");
    var buttons = [btn];
    if (card && n) {
      buttons = Array.prototype.slice.call(card.querySelectorAll('[data-listen="' + n + '"][data-side="' + side + '"]'));
    }
    buttons.forEach(function (b) {
      b.classList.toggle("speaking", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      if (b.getAttribute("data-source") === "robin") {
        b.setAttribute("aria-label", listenLabel(n, side, on));
        if (b.classList.contains("audio-toggle")) b.textContent = on ? "Stop" : "Listen to " + sideWord(side);
      }
    });
    if (card) {
      var status = card.querySelector(".audio-status");
      if (status) status.textContent = message || (on ? "Playing the " + sideWord(side) + " of card " + n : "Stopped");
    }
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
    try { a.currentTime = 0; } catch (e) {}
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

  /* What Listen plays for one side of a card: Robin's approved recording for that side.
     A side with no recording yet shows the "Audio coming soon" placeholder. */
  function listenSource(card, side) {
    var recorded = card.recordings && card.recordings[side === "back" ? "back" : "front"];
    if (recorded) return { kind: "robin", src: v(recorded) };
    var key = side === "back" ? card.backAudio : card.frontAudio;
    var file = state.manifest[key];
    if (file) return { kind: "robin", src: v("audio/" + file) };
    /* AI-voice clips are not used. Until the real recordings arrive, Listen stays a placeholder. */
    return null;
  }

  function playListen(card, side, btn) {
    if (speakingBtn && (speakingBtn === btn ||
        (speakingBtn.closest(".card") && speakingBtn.closest(".card") === btn.closest(".card") &&
         speakingBtn.getAttribute("data-listen") === btn.getAttribute("data-listen") &&
         speakingBtn.getAttribute("data-side") === btn.getAttribute("data-side")))) {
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
      else setSpeaking(btn, false, "This browser cannot play the recording.");
      return;
    }
    var token = ++audioToken;
    var a;
    try { a = new window.Audio(src.src); } catch (e) {
      if (src.kind === "ryan") speak(card, btn);
      else setSpeaking(btn, false, "The recording could not be played. Tap Listen to try again.");
      return;
    }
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
      setSpeaking(btn, false, "The recording could not be played. Tap Listen to try again.");
      if (speakingBtn === btn) speakingBtn = null;
      showSpeechMsg("The recording could not be played. Check the volume, or read the words on the card.");
    };
    var finish = function () {
      if (token !== audioToken) return;
      var ended = a.ended;
      stopAudio();
      setSpeaking(btn, false, ended ? "Finished" : "Stopped");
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
      ". How to say it: " + c.howToSay + " Everyday words: " + c.everydayWords.join(", ") + ".";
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
      label = "Audio coming soon for the " + sideWord(side) + " of card " + n;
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
    var zoom = '<button type="button" class="zoom-open" data-enlarge="' + c.number + '"' + tab + ' aria-haspopup="dialog" aria-label="Enlarge card ' + c.number + ', ' + sideWord(side) + '"></button>';
    return '<div class="face face-' + side + '"' + hidden + '>' +
      '<img class="card-img" src="' + esc(v(side === "back" ? c.back : c.front)) + '" width="1680" height="1020" alt="' + esc(side === "back" ? backText(c) : frontText(c)) + '" decoding="async"' + (side === "back" ? ' loading="lazy"' : '') + '>' +
      zoom + listen + flip +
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
      '<div class="card-audio">' + audioStatus(c, back ? "back" : "front") + '</div>' +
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
    stopSpeech();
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
  function applyFlip(card, n, toBack) {
    card.classList.toggle("is-flipped", toBack);
    var front = card.querySelector(".face-front");
    var back = card.querySelector(".face-back");
    var shown = toBack ? back : front;
    var hiddenFace = toBack ? front : back;
    shown.removeAttribute("aria-hidden");
    hiddenFace.setAttribute("aria-hidden", "true");
    Array.prototype.forEach.call(shown.querySelectorAll("button"), function (b) { b.removeAttribute("tabindex"); });
    Array.prototype.forEach.call(hiddenFace.querySelectorAll("button"), function (b) { b.setAttribute("tabindex", "-1"); });
    Array.prototype.forEach.call(card.querySelectorAll(".zoom-open"), function (b) {
      b.setAttribute("aria-label", "Enlarge card " + n + ", " + (toBack ? "back" : "front"));
    });
    return shown;
  }

  /* Flip: turn the card over in place, keeping keyboard focus on the Flip spot of the side now showing. */
  function flipCard(n, fromKeyboard, scope) {
    var card = grid.querySelector('.card[data-number="' + n + '"]');
    if (!card) return;
    stopSpeech();
    var toBack = !state.flipped[n];
    state.flipped[n] = toBack;
    var shown = applyFlip(card, n, toBack);
    var audioBox = card.querySelector(".card-audio");
    if (audioBox) audioBox.innerHTML = audioStatus(byNumber(n), toBack ? "back" : "front");
    var msg = card.querySelector(".card-side-msg");
    if (msg) msg.textContent = "Card " + n + ", " + (toBack ? "back" : "front") + " showing.";
    if (scope && scope !== card) {
      shown = applyFlip(scope, n, toBack);
      var audioBox2 = scope.querySelector(".card-audio");
      if (audioBox2) audioBox2.innerHTML = audioStatus(byNumber(n), toBack ? "back" : "front");
      var m2 = scope.querySelector(".card-side-msg");
      if (m2) m2.textContent = "Card " + n + ", " + (toBack ? "back" : "front") + " showing.";
    }
    var target = shown.querySelector(".spot-flip");
    if (target && (fromKeyboard || document.activeElement !== target)) {
      try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
    }
  }

  function resetFlips() { state.flipped = {}; }

  /* ---------- Enlarged view ---------- */
  var viewer = null;
  var viewerOpener = null;
  var viewerPushed = false;
  var pageNodes = [];

  function buildViewer() {
    viewer = document.createElement("div");
    viewer.className = "viewer";
    viewer.id = "card-viewer";
    viewer.hidden = true;
    viewer.setAttribute("role", "dialog");
    viewer.setAttribute("aria-modal", "true");
    viewer.setAttribute("aria-labelledby", "viewer-title");
    viewer.innerHTML = '<div class="viewer-bar">' +
        '<h2 class="viewer-title" id="viewer-title"></h2>' +
        '<button type="button" class="btn viewer-close" id="viewer-close" aria-label="Close the enlarged card">Close</button>' +
      '</div>' +
      '<div class="enlarged-stage" id="enlarged-stage"></div>';
    document.body.appendChild(viewer);
    viewer.addEventListener("click", function (e) {
      if (e.target.closest("#viewer-close")) { requestClose(); return; }
      onCardClick(e);
    });
  }

  function setPageInert(on) {
    if (on) {
      pageNodes = Array.prototype.filter.call(document.body.children, function (el) {
        return el !== viewer && !/^(SCRIPT|NOSCRIPT)$/.test(el.tagName);
      });
      pageNodes.forEach(function (el) { el.setAttribute("inert", ""); el.setAttribute("aria-hidden", "true"); });
      document.body.classList.add("viewer-open");
    } else {
      pageNodes.forEach(function (el) { el.removeAttribute("inert"); el.removeAttribute("aria-hidden"); });
      pageNodes = [];
      document.body.classList.remove("viewer-open");
    }
  }

  function openEnlarged(n, opener) {
    var c = byNumber(n);
    if (!c) return;
    if (!viewer) buildViewer();
    stopSpeech();
    viewerOpener = opener || null;
    var stage = viewer.querySelector("#enlarged-stage");
    stage.innerHTML = cardHTML(c);
    viewer.querySelector("#viewer-title").textContent = "Card " + c.number + " of 44, enlarged";
    viewer.hidden = false;
    setPageInert(true);
    viewerPushed = false;
    try { history.pushState({ pronViewer: Number(n) }, ""); viewerPushed = true; } catch (e) { viewerPushed = false; }
    var close = viewer.querySelector("#viewer-close");
    try { close.focus({ preventScroll: true }); } catch (e) { close.focus(); }
  }

  function closeEnlarged() {
    if (!viewer || viewer.hidden) return;
    stopSpeech();
    viewer.hidden = true;
    viewer.querySelector("#enlarged-stage").innerHTML = "";
    setPageInert(false);
    var back = viewerOpener;
    viewerOpener = null;
    if (back && document.contains(back)) {
      /* the opener may sit on the side now hidden after a flip: use the same spot on the side showing */
      if (back.getAttribute("tabindex") === "-1") {
        var card = back.closest(".card");
        var side = card && card.classList.contains("is-flipped") ? "back" : "front";
        var alt = card && card.querySelector(".face-" + side + " .zoom-open");
        if (alt) back = alt;
      }
      try { back.focus({ preventScroll: true }); } catch (e) { back.focus(); }
    }
  }

  /* Close and Escape step back in history when we added an entry, so the phone's Back button and Close behave the same. */
  function requestClose() {
    if (!viewer || viewer.hidden) return;
    if (viewerPushed) {
      viewerPushed = false;
      history.back();
      setTimeout(function () { if (viewer && !viewer.hidden && !(history.state && history.state.pronViewer)) closeEnlarged(); }, 350);
    } else {
      closeEnlarged();
    }
  }

  window.addEventListener("pagehide", function () { stopSpeech(); });

  window.addEventListener("popstate", function () {
    if (viewer && !viewer.hidden) { viewerPushed = false; closeEnlarged(); }
  });

  document.addEventListener("keydown", function (e) {
    if (!viewer || viewer.hidden) return;
    if (e.key === "Escape" || e.key === "Esc") { e.preventDefault(); requestClose(); return; }
    if (e.key === "Tab") {
      var f = Array.prototype.filter.call(viewer.querySelectorAll("button"), function (b) { return b.tabIndex !== -1 && !b.disabled; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!viewer.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    }
  });

  function onCardClick(e) {
    var big = e.target.closest("[data-enlarge]");
    if (big && big.closest(".enlarged-stage")) return;
    if (big) { openEnlarged(big.getAttribute("data-enlarge"), big); return; }
    var flip = e.target.closest("[data-flip]");
    if (flip) {
      var scope = flip.closest(".enlarged-stage");
      flipCard(flip.getAttribute("data-flip"), e.detail === 0, scope ? scope.querySelector(".card") : null);
      return;
    }
    var listen = e.target.closest("[data-listen]");
    if (listen) {
      if (listen.getAttribute("aria-disabled") === "true") return;
      var card = byNumber(listen.getAttribute("data-listen"));
      if (card) playListen(card, listen.getAttribute("data-side"), listen);
    }
  }
  grid.addEventListener("click", onCardClick);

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
