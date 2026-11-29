// Usage: node_modules\electron\dist\electron.exe tools\screenshot.js
// Takes the README screenshot (docs/screenshot.png) using a throw-away profile,
// so none of the real user's learned words can appear in it.
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const os = require('os');
const path = require('path');

app.setPath('userData', fs.mkdtempSync(path.join(os.tmpdir(), 'speak-shot-')));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 1200, height: 900, useContentSize: true, show: true, backgroundColor: '#000',
    webPreferences: { contextIsolation: true, sandbox: true }
  });
  await win.loadFile(path.join(__dirname, '..', 'index.html'));
  const js = (code) => win.webContents.executeJavaScript(code);
  const click = (txt) => js(`[...document.querySelectorAll('.letter,.suggestion')].find(e => e.textContent === ${JSON.stringify(txt)}).click()`);

  // "I NEED HEL" with the scan running and the first suggestion highlighted.
  for (const c of 'I_NEED_HEL') await click(c === '_' ? '_' : c);
  await js(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))`);
  // The real mouse pointer may be over the window; don't let it show a hover tint.
  await win.webContents.insertCSS('.letter:hover, .suggestion:hover { background: none !important; }');
  await sleep(900);

  let img = await win.webContents.capturePage();
  const { width } = img.getSize();
  if (width > 1400) img = img.resize({ width: 1400, quality: 'best' });
  const out = path.join(__dirname, '..', 'docs', 'screenshot.png');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, img.toPNG());
  console.log('Wrote', out, img.getSize());
  app.exit(0);
});
