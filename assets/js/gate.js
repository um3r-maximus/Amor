/* Builds the SVG artwork: carved Mughal doors, arch frame, palace skyline and lanterns.
   Everything is vector, so it stays crisp at any size and weighs only a few KB. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const W = 300, H = 560; // doorway design space

  // Ogee (onion) arch path inside the box (x, y, w, h); the curve scales with the width
  function arch(x, y, w, h) {
    const s = w / 300, X = (v) => (x + v * s).toFixed(2), Y = (v) => (y + v * s).toFixed(2);
    const B = (y + h).toFixed(2);
    return `M${X(0)},${B} L${X(0)},${Y(200)} C${X(0)},${Y(120)} ${X(60)},${Y(90)} ${X(110)},${Y(60)} ` +
      `C${X(135)},${Y(45)} ${X(148)},${Y(25)} ${X(150)},${Y(0)} C${X(152)},${Y(25)} ${X(165)},${Y(45)} ${X(190)},${Y(60)} ` +
      `C${X(240)},${Y(90)} ${X(300)},${Y(120)} ${X(300)},${Y(200)} L${X(300)},${B} Z`;
  }

  // Normalised arch for clip-path (objectBoundingBox)
  function archBBox() {
    const p = [[0, 560], [0, 200], [0, 120], [60, 90], [110, 60], [135, 45], [148, 25], [150, 0], [152, 25], [165, 45], [190, 60], [240, 90], [300, 120], [300, 200], [300, 560]]
      .map(([a, b]) => [(a / W).toFixed(4), (b / H).toFixed(4)]);
    const f = (i) => p[i].join(',');
    return `M${f(0)} L${f(1)} C${f(2)} ${f(3)} ${f(4)} C${f(5)} ${f(6)} ${f(7)} C${f(8)} ${f(9)} ${f(10)} C${f(11)} ${f(12)} ${f(13)} L${f(14)} Z`;
  }

  // Wavy wax-seal outline
  function sealPath(cx, cy, r, bumps = 22, amp = 2.2) {
    let d = '';
    for (let i = 0; i <= 120; i++) {
      const t = (i / 120) * Math.PI * 2;
      const rr = r + Math.sin(t * bumps) * amp + Math.sin(t * 5 + 1) * 1.2;
      d += (i ? 'L' : 'M') + (cx + Math.cos(t) * rr).toFixed(2) + ',' + (cy + Math.sin(t) * rr).toFixed(2);
    }
    return d + 'Z';
  }

  function rosette(cx, cy, n, rx, ry, off, cls) {
    let s = '';
    for (let i = 0; i < n; i++) {
      s += `<ellipse cx="${cx}" cy="${cy - off}" rx="${rx}" ry="${ry}" transform="rotate(${(360 / n) * i} ${cx} ${cy})" class="${cls}"/>`;
    }
    return s;
  }

  const defs = `
  <svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <defs>
      <clipPath id="archClip" clipPathUnits="objectBoundingBox"><path d="${archBBox()}"/></clipPath>
      <linearGradient id="gWood" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stop-color="#22060c"/><stop offset=".45" stop-color="#55141f"/><stop offset=".7" stop-color="#4a101b"/><stop offset="1" stop-color="#1c050a"/>
      </linearGradient>
      <linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#8a6a2b"/><stop offset=".35" stop-color="#f3dc9a"/><stop offset=".6" stop-color="#c9a24a"/><stop offset="1" stop-color="#7a5a1e"/>
      </linearGradient>
      <radialGradient id="gStud" cx=".35" cy=".3" r=".75">
        <stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#c9a24a"/><stop offset="1" stop-color="#4a3410"/>
      </radialGradient>
      <radialGradient id="gSeal" cx=".4" cy=".35" r=".8">
        <stop offset="0" stop-color="#fbeab0"/><stop offset=".5" stop-color="#d1ab52"/><stop offset="1" stop-color="#6e4f17"/>
      </radialGradient>
      <radialGradient id="gLanternGlow" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#ffe9b0" stop-opacity=".95"/><stop offset=".5" stop-color="#f0b860" stop-opacity=".45"/><stop offset="1" stop-color="#f0b860" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="gSkyRim" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#1a1236"/><stop offset=".3" stop-color="#07071a"/><stop offset="1" stop-color="#030309"/>
      </linearGradient>
      <pattern id="pJali" width="14" height="14" patternUnits="userSpaceOnUse">
        <rect width="14" height="14" fill="#14040a"/>
        <path d="M7 0.8L8.6 5.4 13.2 7 8.6 8.6 7 13.2 5.4 8.6 0.8 7 5.4 5.4Z" fill="none" stroke="#c9a24a" stroke-width=".7"/>
        <circle cx="7" cy="7" r="1.1" fill="#f3dc9a"/>
        <path d="M0 0L2.2 2.2M14 0L11.8 2.2M0 14L2.2 11.8M14 14L11.8 11.8" stroke="#c9a24a" stroke-width=".6"/>
      </pattern>
      <!-- see-through lattice for the doors, so light from inside glows through -->
      <pattern id="pJaliLit" width="14" height="14" patternUnits="userSpaceOnUse">
        <path d="M7 0.8L8.6 5.4 13.2 7 8.6 8.6 7 13.2 5.4 8.6 0.8 7 5.4 5.4Z" fill="rgba(20,4,10,.55)" stroke="#c9a24a" stroke-width=".9"/>
        <circle cx="7" cy="7" r="1.1" fill="#f3dc9a"/>
        <path d="M0 0L2.2 2.2M14 0L11.8 2.2M0 14L2.2 11.8M14 14L11.8 11.8" stroke="#c9a24a" stroke-width=".7"/>
      </pattern>
      <filter id="fGrain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".012 .55" numOctaves="3" seed="7"/>
        <feColorMatrix values="0 0 0 0 .05  0 0 0 0 .01  0 0 0 0 .02  0 0 0 .6 -.05"/>
        <feComposite in2="SourceGraphic" operator="in"/>
      </filter>
    </defs>
  </svg>`;

  // One door leaf. side 'l' | 'r'. The seam is at x=150 (left) / x=0 (right).
  function leaf(side, initial) {
    const mirror = side === 'r' ? 'transform="translate(150,0) scale(-1,1)"' : '';
    let studs = '';
    for (let row of [318, 438]) for (let i = 0; i < 9; i++) studs += `<circle cx="${(24 + i * 12.8).toFixed(1)}" cy="${row}" r="3" fill="url(#gStud)"/>`;
    for (let y = 30; y < 560; y += 36) studs += `<circle cx="11" cy="${y}" r="2.2" fill="url(#gStud)"/>`;

    const art = `
      <g ${mirror}>
        <path d="M0,0 H150 V560 H0 Z ${arch(24, 96, 102, 196)}" fill-rule="evenodd" fill="url(#gWood)"/>
        <path d="M0,0 H150 V560 H0 Z ${arch(24, 96, 102, 196)}" fill-rule="evenodd" filter="url(#fGrain)" opacity=".8"/>
        <rect x="5" y="5" width="140" height="550" fill="none" stroke="url(#gGold)" stroke-width="1.6"/>
        <rect x="17" y="12" width="122" height="538" fill="none" stroke="#c9a24a" stroke-width=".6" opacity=".55"/>
        <!-- upper jali panel -->
        <path d="${arch(24, 96, 102, 196)}" fill="url(#pJaliLit)" stroke="url(#gGold)" stroke-width="1.4"/>
        <path d="${arch(30, 104, 90, 182)}" fill="none" stroke="#c9a24a" stroke-width=".6" opacity=".7"/>
        <!-- medallion -->
        <circle cx="75" cy="378" r="31" fill="#2a0810" stroke="url(#gGold)" stroke-width="1.4"/>
        ${rosette(75, 378, 12, 4.2, 13, 13, 'pet')}
        <circle cx="75" cy="378" r="7" fill="url(#gStud)"/>
        <!-- lower panel -->
        <rect x="24" y="456" width="102" height="86" fill="#2a0810" stroke="url(#gGold)" stroke-width="1.2"/>
        <path d="M75 466 L116 499 L75 532 L34 499 Z" fill="none" stroke="#c9a24a" stroke-width=".9"/>
        <path d="M75 480 L99 499 L75 518 L51 499 Z" fill="#c9a24a" opacity=".25" stroke="#f3dc9a" stroke-width=".6"/>
        ${studs}
        <!-- ring handle near the seam -->
        <circle cx="132" cy="372" r="5.5" fill="url(#gStud)"/>
        <circle cx="132" cy="390" r="11" fill="none" stroke="url(#gGold)" stroke-width="2.6"/>
        <!-- seam shadow -->
        <rect x="143" y="0" width="7" height="560" fill="#000" opacity=".35"/>
      </g>`;

    // Seal half (never mirrored, so the letter reads correctly)
    const cx = side === 'l' ? 150 : 0;
    const clipId = 'sealClip' + side;
    const clipX = side === 'l' ? 0 : 0;
    const letterX = side === 'l' ? 133 : 17;
    const seal = `
      <clipPath id="${clipId}"><rect x="${clipX}" y="0" width="150" height="560"/></clipPath>
      <g clip-path="url(#${clipId})" class="seal-half">
        <circle cx="${cx}" cy="290" r="44" fill="#000" opacity=".35" transform="translate(0,4)"/>
        <path d="${sealPath(cx, 290, 41)}" fill="url(#gSeal)"/>
        <circle cx="${cx}" cy="290" r="32" fill="none" stroke="#7a5a1e" stroke-width="1.4" opacity=".7"/>
        <circle cx="${cx}" cy="290" r="35" fill="none" stroke="#fff3c4" stroke-width=".6" opacity=".6"/>
        <text x="${letterX + .8}" y="301.8" text-anchor="middle" font-family="Cinzel Decorative, Cinzel, serif" font-size="30" font-weight="700" fill="#fff3c4" opacity=".55">${initial}</text>
        <text x="${letterX}" y="301" text-anchor="middle" font-family="Cinzel Decorative, Cinzel, serif" font-size="30" font-weight="700" fill="#5a3f10">${initial}</text>
      </g>`;

    return `<svg viewBox="0 0 150 560" preserveAspectRatio="none" aria-hidden="true" focusable="false">${art}${seal}</svg>`;
  }

  function frame() {
    const outer = arch(-9, -16, 318, 576);
    const pearl = arch(-4.5, -8, 309, 568);
    return `<svg viewBox="0 0 300 560" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M-26,-40 H326 V560 H-26 Z ${outer}" fill-rule="evenodd" fill="#2b0911"/>
      <path d="M-26,-40 H326 V560 H-26 Z ${outer}" fill-rule="evenodd" fill="url(#pJali)" opacity=".35"/>
      <rect x="-26" y="-40" width="352" height="600" fill="none" stroke="url(#gGold)" stroke-width="2"/>
      <rect x="-20" y="-34" width="340" height="594" fill="none" stroke="#c9a24a" stroke-width=".7" opacity=".7"/>
      <path d="${outer}" fill="none" stroke="url(#gGold)" stroke-width="3.2"/>
      <path d="${pearl}" fill="none" stroke="#f3dc9a" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="0 7"/>
      <path d="${arch(0, 0, 300, 560)}" fill="none" stroke="#c9a24a" stroke-width="1.2"/>
      ${rosette(8, 2, 8, 3, 8, 8, 'pet')}<circle cx="8" cy="2" r="3" fill="url(#gStud)"/>
      ${rosette(292, 2, 8, 3, 8, 8, 'pet')}<circle cx="292" cy="2" r="3" fill="url(#gStud)"/>
      <path d="M150,-40 C140,-50 138,-62 150,-76 C162,-62 160,-50 150,-40 Z" fill="url(#gGold)"/>
      <circle cx="150" cy="-82" r="4" fill="url(#gStud)"/>
      <rect x="-34" y="556" width="368" height="10" fill="url(#gGold)"/>
    </svg>`;
  }

  // Mughal palace skyline silhouette
  function skyline() {
    const dome = (cx, base, w, h) => {
      const l = cx - w / 2, r = cx + w / 2;
      return `M${l},${base} C${l - w * .06},${base - h * .55} ${cx - w * .28},${base - h * .78} ${cx},${base - h} C${cx + w * .28},${base - h * .78} ${r + w * .06},${base - h * .55} ${r},${base} Z`;
    };
    const minaret = (x, top) => `M${x - 9},400 V${top + 22} H${x + 9} V400 Z ${dome(x, top + 22, 22, 26)} M${x - 13},${top + 70} h26 v5 h-26 Z M${x - 12},${top + 150} h24 v5 h-24 Z`;
    const win = (x, y, w, h) => `<path d="M${x},${y + h} V${y + w * .55} Q${x + w / 2},${y - w * .2} ${x + w},${y + w * .55} V${y + h} Z" class="win"/>`;
    let wins = '';
    for (const x of [470, 520, 664, 714]) wins += win(x, 300, 14, 26);
    for (const x of [236, 286, 336, 864, 914, 964]) wins += win(x, 336, 11, 20);
    const sm = (cx) => dome(cx, 318, 52, 50) + ` M${cx - 30},318 h60 v8 h-60 Z`;
    return `<svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <path fill="#05050f" d="M0,400 V352 H120 V338 H200 V352 H1000 V338 H1080 V352 H1200 V400 Z"/>
      <g fill="url(#gSkyRim)" stroke="rgba(201,162,74,.35)" stroke-width="1">
        <path d="M200,400 V318 H420 V400 Z M780,400 V318 H1000 V400 Z"/>
        <path d="${sm(260)} ${sm(360)} ${sm(840)} ${sm(940)}"/>
        <path d="M430,400 V262 H770 V400 Z"/>
        <path d="M486,264 H714 V246 H486 Z"/>
        <path d="${dome(600, 248, 236, 158)}"/>
        <path d="M598,92 h4 v-26 h-4 Z"/>
        <path d="${minaret(404, 128)} ${minaret(796, 128)}"/>
      </g>
      <circle cx="600" cy="62" r="5" fill="#c9a24a"/>
      <path d="M570,400 V348 Q600,300 630,348 V400 Z" class="door-glow"/>
      ${wins}
      <style>.win{fill:#f3c46a;opacity:.75}.door-glow{fill:#f3c46a;opacity:.55}</style>
    </svg>`;
  }

  function lantern() {
    return `<svg viewBox="0 0 40 120" aria-hidden="true" focusable="false">
      <ellipse class="lantern__glow" cx="20" cy="92" rx="22" ry="24" fill="url(#gLanternGlow)"/>
      <line x1="20" y1="0" x2="20" y2="62" stroke="#c9a24a" stroke-width=".8"/>
      <path d="M20,62 C14,62 10,66 10,70 H30 C30,66 26,62 20,62 Z" fill="#c9a24a"/>
      <path d="M10,70 L7,84 L12,108 H28 L33,84 L30,70 Z" fill="rgba(240,184,96,.25)" stroke="#c9a24a" stroke-width="1.1"/>
      <path d="M20,70 V108 M12,72 L10,84 L14,106 M28,72 L30,84 L26,106 M7,84 H33" stroke="#c9a24a" stroke-width=".6" fill="none"/>
      <ellipse class="lantern__flame" cx="20" cy="92" rx="4" ry="7" fill="#fff0c4"/>
      <path d="M12,108 H28 L24,114 H16 Z" fill="#c9a24a"/>
      <circle cx="20" cy="117" r="2.4" fill="#c9a24a"/>
    </svg>`;
  }

  window.Gate = {
    arch, skyline,
    build(cfg) {
      document.body.insertAdjacentHTML('afterbegin', defs);
      const bInit = (cfg.bride || 'R').trim().charAt(0).toUpperCase();
      const gRaw = (cfg.groom || '').replace(/[\[\]]/g, '').trim();
      const gInit = (gRaw.charAt(0) || '♥').toUpperCase();
      document.querySelector('.door--l').insertAdjacentHTML('afterbegin', leaf('l', bInit));
      document.querySelector('.door--r').insertAdjacentHTML('afterbegin', leaf('r', gInit));
      document.querySelector('.portal__frame').innerHTML = frame();
      document.querySelector('.skyline').innerHTML = skyline();
      const ap = document.querySelector('.approach__palace');
      if (ap) ap.innerHTML = skyline();

      const L = document.querySelector('.lanterns');
      const spots = [
        { x: 7, len: 18, s: 1, d: 6.2, dl: -1 },
        { x: 22, len: 6, s: .8, d: 5.4, dl: -3 },
        { x: 74, len: 10, s: .85, d: 6.8, dl: -2 },
        { x: 89, len: 22, s: 1.05, d: 5.8, dl: -4 },
      ];
      L.innerHTML = spots.map((p) =>
        `<div class="lantern" style="left:${p.x}%;--dur:${p.d}s;--delay:${p.dl}s;scale:${p.s};top:-${30 - p.len}px">${lantern()}</div>`).join('');

      // favicon-ish SVG ornaments in sections are CSS; nothing else to build
    },
  };
})();
