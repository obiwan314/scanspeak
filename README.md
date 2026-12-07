# ScanSpeak

**A free, offline Windows app that lets someone who cannot speak build words and say them aloud using a single key press.**

ScanSpeak highlights the letters of the alphabet one at a time. When the highlight reaches the letter you want, you press the space bar to choose it. Chosen letters build up into words, and the computer speaks them. If you can press one key reliably, you can use it.

![ScanSpeak in use: the phrase "I NEED HEL" on the word line, four suggested words (HELP, HELD, HELPFUL, HELLO) with the first one highlighted by the scan, and the alphabet below with letters that cannot continue a word dimmed.](docs/screenshot.png)

*Spelling "I NEED HEL" while the scan is running. The scan is on the first suggestion, HELP; letters that cannot continue a known word are dimmed and skipped.*

> ScanSpeak is a prototype. It has not been tested with the people it is meant for, or with any specific switch hardware. It is not a medical device and is not a replacement for a professionally assessed communication system.

---

## Is this for you?

**It may be a good fit if…**

- You (or the person you support) can press one key, or one switch, reliably and on purpose, but cannot use a regular keyboard, speak, or use eye tracking.
- You can spell, and want to communicate with letters and words rather than pictures or symbols.
- You want something simple, free, and private, with nothing to sign up for and no internet connection needed.
- You want a quick way to try letter-scanning before investing in a dedicated communication device.
- You are comfortable downloading and running an unsigned Windows program (see *Download*), or have someone nearby who can do that for you.

**It is probably not a good fit if…**

- The person cannot spell, or needs picture or symbol based communication.
- Pressing a key is not reliable for them. ScanSpeak needs exactly one deliberate press per choice, with timing that is right for the person. (If your switch can send a space-bar key press, it should work, but this has not been tried with real switches.)
- You need to communicate quickly. Scanning is slow by nature (see *Speed*).
- You need a language other than English, numbers, punctuation, saved phrases, or pre-written quick messages. None of these exist yet.
- You need professional support or a device that has been clinically validated.

---

## What it does

### The screen

A black window with large bright blue letters, designed to be easy to see:

1. **Button bar** at the top, with Run/Stop, a speed slider, Delete, Clear, Speak, and a voice picker. A second row holds the prediction settings.
2. **The word line**: the word you are building, in large type, with a blinking cursor.
3. **A row of suggested words** (appears once you have started spelling).
4. **The alphabet**, A to Z, followed by an underscore `_` that stands for a space.

### Choosing letters

- Press **Run** (or the right arrow key). The highlight moves through the items one at a time, with an underline and a light blue background tint.
- Press the **space bar** when the item you want is highlighted. It is added to the word, and the highlight starts again from the beginning.
- Choose the **`_`** at the end to add a space between words.
- You can also **click** any letter or suggestion with a mouse, which is useful for a helper or a person who can point but not type.
- Or just **type on the keyboard**. Pressing a letter key (A to Z, either case) adds that letter straight away, with or without Run. This suits a helper, or a person who can type slowly but wants prediction and speech. Typed letters work with word prediction exactly like scanned ones. Held-down keys do not repeat, and shortcuts such as Ctrl+C are ignored.

### Speed

- The time the highlight rests on each item is adjustable from **3 seconds (slowest) to 0.3 seconds (fastest)** in ten steps, using the slider or the up/down arrow keys. It can be changed while running.

### Correcting and finishing

| Key | Action |
|---|---|
| **A to Z** | Type that letter (works whether or not scanning is running) |
| **Space** | While scanning: choose the highlighted item. When scanning is stopped: type a space |
| **Backspace** | Remove the last letter |
| **Enter** | Speak the word aloud, then clear it and start fresh (there is no "are you sure?") |
| **/** | Speak the current text aloud |
| **→ / ←** | Start / stop the scanning |
| **↑ / ↓** | Faster / slower |

The same actions are available as buttons on screen.

### Speaking

- Uses the **voices already installed on Windows**, so it works offline.
- Choose the voice from the drop-down; your choice is remembered. More voices can be added in Windows Settings (Time & language, then Speech).
- Windows voices sound somewhat robotic. There is no cloud or "natural" voice option.
- Nothing is spoken automatically. The word is spoken when you press **Enter** (which then clears it for the next one), or when you press **/** or click Speak to hear it without clearing. Optionally, a suggested word can be spoken the moment it is picked.

