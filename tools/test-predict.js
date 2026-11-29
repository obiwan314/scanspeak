// Usage: node tools/test-predict.js   (run from the project root)
const assert = require('assert');
const path = require('path');
const root = path.join(__dirname, '..');

global.window = {};
require(path.join(root, 'words.js'));
const Predictor = require(path.join(root, 'predict.js'));

const mem = {};
const store = {
  getItem: (k) => (k in mem ? mem[k] : null),
  setItem: (k, v) => { mem[k] = v; },
  removeItem: (k) => { delete mem[k]; }
};
const p = Predictor.create(window.BASE_WORDS, store);

// Completions come from the built-in list.
let r = p.suggest('hel', '', 4);
console.log('hel ->', r.suggestions.join(', '), '| allowed:', [...r.allowed].join(''));
assert(r.suggestions.length > 0 && r.suggestions.every((w) => w.startsWith('hel')));

// One letter typed: nothing offered until the user has learned words, but letters are still limited.
r = p.suggest('q', '', 4);
console.log('q ->', r.suggestions.join(', ') || '(none)', '| allowed:', [...r.allowed].join(''));
assert.deepStrictEqual(r.suggestions, []);
assert(r.allowed.has('U') && r.allowed.size <= 3);

// A prefix with no matches puts no restriction on the letters.
r = p.suggest('zzq', '', 4);
assert.deepStrictEqual(r, { suggestions: [], allowed: null });

// Learned words rank first and are offered from the first letter.
p.learn('bob', '');
p.learn('bob', '');
r = p.suggest('b', '', 4);
console.log('b (after learning bob) ->', r.suggestions.join(', '));
assert.deepStrictEqual(r.suggestions, ['bob']);
r = p.suggest('bo', '', 4);
assert.strictEqual(r.suggestions[0], 'bob');

// Words not in the list can still be completed once learned.
p.learn('zaphod', '');
assert.deepStrictEqual(p.suggest('zap', '', 4).suggestions, ['zaphod']);

// Next-word prediction from pairs.
p.learn('want', 'i');
p.learn('water', 'i');
p.learn('want', 'i');
assert.deepStrictEqual(p.suggest('', 'i', 4).suggestions, ['want', 'water']);
assert.deepStrictEqual(p.suggest('', '', 4).suggestions, ['bob', 'zaphod']); // sentence starters

// Persisted data survives a reload; unlearn and reset work.
const p2 = Predictor.create(window.BASE_WORDS, store);
assert.deepStrictEqual(p2.suggest('zap', '', 4).suggestions, ['zaphod']);
p2.unlearn('zaphod', '');
assert.deepStrictEqual(p2.suggest('zap', '', 4).suggestions, []);
p2.reset();
assert.deepStrictEqual(p2.suggest('bo', '', 4).suggestions.includes('bob'), false);

console.log('All prediction tests passed.');
