// Prints the CSP hashes of the inline <script> and <style> in index.html and checks them against netlify.toml.
// Usage (from the repo root):  node tools/csp-hashes.mjs     exit code 0 = OK, 1 = netlify.toml needs the printed hash
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const toml = readFileSync(new URL('../netlify.toml', import.meta.url), 'utf8');
if (html.includes('\r')) {
  console.error('index.html has CRLF line endings, so its hash will not match the LF file Netlify serves. Run: git add --renormalize . && git checkout -- index.html');
  process.exit(1);
}
const sha = s => "'sha256-" + createHash('sha256').update(s, 'utf8').digest('base64') + "'";
let bad = 0;
for (const [tag, directive] of [['script', 'script-src'], ['style', 'style-src-elem']]) {
  const blocks = [...html.matchAll(new RegExp('<' + tag + '>([\\s\\S]*?)</' + tag + '>', 'g'))];
  if (blocks.length !== 1) { console.error('Expected exactly one plain <' + tag + '> in index.html, found ' + blocks.length); process.exit(1); }
  const h = sha(blocks[0][1]);
  const ok = toml.includes(directive + ' ' + h);
  if (!ok) bad++;
  console.log((ok ? 'OK   ' : 'FIX  ') + directive + ' ' + h);
}
process.exit(bad ? 1 : 0);