### Word prediction (optional, on by default)

Because scanning is slow, ScanSpeak tries to save you letters:

- **Suggestions:** after two letters, up to four likely words are offered (for example, `HEL` offers HELP, HELD, HELPFUL, HELLO). They become part of the scan, so choosing one takes a single press. They can be scanned **before** or **after** the letters.
- **Skipping unlikely letters:** letters that cannot continue any known word are dimmed and skipped, shortening the scan. They stay clickable. Words not in the built-in list (names, unusual words) may have letters skipped; this can be switched off.
- **Learning:** ScanSpeak remembers the words you finish and offers them first, from the very first letter, so your names, places and favourite words rise to the top. It also learns which words tend to follow which, and suggests the next word after a space.
- Everything it has learned can be erased with **Forget learned words**, and prediction (including learning) can be turned off completely.

---

## Speed: what to expect

Plain scanning visits items in order, so letters near the end of the alphabet take longer. At the default setting (1.5 seconds per item), reaching a typical letter takes **about 20 seconds**, and the longest wait is about 40 seconds. Word prediction and letter skipping reduce this a lot once a word is under way, and a faster setting helps if the person's reaction time allows. Even so, expect communication to be slow. This is normal for single-switch letter scanning.

---

## Privacy

- **Everything stays on your computer.** There is no account, no internet connection, no tracking, and nothing is sent anywhere.
- The words ScanSpeak learns are stored locally in the app's own data. They can be erased at any time with the Forget button.

---

## What you need

- A **Windows** PC (developed and tested on Windows 11; other systems are untested).
- One key or switch that sends a **space bar** press.
- To run the downloaded app, nothing else. (Node.js is only needed to run from source.)

## Download

Get the latest Windows version from the **[Releases page](https://github.com/obiwan314/scanspeak/releases/latest)**:

- **`ScanSpeak-Setup-x.y.z.exe`**: a normal installer (Start menu entry, can be uninstalled).
- **`ScanSpeak-x.y.z-portable.exe`**: a single file that runs without installing, handy for a shared computer or a USB stick.

No Node.js is needed for either. Each file is about 80 MB.

**Windows will probably warn you the first time.** ScanSpeak is not code-signed (certificates cost money each year), so Windows SmartScreen may say "Windows protected your PC". Click **More info**, then **Run anyway**. The release notes list a SHA-256 checksum for each file so you can confirm your download is the one that was published (`Get-FileHash <file>` in PowerShell).

## Getting started from source

If you would rather run it from the source code, install [Node.js](https://nodejs.org) and then:

```
npm install
npm start
```

Press **Run** (or the right arrow) and use the space bar to choose letters. To build the Windows installer and portable app yourself, run `npm run dist` (the files appear in `dist/`).

---

## Known limitations

- English only, letters A to Z; no numbers or punctuation.
- No saved phrases or quick messages.
- One user profile; learned words are shared by everyone who uses the app on that computer account.
- Colours and letter size are fixed (the letters scale with the window).
- No support for eye tracking, head tracking, or switch-specific features such as auto-calibration or two-switch scanning.
- Enter clears the word immediately (after speaking it), so an accidental press loses the text.
- Prototype: not tested with end users.

---

## Project files

| File | Purpose |
|---|---|
| `specification.md` | The requirements the app was built from |
| `LICENSE`, `THIRD_PARTY_NOTICES.md` | License and third-party attributions |
| `main.js` | Electron startup |
| `index.html`, `styles.css`, `renderer.js` | The interface and scanning logic |
| `predict.js`, `words.js` | Word prediction and the built-in word list |
| `tools/` | Test and build helpers (word list, icon, screenshot, tests) |
| `build/` | App icon |
| `docs/` | README screenshot |

---

## License

ScanSpeak's source code is released under the **MIT License**: you are free to use, copy, modify and share it, including commercially, as long as you keep the copyright notice and license text (see [`LICENSE`](LICENSE)). Copyright (c) 2026 William Reichardt.

The built-in word list is third-party data with different terms (educational and personal/research use; not recommended for commercial use without a separate license). See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) before distributing ScanSpeak commercially.
