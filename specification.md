# ScanSpeak – Specification

I want to create an electron application. This application displays a window with a black background. It then renders in this window the alphabet A through Z in upper case. The goal being to allow someone who cannot talk the ability to form words. The letters should appear in bright blue. There should be a button bar at the top with controls for this program. A line underneath should contain the formed word. When placed in "run" mode each letter of the alphabet should become underlined in sequence from A to Z, one letter at a time. This rate should be controllable to allow the observer time to make a letter choice. Letters are chosen by hitting the space bar when a letter is selected. The selected letter should appear above the list and the process should continue until a word is formed. The backspace key should remove the most recently selected letter and allow a new one to take its place. The enter key would clear the created word and allow a new one to be created.

## Addendum

After Z add a character to represent a space, shown as an underscore (_). When selected, the selection underscore appears under it, and choosing it adds a space to the word. Also add a light blue background tint to the currently selected letter in addition to the underline.

The up and down arrow keys control the speed slider (up = faster, down = slower).
The right arrow key starts run mode and the left arrow key stops it.
When the window is resized, the letters never appear more than 5 per row (fewer when the window is narrow).
Pressing the / key (or the Speak button) speaks the formed word aloud using the built-in speech synthesis. A voice picker in the button bar chooses the voice; the choice is remembered between sessions.
Each letter (and the underscore space) can also be clicked with the mouse to add it to the word, whether or not run mode is active.

## Word prediction

- A row of up to 4 suggested words appears between the word line and the alphabet. Suggestions complete the partial word being formed (from 2 letters, using a bundled list of common English words in `words.js`, built from `data/` by `tools/build-words.js`) and are ranked by how common the word is.
- Suggestions are part of the scan. By default they are scanned first (before A); a setting switches them to last. They can also be clicked. Choosing one replaces the partial word with the full word plus a space. An optional setting speaks the word as soon as it is picked.
- Letters that cannot continue any known word are dimmed and skipped by the scan (the space `_` is never skipped). They can still be clicked. This can be turned off.
- The app learns from the user: finished words are remembered (when a space is added, or when Enter clears the word), saved locally between sessions, and ranked above the built-in list. Learned words are offered from the first letter. Backspace over a space un-learns that word. A "Forget learned words" button erases everything learned.
- Next-word prediction: after a space (or at the start of a sentence) the suggestions show the words that most often followed the previous word in the user's own history.
- All prediction can be switched off with the "Prediction" setting, which also stops learning.

## Version 1.1: keyboard input

- The letters can also be typed on the physical keyboard, in addition to scanning and clicking. Pressing A to Z (either case) adds that letter to the word immediately, whether or not run mode is active, and works with word prediction and learning like any other input.
- Space still chooses the highlighted item while scanning is running. When scanning is stopped, Space types a space.
- Held-down keys do not repeat, and key combinations using Ctrl, Alt or the Windows key are ignored.
- The Enter key speaks the formed word aloud before clearing it. The Clear word button, and the / key and Speak button, are unchanged: the button clears without speaking, and / or Speak speaks without clearing.
