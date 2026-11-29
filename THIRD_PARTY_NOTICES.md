# Third-party notices

ScanSpeak's own source code is licensed under the MIT License (see `LICENSE`).
The items below are third-party material with their own terms. The MIT License
in `LICENSE` does **not** apply to them.

## Word list (`words.js`, `data/google-10000-english-no-swears.txt`)

The built-in word list used for word prediction is derived from the
**google-10000-english** project by Josh Kaufman
(https://github.com/first20hours/google-10000-english), specifically the
`google-10000-english-no-swears.txt` file. `words.js` is generated from it by
`tools/build-words.js`, which removes abbreviations and stray fragments.

Its terms, quoted from that project:

> Data files are derived from the *Google Web Trillion Word Corpus*, as
> described by Thorsten Brants and Alex Franz, and distributed by the
> Linguistic Data Consortium. Subsets of this corpus distributed by Peter
> Norvig. Corpus editing and cleanup by Josh Kaufman.
>
> Educational and personal/research use of this data is permitted under the
> LDC license, Norvig's MIT license for his contributions, and US fair use
> doctrine. I do not recommend using this data for commercial purposes without
> licensing it from the Linguistic Data Consortium.

**If you plan to distribute ScanSpeak commercially**, replace this word list
with one whose license allows it (or license the data from the LDC). The rest of
the program works with any list: put one lowercase word per line, most common
first, in a file and run
`node tools/build-words.js <input.txt> words.js`.

## Electron

ScanSpeak runs on Electron (https://www.electronjs.org), which is MIT licensed,
Copyright (c) Electron contributors and Copyright (c) 2013-2020 GitHub Inc.
Electron bundles Chromium and other components under their own licenses; when
you distribute a packaged build, include Electron's `LICENSE` and
`LICENSES.chromium.html` files, which ship with it.
