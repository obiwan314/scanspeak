(() => {
  'use strict';

  // 'A'..'Z' followed by '_', which stands for a space in the word.
  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ_'.split('');
  const SPACE_KEY = '_';
  const MAX_SUGGESTIONS = 4;

  // Milliseconds each item stays underlined, for speed levels 1 (slowest) .. 10 (fastest).
  const DWELL_MS = [3000, 2400, 1900, 1500, 1200, 950, 750, 600, 450, 300];

  const lettersEl = document.getElementById('grid');
  const suggestionsEl = document.getElementById('suggestions');
  const wordEl = document.getElementById('word');
  const runBtn = document.getElementById('run-btn');
  const backBtn = document.getElementById('back-btn');
  const clearBtn = document.getElementById('clear-btn');
  const speedEl = document.getElementById('speed');
  const speedReadout = document.getElementById('speed-readout');

  // --- Settings -----------------------------------------------------------
  const SETTINGS_KEY = 'speak.settings';
  const settings = Object.assign(
    { predict: true, first: true, skip: true, sayPick: false },
    JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')
  );
  const SETTING_LABELS = {
    predict: (on) => `Prediction: ${on ? 'On' : 'Off'}`,
    first: (on) => `Suggestions scanned: ${on ? 'First' : 'Last'}`,
    skip: (on) => `Skip unlikely letters: ${on ? 'On' : 'Off'}`,
    sayPick: (on) => `Say picked word: ${on ? 'On' : 'Off'}`
  };

  // --- Prediction ---------------------------------------------------------
  const predictor = Predictor.create(window.BASE_WORDS || [], localStorage);

  // --- State --------------------------------------------------------------
  let word = '';
  let running = false;
  let index = 0;          // position within scanList
  let timer = null;
  let scanList = [];      // [{ el, act }] in the order the underline visits them
  let currentEl = null;
  let learnedStack = [];  // words learned from this text, so Backspace can undo them

  // Letters never change; suggestions are rebuilt whenever the word changes.
  const letterItems = ALPHABET.map((ch) => {
    const el = document.createElement('div');
    el.className = 'letter';
    el.textContent = ch;
    // Clicking a letter adds it directly, whether or not run mode is active.
    el.addEventListener('click', () => addChar(ch));
    lettersEl.appendChild(el);
    return { el, ch, act: () => addChar(ch) };
  });
  let suggestionItems = [];

  const dwell = () => DWELL_MS[Number(speedEl.value) - 1];

  // --- Word helpers -------------------------------------------------------
  function tokens() {
    const out = [];
    const re = /\S+/g;
    let m;
    while ((m = re.exec(word))) {
      out.push({ text: m[0].toLowerCase(), start: m.index, end: m.index + m[0].length });
    }
    return out;
  }

  // The partial word being typed, and the last finished word before it.
  function context() {
    const parts = word.split(' ');
    const partial = parts.pop();
    const done = parts.filter(Boolean);
    return {
      partial,
      prev: done.length ? done[done.length - 1].toLowerCase() : ''
    };
  }

  const learnable = (w) => /^[a-z]+$/.test(w) && (w.length >= 2 || w === 'a' || w === 'i');

  // Learn every finished word (followed by a space) not yet counted.
  // With includeTrailing, also learn the unfinished last word (used when clearing).
  function commitWords(includeTrailing) {
    if (!settings.predict) return;
    const toks = tokens();
    const from = learnedStack.length ? learnedStack[learnedStack.length - 1].end : 0;
    toks.forEach((t, i) => {
      if (t.start < from) return;
      const complete = t.end < word.length;
      if ((!complete && !includeTrailing) || !learnable(t.text)) return;
      const prev = i > 0 ? toks[i - 1].text : '';
      predictor.learn(t.text, prev);
      if (complete) learnedStack.push({ word: t.text, prev, end: t.end });
    });
  }

  // Backspace removed a trailing space: that word is no longer finished, so un-count it.
  function uncommitWords() {
    while (learnedStack.length && word.length <= learnedStack[learnedStack.length - 1].end) {
      const e = learnedStack.pop();
      predictor.unlearn(e.word, e.prev);
    }
  }

  // --- Rendering ----------------------------------------------------------
  function renderWord() {
    wordEl.textContent = word;
  }

  function renderUnderline() {
    if (currentEl) currentEl.classList.remove('current');
    currentEl = running && scanList[index] ? scanList[index].el : null;
    if (currentEl) currentEl.classList.add('current');
  }

  function renderSpeed() {
    speedReadout.textContent = (dwell() / 1000).toFixed(2).replace(/\.?0+$/, '') + ' s';
  }

  function renderSettings() {
    document.querySelectorAll('[data-setting]').forEach((btn) => {
      const key = btn.dataset.setting;
      btn.textContent = SETTING_LABELS[key](settings[key]);
      btn.classList.toggle('active', settings[key] && key !== 'first');
    });
  }

  // Recompute suggestions, which letters are skipped, and the scan order.
  function refresh() {
    renderWord();
    const ctx = context();
    const result = settings.predict
      ? predictor.suggest(ctx.partial, ctx.prev, MAX_SUGGESTIONS)
      : { suggestions: [], allowed: null };
    const allowed = settings.skip ? result.allowed : null;

    suggestionsEl.textContent = '';
    suggestionItems = result.suggestions.map((w) => {
      const el = document.createElement('div');
      el.className = 'suggestion';
      el.textContent = w.toUpperCase();
      el.addEventListener('click', () => pickSuggestion(w));
      suggestionsEl.appendChild(el);
      return { el, act: () => pickSuggestion(w) };
    });

    const letters = letterItems.filter((it) => !allowed || it.ch === SPACE_KEY || allowed.has(it.ch));
    letterItems.forEach((it) => it.el.classList.toggle('dim', !letters.includes(it)));

    scanList = settings.first ? [...suggestionItems, ...letters] : [...letters, ...suggestionItems];
    currentEl = null; // old suggestion elements are gone; letters get cleared below
    letterItems.forEach((it) => it.el.classList.remove('current'));
    resetScan();
  }

  // Start the underline again from the first item, giving the observer a full interval.
  function resetScan() {
    index = 0;
    renderUnderline();
    scheduleNext();
  }

  function scheduleNext() {
    clearTimeout(timer);
    if (!running) return;
    timer = setTimeout(() => {
      index = (index + 1) % scanList.length;
      renderUnderline();
      scheduleNext();
    }, dwell());
  }

  function start() {
    running = true;
    runBtn.textContent = '■ Stop';
    runBtn.classList.add('active');
    resetScan();
  }

  function stop() {
    running = false;
    clearTimeout(timer);
    runBtn.textContent = '▶ Run';
    runBtn.classList.remove('active');
    renderUnderline();
  }

  // --- Editing the word ---------------------------------------------------
  function addChar(ch) {
    word += ch === SPACE_KEY ? ' ' : ch;
    commitWords(false);
    refresh();
  }

  function pickSuggestion(w) {
    const partialLen = context().partial.length;
    word = word.slice(0, word.length - partialLen) + w.toUpperCase() + ' ';
    commitWords(false);
    refresh();
    if (settings.sayPick) speakText(w);
  }

  // Space bar: choose whichever item is currently underlined.
  function selectCurrent() {
    if (!running || !scanList[index]) return;
    scanList[index].act();
  }

  function deleteLast() {
    if (!word) return;
    word = word.slice(0, -1);
    uncommitWords();
    refresh();
  }

  function clearWord() {
    commitWords(true);
    learnedStack = [];
    word = '';
    refresh();
  }

  // --- Controls -----------------------------------------------------------
  runBtn.addEventListener('click', () => (running ? stop() : start()));
  backBtn.addEventListener('click', deleteLast);
  clearBtn.addEventListener('click', clearWord);
  speedEl.addEventListener('input', () => {
    renderSpeed();
    scheduleNext(); // apply new rate right away
  });

  document.querySelectorAll('[data-setting]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.setting;
      settings[key] = !settings[key];
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      renderSettings();
      refresh();
    });
  });

  document.getElementById('forget-btn').addEventListener('click', () => {
    if (!window.confirm('Forget all the words ScanSpeak has learned from you?')) return;
    predictor.reset();
    learnedStack = [];
    refresh();
  });

  // Keep focus off the buttons so Space/Enter never activate them.
  document.querySelectorAll('button, input').forEach((el) => {
    el.addEventListener('mouseup', () => el.blur());
  });

  // --- Speech -------------------------------------------------------------
  const speakBtn = document.getElementById('speak-btn');
  const voiceEl = document.getElementById('voice');
  const VOICE_KEY = 'speak.voiceURI';

  function populateVoices() {
    const voices = speechSynthesis.getVoices();
    const saved = localStorage.getItem(VOICE_KEY) || '';
    voiceEl.innerHTML = '';
    const def = document.createElement('option');
    def.value = '';
    def.textContent = 'System default';
    voiceEl.appendChild(def);
    voices.forEach((v) => {
      const opt = document.createElement('option');
      opt.value = v.voiceURI;
      opt.textContent = `${v.name} (${v.lang})`;
      voiceEl.appendChild(opt);
    });
    voiceEl.value = voices.some((v) => v.voiceURI === saved) ? saved : '';
  }

  function speakText(text) {
    text = text.trim();
    if (!text) return;
    speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.toLowerCase());
    const voice = speechSynthesis.getVoices().find((v) => v.voiceURI === voiceEl.value);
    if (voice) {
      utter.voice = voice;
      utter.lang = voice.lang;
    }
    speechSynthesis.speak(utter);
  }

  const speakWord = () => speakText(word);

  populateVoices();
  speechSynthesis.addEventListener('voiceschanged', populateVoices);
  voiceEl.addEventListener('change', () => {
    localStorage.setItem(VOICE_KEY, voiceEl.value);
    voiceEl.blur();
    speakWord(); // preview the chosen voice with the current word
  });
  speakBtn.addEventListener('click', speakWord);
  speakBtn.addEventListener('mouseup', () => speakBtn.blur());

  // Up arrow = faster, Down arrow = slower (slider moves right/left).
  function changeSpeed(delta) {
    const min = Number(speedEl.min);
    const max = Number(speedEl.max);
    const next = Math.min(max, Math.max(min, Number(speedEl.value) + delta));
    if (next === Number(speedEl.value)) return;
    speedEl.value = next;
    renderSpeed();
    scheduleNext();
  }

  // --- Keyboard -----------------------------------------------------------
  document.addEventListener('keydown', (e) => {
    // A select left focused after use would swallow the hotkeys; release it.
    if (document.activeElement === voiceEl) voiceEl.blur();
    switch (e.key) {
      case '/':
        e.preventDefault();
        if (!e.repeat) speakWord();
        break;
      case ' ':
        e.preventDefault();
        if (e.repeat) break;
        // While scanning, Space chooses the highlighted item. When scanning is
        // stopped it types a space, as on a normal keyboard.
        if (running) selectCurrent();
        else addChar(SPACE_KEY);
        break;
      case 'Backspace':
        e.preventDefault();
        if (!e.repeat) deleteLast();
        break;
      case 'Enter':
        e.preventDefault();
        // Say the finished text, then clear it to start the next one.
        if (!e.repeat) {
          speakWord();
          clearWord();
        }
        break;
      case 'ArrowUp':
        e.preventDefault();
        changeSpeed(1);
        break;
      case 'ArrowDown':
        e.preventDefault();
        changeSpeed(-1);
        break;
      case 'ArrowRight':
        e.preventDefault();
        if (!running) start();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        if (running) stop();
        break;
      default:
        // Typing a letter adds it directly, like clicking it. Shortcuts such as
        // Ctrl+R are left alone, and a held-down key is not repeated.
        if (/^[a-z]$/i.test(e.key) && !e.ctrlKey && !e.altKey && !e.metaKey) {
          e.preventDefault();
          if (!e.repeat) addChar(e.key.toUpperCase());
        }
    }
  });
  // Prevent a focused control from being "clicked" by Space on key release.
  document.addEventListener('keyup', (e) => {
    if (e.key === ' ' || e.key === 'Enter') e.preventDefault();
  });

  renderSpeed();
  renderSettings();
  refresh();
})();
