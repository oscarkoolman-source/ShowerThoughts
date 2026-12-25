shot('s1', a => {
  a.draw(G('cam', BG('url(#gDawn)') + O(800, 560, 210, C.gold, 'opacity=".3"') + O(800, 560, 140, C.gold) + hills(800) + at(130, 960, pine(1.2)) + at(270, 1010, pine(.9)) + at(960, 940, pine(1.1)) + P('M690,800 C560,840 850,880 640,950 C300,1040 60,1130 90,1290 C130,1500 420,1560 380,2200 H1180 C1200,1700 1040,1500 760,1390 C520,1290 560,1190 800,1080 C1010,980 760,870 740,800Z', M.murk) + L('M716,830 C700,870 860,900 730,1000 C460,1120 270,1200 330,1310 C420,1440 720,1480 800,2100', M.murkL, 26, 'class="fl" stroke-dasharray="90 170" opacity=".8"'))
    + at(470, 1935, bust({ face: face('o', 'wide') }), { s: 1.22, c: 'me' })
    + at(800, 1900, G('ar', L('M190,120 C200,-60 120,-120 40,-150', C.amber, 120) + O(34, -168, 62, C.skin) + `<g transform="translate(-30 -40) scale(1.75)">${glass('w', M.murk, M.murkL)}<g class="lf" transform="translate(-6 -120)">${leaf(.5)}</g>${at(-22, -70, bact(13, '#7C4DD6'))}${at(20, -46, bact(10, C.mag, '#A32574'))}${O(24, -110, 5, M.mudD)}${O(-30, -120, 4, M.mudD)}${O(0, -34, 5, M.mudD)}</g>` + O(66, -168, 30, C.skin))));
  roll(a); flow(a);
  a.ft('.ar', { y: 330, rotation: 10 }, { y: 0, rotation: 0 }, .05, .7, 'back.out(1.3)'); a.sway('.pup', 5, .9, 0, 'x');
  a.to('.me', { y: 14 }, 1.4, .25, 'power2.out'); a.to('.me', { rotation: -3 }, 1.5, .5, 'back.out(2)');
  a.cam([[0, 540, 960, 1], [2.7, 540, 930, 1.08, k => k]]);
  a.text('would you|drink|straight from|a *river?*', { x: 504, y: 530, s: 104, at: [-1, -1, -1, .72, 1.12, 1.32, 1.44], ac: '#5E1230', c: '#5E1230', lh: 1.06 });
});
shot('s2', a => {
  const d = 'M700,-700 C980,-400 860,-200 620,-60 C300,120 860,300 520,520 C240,700 420,860 560,960 C700,1080 420,1160 540,1330';
  a.draw(G('cam', BG('#1F6F60') + hills(-900, '#3AA77A', '#2B8A6C', '#237A66') + J(7, i => at([120, 250, 930, 820, 150, 960, 880][i], [360, 520, 300, 640, 900, 900, 480][i], pine([1.1, .8, 1.2, .9, 1.2, .9, .7][i]))) + river(d, 150, C.teal, C.mint)
    + R(-400, 1330, 1900, 1400, 0, C.indigo) + `<g transform="translate(-120 1330) scale(.72 1)">${skyline(21, 330, 360, '#4A329C')}</g>` + G('bl', J(5, i => at(110 + i * 215, 1920, house(190, [470, 610, 540, 660, 480][i], ['#E5489F', '#FF5F4A', '#4A329C', '#0F8F9F', '#FFB02E'][i], ['#A32574', '#A31C3C', '#2A1B5E', '#0A4F60', '#E0851A'][i], 'var(--w)')))) + L('M540,1330 V1940', C.teal, 46) + L('M540,1330 V1940', C.aqua, 24, 'class="pp"')) + at(540, 1500, G('gg', sc(2.6, glass('w', C.aqua, C.mint)))));
  a.enter('rise', .5, { c: C.mint }); flow(a, 420); roll(a);
  a.cam([[2.3, 540, 700, 1.05], [3.0, 540, 760, 1], [4.2, 540, 1010, 1]]);
  a.proc(t => a.$('.bl').style.setProperty('--w', t + a.t0 > 3.95 ? C.gold : '#23144F')); a.trace('.pp', 3.35, .7, 'power1.in');
  a.ft('.bl > g > g', { y: 90 }, { y: 0 }, 3.3, .45, 'back.out(1.6)', .06); a.pop('.gg', 4.75, 0, .5); a.ft('.w', { y: 180 }, { y: 0 }, 4.9, .6, 'power2.out');
  a.text('you kind of|*already* *do*', { x: 504, y: 425, s: 118, at: [4.24, 4.6, 4.76, 4.88, 5.28], ac: C.gold, lh: 1.05 });
});
shot('s3', a => {
  const d = 'M250,560 H790 Q880,560 880,650 V770 Q880,860 790,860 H290 Q200,860 200,950 V1080 Q200,1170 290,1170 H790 Q880,1170 880,1260 V1330 Q880,1420 790,1420 H540';
  const st = [[250, 560], [830, 860], [270, 1170], [830, 1170]];
  a.draw(BG(C.violet) + O(540, 960, 760, '#5B3FB4') + O(540, 960, 480, '#6B4DC6') + '<g transform="translate(0 90)">' + L(d, C.indigo, 78) + L(d, C.aqua, 46, 'class="rt"') + J(1, () => at(250, 560, G('ic', O(0, 0, 118, '#2B8A6C') + clip(O(0, 0, 118), hills(20) + L('M30,10 C-60,40 70,60 -20,130', C.aqua, 44)) + O(0, 0, 118, 'none', `stroke="${C.cream}" stroke-width="12"`))))
    + at(830, 860, G('ic', O(0, 0, 96, C.gold) + J(4, i => L(`M${-48 + i * 32},-52V52`, C.plum, 13)))) + at(270, 1170, G('ic', O(0, 0, 96, C.coral) + O(-26, 8, 26, C.cream) + O(22, -20, 20, C.cream) + O(24, 32, 16, C.cream))) + at(830, 1200, G('ic', O(0, 0, 96, C.mint) + sc(.12, `<g transform="translate(0 560)">${tower()}</g>`))) + at(400, 1580, G('gz', sc(1.7, glass('w', C.aqua, C.mint)))) + G('dr', drop(56, { eyes: 1 })) + '</g>');
  a.enter('iris', .45, { c: C.gold, y: 1300 }); a.trace('.rt', 6.45, 1.0, 'power1.inOut'); a.pop('.ic', 6.2, .18, .4); a.pop('.gz', 6.35, 0, .4);
  const p = a.$('.rt'), n = p.getTotalLength(), k = key([[6.45, 0], [7.45, 1]], ease); a.proc(t => { const T = t + a.t0, u = k(T), q = p.getPointAtLength(n * u); a.$('.dr').setAttribute('transform', T < 6.4 || T > 7.62 ? 'scale(0)' : `translate(${T < 7.45 ? q.x : lerp(540, 400, (T - 7.45) / .17)} ${T < 7.45 ? q.y : lerp(1420, 1460, (T - 7.45) / .17)}) scale(1.25)`); });
  a.ft('.w', { y: 190 }, { y: 0 }, 7.45, .45, 'power2.out'); roll(a, 140);
  a.text('here’s *how*', { x: 504, y: 375, s: 130, at: [6.08, 6.4], ac: C.gold });
});
shot('s4', a => {
  a.draw(BG(M.murkD) + G('st', J(9, i => L(`M${60 + i * 125},-300V2300`, i % 2 ? M.murk : '#6B5C32', 70, 'class="fl" stroke-dasharray="340 180"')))
    + G('sw', '') + R(-20, 1180, 1120, 74, 0, M.steelD) + R(-20, 1180, 1120, 30, 0, M.steel) + J(12, i => R(18 + i * 92, 1140, 34, 250, 12, M.steel) + R(38 + i * 92, 1140, 14, 250, 7, M.steelD)) + G('hr', ''));
  a.enter('fall', .45, { c: M.murkL }); flow(a, 900);
  const it = [[160, 1100, 0, -12, 8.75], [470, 1085, 1, 9, 8.95], [830, 1095, 0, 16, 9.2], [330, 985, 1, -16, 9.75], [680, 965, 0, -6, 10.0], [930, 960, 1, 24, 10.25], [150, 930, 1, 30, 10.65], [510, 890, 1, -28, 10.9], [780, 850, 1, 10, 11.1]];
  a.swarm('.sw', it.length, i => it[i][2] ? leaf([1.5, 1.7, 1.3][i % 3], ...[[M.leaf, M.leafD], ['#F2A53A', '#C9741C'], ['#E8603C', '#B43A28']][i % 3]) : branch(1.15), (i, t) => { const [x, y, , r, h] = it[i], T = t + a.t0, q = T - h; if (q < -.8) return null; if (q < 0) return { x: x + Math.sin(q * 6 + i) * 60, y: y + q * 1750, r: r + q * 190 }; const b = Math.exp(-q * 7) * Math.sin(q * 26) * 36; return { x, y: y - Math.abs(b), r: r + b * .3 + Math.sin(T * 5 + i) * 2 }; });
  a.swarm('.hr', 7, i => drop(40 + i % 3 * 10, { eyes: 1 }), (i, t) => { const p = (t * .85 + (i * .43) % 1) % 1; return { x: 120 + i * 140 + Math.sin(p * 9 + i) * 14, y: 1290 + p * 800, s: Math.min(1, p * 6), r: Math.sin(p * 8 + i) * 10 }; });
  a.text('*screens* catch', { x: 504, y: 355, s: 100, at: [8.96, 9.6], ac: C.gold }); a.text('branches &amp; leaves', { x: 504, y: 470, s: 79, at: [9.92, 10.48, 10.64] });
});
