// node tools/thumb.mjs <slug>   Turns videos/<slug>/thumbnail.html (1280×720) into thumbnail.png.
import { createRequire } from 'node:module'; import { existsSync, statSync } from 'node:fs'; import { resolve } from 'node:path'; import { execSync } from 'node:child_process';
const need = createRequire(import.meta.url); let pw; try { pw = need('playwright'); } catch { pw = need(execSync('npm root -g').toString().trim() + '/playwright'); }
const V = `videos/${process.argv[2]}`; if (!existsSync(V + '/thumbnail.html')) throw new Error('No thumbnail.html');
const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }); await p.goto('file://' + resolve(V, 'thumbnail.html')); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: V + '/thumbnail.png' }); await b.close(); console.log(Math.round(statSync(V + '/thumbnail.png').size / 1024) + ' KB');
