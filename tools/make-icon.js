// Usage: node_modules\electron\dist\electron.exe tools\make-icon.js
// Draws the ScanSpeak icon (a lit-up, underlined letter on black, like the app's
// scan highlight) and writes build/icon.png and build/icon.ico.
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const os = require('os');
const path = require('path');

app.setPath('userData', fs.mkdtempSync(path.join(os.tmpdir(), 'speak-icon-')));

const SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="glow" cx="50%" cy="45%" r="60%">
      <stop offset="0" stop-color="#0b2a4a"/>
      <stop offset="1" stop-color="#000"/>
    </radialGradient>
    <filter id="blur" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="14"/>
    </filter>
  </defs>
  <rect x="8" y="8" width="496" height="496" rx="104" fill="url(#glow)" stroke="#1e90ff" stroke-width="10"/>
  <!-- the scan highlight tile -->
  <rect x="116" y="84" width="280" height="344" rx="36" fill="#4db8ff" fill-opacity="0.28"/>
  <!-- glow behind the letter -->
  <text x="256" y="336" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="330"
        text-anchor="middle" fill="#1e90ff" filter="url(#blur)">S</text>
  <text x="256" y="336" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="330"
        text-anchor="middle" fill="#4db8ff">S</text>
  <!-- the scan underline -->
  <rect x="150" y="372" width="212" height="26" rx="13" fill="#4db8ff"/>
</svg>`;

const SIZES = [16, 24, 32, 48, 64, 128, 256];

function buildIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const entries = images.map(({ size, png }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt16LE(1, 4);   // colour planes
    e.writeUInt16LE(32, 6);  // bits per pixel
    e.writeUInt32LE(png.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += png.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...images.map((i) => i.png)]);
}

app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, webPreferences: { sandbox: true } });
  await win.loadURL('about:blank');
  const sizes = [...SIZES, 512];
  const dataUrls = await win.webContents.executeJavaScript(`(async () => {
    const svg = ${JSON.stringify(SVG)};
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await img.decode();
    return ${JSON.stringify(sizes)}.map((s) => {
      const c = document.createElement('canvas');
      c.width = c.height = s;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, s, s);
      return c.toDataURL('image/png');
    });
  })()`);
  const pngs = dataUrls.map((u) => Buffer.from(u.split(',')[1], 'base64'));
  const outDir = path.join(__dirname, '..', 'build');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'icon.png'), pngs[pngs.length - 1]);
  fs.writeFileSync(path.join(outDir, 'icon.ico'), buildIco(SIZES.map((size, i) => ({ size, png: pngs[i] }))));
  console.log('Wrote build/icon.png and build/icon.ico');
  app.exit(0);
});
