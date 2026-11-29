// Word prediction: completes partial words from a bundled frequency list plus
// words/word pairs learned from the user. Works in the browser (window.Predictor)
// and in Node (module.exports) so it can be tested without Electron.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Predictor = factory();
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const STORAGE_KEY = 'speak.learned.v1';
  const START = '^';          // "previous word" used at the start of a sentence
  const MIN_PREFIX = 2;       // letters needed before the built-in list is used
  const MAX_ENTRIES = 5000;   // cap on learned words / word-pair rows
  const KEEP_ENTRIES = 4000;  // size to trim down to when the cap is hit

  function trim(obj, valueOf) {
    const keys = Object.keys(obj);
    if (keys.length <= MAX_ENTRIES) return;
    keys.sort((a, b) => valueOf(obj[b]) - valueOf(obj[a]));
    keys.slice(KEEP_ENTRIES).forEach((k) => delete obj[k]);
  }

  /**
   * @param {string[]} baseWords  common words, most frequent first (lowercase)
   * @param {{getItem:Function,setItem:Function,removeItem:Function}} [store]
   */
  function create(baseWords, store) {
    const rank = new Map();
    baseWords.forEach((w, i) => rank.set(w, i));
    const sorted = baseWords.slice().sort();

    let data = { words: {}, pairs: {} };
    try {
      const saved = store && JSON.parse(store.getItem(STORAGE_KEY));
      if (saved && saved.words && saved.pairs) data = saved;
    } catch (e) { /* start fresh if the saved data is unreadable */ }

    function save() {
      if (!store) return;
      try { store.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) { /* ignore */ }
    }

    function lowerBound(prefix) {
      let lo = 0;
      let hi = sorted.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (sorted[mid] < prefix) lo = mid + 1; else hi = mid;
      }
      return lo;
    }

    function score(w, pairRow) {
      const r = rank.get(w);
      const base = r === undefined ? 0 : 1 / (r + 20);               // 0.05 for the top word
      const own = 0.02 * Math.min(data.words[w] || 0, 10);           // one use ~ a top-30 word
      const ctx = 0.03 * Math.min(pairRow[w] || 0, 10);              // follows the previous word
      return base + own + ctx;
    }

    /**
     * @param {string} prefix  letters typed so far in the current word ('' = between words)
     * @param {string} prev    the previous complete word ('' at the start of a sentence)
     * @param {number} max     how many suggestions to return
     * @returns {{suggestions: string[], allowed: Set<string>|null}}
     *   suggestions are lowercase; allowed is the set of uppercase letters that can
     *   continue the prefix (null = no restriction).
     */
    function suggest(prefix, prev, max) {
      prefix = prefix.toLowerCase();
      const pairRow = data.pairs[prev || START] || {};

      if (!prefix) {
        const next = Object.keys(pairRow)
          .sort((a, b) => pairRow[b] - pairRow[a] || (a < b ? -1 : 1))
          .slice(0, max);
        return { suggestions: next, allowed: null };
      }

      const cands = new Set();
      for (let i = lowerBound(prefix); i < sorted.length && sorted[i].startsWith(prefix); i++) {
        cands.add(sorted[i]);
      }
      for (const w in data.words) if (w.startsWith(prefix)) cands.add(w);
      if (!cands.size) return { suggestions: [], allowed: null };

      const allowed = new Set();
      for (const w of cands) if (w.length > prefix.length) allowed.add(w[prefix.length].toUpperCase());
      if (cands.has(prefix)) allowed.add('S'); // plural / verb -s of a complete word

      let pool = Array.from(cands);
      // With a single letter typed, only offer words the user has used before.
      if (prefix.length < MIN_PREFIX) pool = pool.filter((w) => data.words[w]);
      pool.sort((a, b) => score(b, pairRow) - score(a, pairRow) || (a < b ? -1 : 1));
      return { suggestions: pool.slice(0, max), allowed };
    }

    function learn(word, prev) {
      data.words[word] = (data.words[word] || 0) + 1;
      const key = prev || START;
      const row = data.pairs[key] || (data.pairs[key] = {});
      row[word] = (row[word] || 0) + 1;
      trim(data.words, (n) => n);
      trim(data.pairs, (r) => Object.keys(r).length);
      save();
    }

    function unlearn(word, prev) {
      if (data.words[word] && --data.words[word] <= 0) delete data.words[word];
      const key = prev || START;
      const row = data.pairs[key];
      if (row && row[word] && --row[word] <= 0) delete row[word];
      if (row && !Object.keys(row).length) delete data.pairs[key];
      save();
    }

    function reset() {
      data = { words: {}, pairs: {} };
      if (store) store.removeItem(STORAGE_KEY);
    }

    return { suggest, learn, unlearn, reset, hasBase: (w) => rank.has(w) };
  }

  return { create };
});
