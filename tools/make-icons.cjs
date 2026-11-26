// Bulgarian Handbook: make every app icon from icons/icon.svg (run by hand, NOT a Netlify build step).
//   node tools/make-icons.cjs [path/to/node_modules/sharp]
// Writes: icons/icon-192.png, icons/icon-512.png, icons/icon-maskable-512.png, apple-touch-icon.png, favicon.ico
// sharp is not a dependency of the site; install it once OUTSIDE the repo, e.g.
//   npm install --prefix "$HOME/.cache/bgh-tools" sharp@0.34.5
//   node tools/make-icons.cjs "$HOME/.cache/bgh-tools/node_modules/sharp"
const fs = require('fs'), path = require('path');
const sharp = require(process.argv[2] ? path.resolve(process.argv[2]) : 'sharp');
const ROOT = path.resolve(__dirname, '..');
const svg = fs.readFileSync(path.join(ROOT, 'icons', 'icon.svg'));
const BG = '#1D6B52'; // the icon's own pine field: icons must be opaque (iOS fills transparency with black)
const png = size => sharp(svg, { density: Math.ceil(72 * size / 180) * 2 }).resize(size, size)
  .flatten({ background: BG }).png({ compressionLevel: 9, palette: true, quality: 100 });
(async () => {
  const jobs = [['icons/icon-192.png', 192], ['icons/icon-512.png', 512],
    ['icons/icon-maskable-512.png', 512], // full-bleed art; the letter sits inside the 80 % safe circle
    ['apple-touch-icon.png', 180]];
  for (const [rel, size] of jobs) {
    await png(size).toFile(path.join(ROOT, rel));
    const m = await sharp(path.join(ROOT, rel)).metadata();
    console.log(rel, m.width + 'x' + m.height, m.hasAlpha ? 'HAS ALPHA' : 'opaque', fs.statSync(path.join(ROOT, rel)).size, 'bytes');
  }
  // favicon.ico: ICO container with PNG frames 16/32/48 (replaces Netlify's default /favicon.ico)
  const sizes = [16, 32, 48];
  const frames = await Promise.all(sizes.map(s => png(s).toBuffer()));
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
  let offset = head.length;
  sizes.forEach((s, i) => {
    const o = 6 + 16 * i;
    head[o] = s; head[o + 1] = s; head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(frames[i].length, o + 8); head.writeUInt32LE(offset, o + 12); offset += frames[i].length;
  });
  fs.writeFileSync(path.join(ROOT, 'favicon.ico'), Buffer.concat([head, ...frames]));
  console.log('favicon.ico', sizes.join('/'), fs.statSync(path.join(ROOT, 'favicon.ico')).size, 'bytes');
})().catch(e => { console.error(e); process.exit(1); });
