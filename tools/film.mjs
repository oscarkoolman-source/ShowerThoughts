// node tools/film.mjs <slug>   Prepares videos/<slug>/film from the engine and writes index.html from film/shots.json:
// [{"id":"s1","at":0,"for":2.8}, …]. Shots may overlap by about half a second for a transition. Run again after changing shots.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process';
const slug = process.argv[2], V = `videos/${slug}`, F = V + '/film'; if (!/^[a-z0-9-]+$/.test(slug || '') || !existsSync(V + '/voice.mp3')) throw new Error('Needs a slug with a voice.mp3');
if (!existsSync(F + '/lib.js')) { mkdirSync(F + '/scenes', { recursive: true }); for (const f of ['lib.js', 'art.js', 'style.css', 'hyperframes.json', 'vendor', 'assets']) cpSync('engine/' + f, `${F}/${f}`, { recursive: true }); writeFileSync(F + '/package.json', JSON.stringify({ name: slug, private: true, type: 'module' })); writeFileSync(F + '/meta.json', JSON.stringify({ id: slug, name: slug })); }
cpSync(V + '/voice.mp3', F + '/assets/voice.mp3');
const secs = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', V + '/voice.mp3']); if (!existsSync(F + '/shots.json')) { console.log(`Film folder ready. Voice is ${secs.toFixed(2)} s. Write film/shots.json and film/scenes/*.js, then run this again.`); process.exit(); }
const shots = JSON.parse(readFileSync(F + '/shots.json', 'utf8')), end = +Math.max(secs + .6, ...shots.map(s => s.at + s.for)).toFixed(2); let cover = 0;
for (const s of shots) { if (!/^s\d+$/.test(s.id) || !(s.for > 0)) throw new Error('Bad shot ' + JSON.stringify(s)); if (s.at > cover + .001) throw new Error(`Nothing on screen from ${cover} to ${s.at}`); cover = Math.max(cover, s.at + s.for); } if (cover < secs) throw new Error(`Shots end at ${cover}, the voice at ${secs}`);
const long = shots.filter(s => s.for > 8).map(s => s.id); if (long.length) console.log('Longer than 8 s, so make sure something keeps happening:', long.join(' '));
const scenes = readdirSync(F + '/scenes').filter(f => f.endsWith('.js')).sort(), defs = existsSync(F + '/defs.svg') ? readFileSync(F + '/defs.svg', 'utf8') : '';
writeFileSync(F + '/index.html', `<!doctype html>
<html lang="en" data-resolution="portrait"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" /><title>${slug}</title><link rel="stylesheet" href="style.css" /><script src="vendor/gsap.min.js"></script></head>
<body><div id="root" data-composition-id="main" data-start="0" data-duration="${end}" data-width="1080" data-height="1920">
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs}</defs></svg>
${shots.map((s, i) => `<section id="${s.id}" class="clip" data-start="${s.at}" data-duration="${s.for}" data-track-index="${i % 2}"></section>`).join('\n')}
<audio id="voice" data-start="0" data-duration="${(Math.floor(secs * 100) / 100).toFixed(2)}" data-track-index="2" data-volume="1" src="assets/voice.mp3"></audio></div>
<script src="lib.js"></script><script src="art.js"></script>${scenes.map(f => `<script src="scenes/${f}"></script>`).join('')}
<script>window.__timelines["main"] = TL; TL.seek(0);</script></body></html>
`); console.log(`index.html written: ${shots.length} shots, ${end} s.`);
