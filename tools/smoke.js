// Usage: node_modules\electron\dist\electron.exe tools\smoke.js <output.png>
// Loads the app in a window with a throw-away profile, drives it with
// synthetic key presses, checks the behaviour and saves a screenshot.
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const os = require('os');
const path = require('path');

app.setPath('userData', fs.mkdtempSync(path.join(os.tmpdir(), 'speak-smoke-')));
const shot = process.argv[2] || path.join(os.tmpdir(), 'speak-smoke.png');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 1200, height: 900, show: true, backgroundColor: '#000',
    webPreferences: { contextIsolation: true, sandbox: true }
  });
  await win.loadFile(path.join(__dirname, '..', 'index.html'));
  const js = (code) => win.webContents.executeJavaScript(code);
  const key = (k) => js(`document.dispatchEvent(new KeyboardEvent('keydown',{key:${JSON.stringify(k)},bubbles:true}))`);
  const state = () => js(`({
    word: document.getElementById('word').textContent,
    sugg: [...document.querySelectorAll('.suggestion')].map(e => e.textContent),
    dim: [...document.querySelectorAll('.letter.dim')].map(e => e.textContent).join(''),
    current: (document.querySelector('.current') || {}).textContent || null
  })`);
  const click = (txt) => js(`[...document.querySelectorAll('.letter,.suggestion')].find(e => e.textContent === ${JSON.stringify(txt)}).click()`);
  const out = {};
  const fail = [];
  const check = (name, cond, extra) => { out[name] = cond ? 'ok' : 'FAIL ' + JSON.stringify(extra); if (!cond) fail.push(name); };

  try {
    // Clicking letters adds them and produces suggestions.
    for (const c of ['H', 'E', 'L']) await click(c);
    let s = await state();
    check('suggestions for HEL', s.word === 'HEL' && s.sugg.length > 0 && s.sugg.every((w) => w.startsWith('HEL')), s);
    check('impossible letters dimmed', s.dim.includes('Z') && !s.dim.includes('P'), s);

    // Run mode: first scanned item is the first suggestion; space picks it.
    await key('ArrowRight');
    s = await state();
    check('scan starts on first suggestion', s.current === s.sugg[0], s);
    const first = s.sugg[0];
    await key(' ');
    s = await state();
    check('space picks suggestion + adds space', s.word === first + ' ', s);
    await key('ArrowLeft');

    // Learning: type a made-up word, finish it, clear. It should be offered next time.
    for (const c of ['Z', 'Q', 'X', '_']) await click(c);
    await key('Enter');
    for (const c of ['Z', 'Q']) await click(c);
    s = await state();
    check('learned word offered from 2 letters', s.sugg[0] === 'ZQX', s);

    // Backspace over the space un-learns it.
    await key('Enter'); // learns the partial ZQ
    for (const c of ['Z', 'Q', 'X', '_']) await click(c);
    await key('Backspace');
    await key('Backspace');
    await key('Backspace');
    await key('Backspace');
    s = await state();
    check('backspace to empty', s.word === '', s);

    // Next-word prediction: "I WANT" twice, then "I " should offer WANT.
    for (let i = 0; i < 2; i++) {
      for (const c of ['I', '_', 'W', 'A', 'N', 'T']) await click(c);
      await key('Enter');
    }
    await click('I'); await click('_');
    s = await state();
    check('next-word prediction', s.sugg[0] === 'WANT', s);
    await key('Enter');

    // Settings: suggestions last; prediction off removes them.
    for (const c of ['H', 'E', 'L']) await click(c);
    await js(`document.querySelector('[data-setting=first]').click()`);
    await key('ArrowRight');
    s = await state();
    check('suggestions-last scan starts on a letter', s.current && s.current.length === 1, s);
    await key('ArrowLeft');
    await js(`document.querySelector('[data-setting=predict]').click()`);
    s = await state();
    check('prediction off clears suggestions + dimming', s.sugg.length === 0 && s.dim === '', s);
    await js(`document.querySelector('[data-setting=predict]').click()`);
    await js(`document.querySelector('[data-setting=first]').click()`);

    // Screenshot of a mid-word state.
    s = await state();
    await key('ArrowRight');
    await sleep(800);
    const img = await win.webContents.capturePage();
    fs.writeFileSync(shot, img.toPNG());
  } catch (e) {
    fail.push('exception: ' + e.message);
  }
  console.log(JSON.stringify(out, null, 2));
  console.log(fail.length ? 'FAILED: ' + fail.join(', ') : 'ALL PASSED');
  app.exit(fail.length ? 1 : 0);
});
