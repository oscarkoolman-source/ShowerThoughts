/* Core helpers: deterministic, seek-safe. All times are absolute film seconds. */
window.__timelines = window.__timelines || {};
const TL = gsap.timeline({ paused: true });
const C = {
  night:'#170F3A', indigo:'#2A1B5E', violet:'#4A329C', lilac:'#8F78DB', plum:'#4B174F', wine:'#6B1637',
  coral:'#FF5F4A', red:'#E2323F', crim:'#A31C3C', amber:'#FFB02E', gold:'#FFD666', cream:'#FFF1D8', sand:'#F2CFA0',
  cola:'#5C2219', colaD:'#34110F', colaL:'#8E3D20', foam:'#E9B98A',
  aqua:'#38D3DE', teal:'#0F8F9F', deep:'#0A4F60', abyss:'#07303F', mint:'#B4F3E6',
  lime:'#BCEB3B', limeD:'#7FB51C', mag:'#E5489F', pink:'#FF9DA8', skin:'#D08254', skinD:'#AC6040', hair:'#2B1436'
};
let _u = 0; const uid = p => p + (++_u);
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const J = (n, f) => range(n, f).join('');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const eout = k => 1 - Math.pow(1 - clamp(k), 3);
/* markup */
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
const R = (x, y, w, h, r, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const E = (x, y, rx, ry, f, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${e}/>`;
const O = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const L = (d, s, w, e = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const G = (c, inner, e = '') => `<g class="${c}" ${e}>${inner}</g>`;
/* placed group: outer = placement, inner (class c) = animated about its own origin */
const at = (x, y, inner, o = {}) => `<g transform="translate(${x} ${y}) rotate(${o.r || 0}) scale(${o.sx || o.s || 1} ${o.s || 1})"><g class="${o.c || ''}">${inner}</g></g>`;
const clip = (shape, inner) => { const i = uid('cp'); return `<clipPath id="${i}">${shape}</clipPath><g clip-path="url(#${i})">${inner}</g>`; };
const T = (x, y, s, size, f, e = '', font = 'd') => `<text x="${x}" y="${y}" class="f${font}" font-size="${size}" fill="${f}" text-anchor="middle" ${e}>${s}</text>`;
const BG = f => R(-1500, -1500, 4080, 4920, 0, f);

/* one shot = one .clip section in index.html */
function shot(id, build) {
  const sec = document.getElementById(id), t0 = +sec.dataset.start, t1 = t0 + +sec.dataset.duration;
  sec.innerHTML = `<div class="in"><svg class="art" viewBox="0 0 1080 1920"></svg><div class="type"></div></div>`;
  const inn = sec.firstChild, svg = inn.firstChild, type = inn.lastChild;
  const $ = s => typeof s === 'string' ? sec.querySelector(s) : s;
  const $$ = s => typeof s === 'string' ? [...sec.querySelectorAll(s)] : (s.length !== undefined ? [...s] : [s]);
  const prep = els => els.forEach(e => { if (e instanceof SVGElement && !e.__o) { e.__o = 1; gsap.set(e, { svgOrigin: '0 0' }); } });
  const a = {
    t0, t1, sec, inn, $, $$,
    draw(m) { svg.innerHTML = m; prep([...svg.querySelectorAll('g[class]')]); },
    ft(s, f, v, t, d = .5, e = 'power3.out', st = 0) { const x = $$(s); if (!x.length) throw Error(id + ' missing ' + s); prep(x); x.forEach((el, i) => TL.fromTo(el, f, { ...v, duration: d, ease: e, immediateRender: true }, t + i * st)); },
    to(s, v, t, d = .5, e = 'power2.inOut', st = 0) { const x = $$(s); if (!x.length) throw Error(id + ' missing ' + s); prep(x); x.forEach((el, i) => TL.to(el, { ...v, duration: d, ease: e }, t + i * st)); },
    pop(s, t, st = .08, d = .5, e = 'back.out(1.9)') { this.ft(s, { scale: 0 }, { scale: 1 }, t, d, e, st); },
    fade(s, t, d = .3, to = 1) { this.ft(s, { opacity: 1 - to }, { opacity: to }, t, d, 'none'); },
    out(s, t, d = .25) { this.to(s, { opacity: 0 }, t, d, 'none'); },
    /* procedural: fn(localSeconds) is a pure function of time */
    proc(fn, a0 = t0, a1 = t1) { const o = { _v: -1, set p(v) { this._v = v; fn(v); }, get p() { return this._v < 0 ? 0 : this._v; } }; fn(0); TL.fromTo(o, { p: 0 }, { p: a1 - a0, duration: a1 - a0, ease: 'none', immediateRender: false }, a0); },
    sway(s, amp, per, ph = 0, prop = 'r') { const x = $$(s); this.proc(t => x.forEach((el, i) => { const v = Math.sin((t / per + ph + i * .23) * 6.2832) * amp; el.setAttribute('transform', prop === 'r' ? `rotate(${v.toFixed(2)})` : prop === 'y' ? `translate(0 ${v.toFixed(2)})` : `translate(${v.toFixed(2)} 0)`); })); },
    /* n sprites moved by fn(i, t) -> {x,y,s,r,o} */
    swarm(host, n, mk, fn, a0 = t0, a1 = t1) {
      const h = $(host); h.insertAdjacentHTML('beforeend', J(n, i => `<g>${mk(i)}</g>`)); const k = [...h.children].slice(-n);
      this.proc(t => k.forEach((g, i) => { const q = fn(i, t); if (!q || q.o === 0 || q.s === 0) { g.setAttribute('visibility', 'hidden'); return; } g.setAttribute('visibility', 'inherit'); g.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${(q.r || 0).toFixed(1)}) scale(${(q.s ?? 1).toFixed(3)})`); g.setAttribute('opacity', (q.o ?? 1).toFixed(2)); }), a0, a1);
    },
    /* progressive path drawing with a large normalised length */
    trace(s, t, d, e = 'power1.inOut', st = 0) { $$(s).forEach((p, i) => { p.setAttribute('pathLength', 10000); p.setAttribute('stroke-dasharray', '10000 10000'); TL.fromTo(p, { attr: { 'stroke-dashoffset': 10000 }, opacity: 0 }, { attr: { 'stroke-dashoffset': 0 }, duration: d, ease: e, immediateRender: true }, t + i * st); TL.set(p, { opacity: 1 }, t + i * st + .001); }); },
    /* camera on group .cam: keyframes [t, cx, cy, zoom, ease] */
    cam(kf, s = '.cam') { const el = $(s); const g = t => { let k = kf[0]; for (let i = 1; i < kf.length; i++) { const p = kf[i - 1], q = kf[i]; if (t >= q[0]) { k = q; continue; } if (t > p[0]) { const m = (q[4] || ease)((t - p[0]) / (q[0] - p[0])); const z = Math.exp(lerp(Math.log(p[3]), Math.log(q[3]), m)); k = [t, lerp(p[1], q[1], m), lerp(p[2], q[2], m), z]; } break; } return k; }; this.proc(t => { const k = g(t + t0); el.setAttribute('transform', `translate(${(540 - k[1] * k[3]).toFixed(2)} ${(960 - k[2] * k[3]).toFixed(2)}) scale(${k[3].toFixed(4)})`); }); },
    /* typography: words may be accented with *stars*; at = time or per-word times */
    text(str, o) {
      const d = document.createElement('div'); d.className = 'tx ' + (o.f === 's' ? 'sup' : 'dis');
      const al = o.al || 'center'; let n = 0;
      d.innerHTML = str.split('|').map(l => '<div class="ln">' + l.split(' ').map(w => { const ac = /^\*.*\*$/.test(w); if (ac) w = w.slice(1, -1); w = w.replace(/_/g, ' '); n++; return `<span class="m"><span class="w"${ac ? ` style="color:${o.ac || C.amber}"` : ''}>${w}</span></span>`; }).join(' ') + '</div>').join('');
      Object.assign(d.style, { left: o.x + 'px', top: o.y + 'px', fontSize: o.s + 'px', color: o.c || C.cream, textAlign: al, lineHeight: o.lh || (o.f === 's' ? 1.18 : 1.0), transform: `translate(${al === 'center' ? '-50%' : al === 'right' ? '-100%' : '0'},-50%) rotate(${o.r || 0}deg)` });
      if (o.w) d.style.fontWeight = o.w; if (o.ls) d.style.letterSpacing = o.ls; type.appendChild(d);
      const ws = [...d.querySelectorAll('.w')], T0 = Array.isArray(o.at) ? o.at : null, st = o.st ?? .07, sty = o.in || 'rise';
      const F = { rise: [{ yPercent: 120, rotation: 4 }, { yPercent: 0, rotation: 0 }, .55, 'power4.out'], drop: [{ yPercent: -120 }, { yPercent: 0 }, .5, 'power4.out'], slam: [{ scale: 1.7, opacity: 0 }, { scale: 1, opacity: 1 }, .32, 'power4.in'], pop: [{ scale: 0, rotation: -8 }, { scale: 1, rotation: 0 }, .5, 'back.out(1.8)'], slide: [{ xPercent: -110 }, { xPercent: 0 }, .55, 'power4.out'] }[sty];
      if (sty === 'slam' || sty === 'pop') d.classList.add('free');
      ws.forEach((w, i) => { if (T0 && T0[i] < 0) return; const t = Math.max(0, (T0 ? (T0[i] ?? T0[T0.length - 1]) : o.at + i * st) - (sty === 'slam' ? .2 : .06)); TL.fromTo(w, F[0], { ...F[1], duration: F[2], ease: F[3], immediateRender: true }, t); if (sty !== 'slam') { gsap.set(w, { opacity: 0 }); TL.set(w, { opacity: 1 }, t); } });
      if (o.out) { d.classList.contains('free') ? TL.to(ws, { opacity: 0, duration: .22, ease: 'none' }, o.out) : TL.to(ws, { yPercent: o.od === 'down' ? 125 : -125, duration: .32, ease: 'power3.in', stagger: .02 }, o.out); if (!d.classList.contains('free')) TL.set(ws, { opacity: 0 }, o.out + .34 + ws.length * .02); }
      return d;
    },
    /* entrances over the previous (overlapping) shot */
    enter(kind, d = .6, o = {}) {
      const W = 1080, H = 1920, clr = o.c;
      let band; if (clr) { svg.insertAdjacentHTML('beforeend', `<path fill="${clr}"/>`); band = svg.lastElementChild; }
      const f = k => {
        if (k >= 1) { inn.style.clipPath = 'none'; if (band) band.setAttribute('d', ''); return; }
        let p, b = '';
        if (kind === 'iris') { p = `circle(${(eout(k) * 1150).toFixed(1)}px at ${o.x ?? 540}px ${o.y ?? 960}px)`; inn.style.clipPath = p; if (band) { const r = eout(k) * 1150, q = r - 60 * (1 - k * .5); band.setAttribute('fill-rule', 'evenodd'); const c = z => z > 0 ? `M${(o.x ?? 540) - z},${o.y ?? 960}a${z},${z} 0 1 0 ${2 * z},0a${z},${z} 0 1 0 ${-2 * z},0Z` : ''; band.setAttribute('d', c(r) + c(q)); } return; }
        const m = ease(k), pts = [];
        const wave = u => Math.sin(u * 7 + k * 9) * 46 + Math.sin(u * 13 - k * 6) * 20;
        if (kind === 'rise' || kind === 'fall') { const up = kind === 'rise', y = up ? lerp(H + 90, -160, m) : lerp(-90, H + 160, m); for (let i = 0; i <= 24; i++) pts.push([i * 45, y + wave(i / 24)]); const e = up ? H + 5 : -5; p = 'M' + pts.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L') + `L${W} ${e}L0 ${e}Z`; const s = up ? 1 : -1; b = 'M' + pts.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L') + 'L' + pts.slice().reverse().map(q => q[0] + ' ' + (q[1] + s * 80).toFixed(1)).join('L') + 'Z'; }
        else { const l = kind === 'left', x = l ? lerp(W + 330, -330, m) : lerp(-330, W + 330, m), sl = l ? 170 : -170, e = l ? W + 5 : -5; p = `M${x + sl} 0L${x - sl} ${H}L${e} ${H}L${e} 0Z`; const w = l ? 60 : -60; b = `M${x + sl} 0L${x - sl} ${H}L${x - sl + w} ${H}L${x + sl + w} 0Z`; }
        inn.style.clipPath = `path("${p}")`; if (band) band.setAttribute('d', b);
      };
      this.proc(t => f(t / d), t0, t0 + d);
    },
    leave(v, t, d = .5, e = 'power3.in') { TL.to(inn, { ...v, duration: d, ease: e }, t); }
  };
  build(a);
}
