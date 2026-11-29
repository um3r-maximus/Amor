/* Fireworks: a temporary overlay canvas above the page, with synthesised sound.
   Fireworks.prime()            call inside a tap/click so the browser allows audio
   Fireworks.show({ duration, fade, focus })
                                volleys for `duration` ms, then a slow fade (visuals + sound)
   Fireworks.tap(x, y)          one rocket from the bottom that bursts into hearts at (x, y)
   The canvas exists only while something is in the sky. */
(function () {
  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const PALETTES = [
    ['#fff3c4', '#f3dc9a', '#ffd36b'],          // gold
    ['#ff8fa8', '#ff5c7d', '#ffd0da'],          // rose
    ['#fffaf0', '#f6ecd6', '#ffe9b0'],          // ivory
    ['#ffd36b', '#ff7a59', '#fff3c4'],          // amber
    ['#c8e6ff', '#fff6e0', '#f3dc9a'],          // silver-gold
  ];
  const HEART_PALETTES = [
    ['#ff4d6d', '#ff8fa3', '#ffccd5'],          // classic red-pink
    ['#ff5c8a', '#ffd6e0', '#fff3c4'],          // pink + gold
    ['#e11d48', '#fb7185', '#fecdd3'],          // deep rose
    ['#f3dc9a', '#ffd36b', '#ff8fa8'],          // gold heart
  ];

  /* ───────── Sound (Web Audio, generated live) ───────── */
  let ac = null, master = null, showBus = null, tapBus = null, noise = null;
  function prime() {
    try {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ac = (window.SFX && SFX.unlock()) || new AC();
        const comp = ac.createDynamicsCompressor();
        comp.threshold.value = -16; comp.ratio.value = 6;
        master = ac.createGain(); master.gain.value = .9;
        master.connect(comp); comp.connect(ac.destination);
        showBus = ac.createGain(); showBus.gain.value = 0; showBus.connect(master);
        tapBus = ac.createGain(); tapBus.gain.value = .75; tapBus.connect(master);
        const len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        noise = buf;
      }
      if (ac.state === 'suspended') ac.resume();
    } catch (e) { ac = null; }
  }
  function out(bus, pan) {
    if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); p.connect(bus); return p; }
    return bus;
  }
  function whistle(bus, pan, dur, vol = .035) {
    if (!ac) return;
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(rand(520, 700), t);
    o.frequency.exponentialRampToValueAtTime(rand(1300, 1900), t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + .05);
    g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g); g.connect(out(bus, pan));
    o.start(t); o.stop(t + dur + .05);
  }
  function boom(bus, pan, size) {
    if (!ac) return;
    const t = ac.currentTime;
    const n = ac.createBufferSource(); n.buffer = noise;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1800, t); lp.frequency.exponentialRampToValueAtTime(160, t + 1.1);
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.55 * size, t + .006);
    g.gain.exponentialRampToValueAtTime(.001, t + 1.4);
    n.connect(lp); lp.connect(g); g.connect(out(bus, pan));
    n.start(t, rand(0, 1)); n.stop(t + 1.5);
    const o = ac.createOscillator(), og = ac.createGain();
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(38, t + .35);
    og.gain.setValueAtTime(.5 * size, t); og.gain.exponentialRampToValueAtTime(.001, t + .45);
    o.connect(og); og.connect(out(bus, pan)); o.start(t); o.stop(t + .5);
    for (let i = 0; i < Math.round(12 * size); i++) {
      const s = t + .25 + Math.random() * .9;
      const c = ac.createBufferSource(); c.buffer = noise;
      const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = rand(2500, 5000);
      const cg = ac.createGain();
      cg.gain.setValueAtTime(0, s); cg.gain.linearRampToValueAtTime(rand(.05, .12) * size, s + .003);
      cg.gain.exponentialRampToValueAtTime(.001, s + rand(.02, .05));
      c.connect(hp); hp.connect(cg); cg.connect(out(bus, pan + rand(-.2, .2)));
      c.start(s, rand(0, 1.5)); c.stop(s + .06);
    }
  }

  /* ───────── Canvas ───────── */
  let cv = null, ctx = null, w = 0, h = 0, raf = 0, running = false, last = 0;
  let rockets = [], sparks = [], flashes = [];
  let show = null;            // { start, duration, fade, next, alpha }
  let vibrated = 0;
  const cores = navigator.hardwareConcurrency || 4;
  const BUDGET = cores <= 4 ? .6 : 1;

  const glowCache = {};
  function glow(color) {
    if (glowCache[color]) return glowCache[color];
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const g = c.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, color); gr.addColorStop(.35, color + '88'); gr.addColorStop(1, color + '00');
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    return (glowCache[color] = c);
  }

  function ensureCanvas() {
    if (cv) return;
    cv = document.createElement('canvas');
    cv.className = 'fireworks';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    ctx = cv.getContext('2d');
    resize();
    addEventListener('resize', resize);
  }
  function resize() {
    if (!cv) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function teardown() {
    running = false; cancelAnimationFrame(raf);
    removeEventListener('resize', resize);
    if (cv) cv.remove();
    cv = null; rockets = []; sparks = []; flashes = []; show = null;
  }
  function start() {
    if (running) return;
    running = true; last = 0;
    raf = requestAnimationFrame(frame);
  }

  /* ───────── Rockets & bursts ───────── */
  function launch({ x, y, heart = false, fromShow = false, style = null, dur = null } = {}) {
    const tx = x ?? rand(w * .1, w * .9);
    const ty = y ?? rand(h * .12, h * .42);
    const d = dur ?? (heart ? rand(.6, .8) : rand(.75, 1.05));
    const sx = tx + rand(-14, 14);
    rockets.push({ sx, tx, ty, t: 0, dur: d, trail: [], heart, fromShow, style });
    whistle(fromShow ? showBus : tapBus, (tx / w) * 1.6 - .8, d, fromShow ? .018 : .035);
  }

  // Composed, understated bursts for the date-reveal show
  const SHOW_GOLD = ['#f3dc9a', '#ffe9b0', '#e8c877', '#fff6e0'];
  function softBurst(r) {
    const { tx: x, ty: y } = r;
    const pan = (x / w) * 1.6 - .8;
    if (r.style === 'willow') {
      // golden willow: slow, drooping, long-lived glitter
      const n = Math.round(70 * BUDGET), power = rand(105, 135);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + rand(-.04, .04), sp = power * rand(.55, 1);
        addSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, pick(SHOW_GOLD), {
          decay: rand(.2, .28), size: rand(1, 1.6), glitter: Math.random() < .55, drag: .982, grav: 30, fromShow: true, soft: true,
        });
      }
      flashes.push({ x, y, r: 70, life: 1, k: .12, fromShow: true });
      boom(showBus, pan, .38);
    } else if (r.style === 'ring') {
      // small, crisp ivory ring
      const n = Math.round(46 * BUDGET), power = rand(85, 100);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        addSpark(x, y, Math.cos(a) * power, Math.sin(a) * power, pick(['#fff6e0', '#f3dc9a']), {
          decay: rand(.42, .5), size: 1.2, glitter: false, drag: .97, grav: 22, fromShow: true, soft: true,
        });
      }
      flashes.push({ x, y, r: 50, life: 1, k: .1, fromShow: true });
      boom(showBus, pan, .28);
    } else {
      // delicate rose-gold heart
      const n = Math.round(64 * BUDGET), scale = 6.2;
      for (let i = 0; i < n; i++) {
        const t = (i / n) * TAU;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        addSpark(x, y, hx * scale, hy * scale, pick(['#ffb3c1', '#ffd6e0', '#f3dc9a']), {
          decay: rand(.34, .42), size: rand(1.3, 1.9), glitter: Math.random() < .3, drag: .955, grav: 16, fromShow: true, soft: true,
        });
      }
      flashes.push({ x, y, r: 60, life: 1, k: .12, fromShow: true });
      boom(showBus, pan, .32);
    }
  }

  function addSpark(x, y, vx, vy, color, o) {
    sparks.push({ x, y, px: x, py: y, vx, vy, life: 1, color, ...o });
  }

  function explode(r) {
    if (r.style) return softBurst(r);
    const { tx: x, ty: y, heart, fromShow } = r;
    const bus = fromShow ? showBus : tapBus;
    if (heart) {
      // Heart outline from the classic parametric curve; two nested hearts for fullness
      const pal = pick(HEART_PALETTES);
      const n = Math.round(90 * BUDGET), scale = rand(8.5, 11), tilt = rand(-.25, .25);
      const cs = Math.cos(tilt), sn = Math.sin(tilt);
      for (const k of [1, .55]) {
        const m = k === 1 ? n : Math.round(n * .5);
        for (let i = 0; i < m; i++) {
          const t = (i / m) * TAU;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const vx = (hx * cs - hy * sn) * scale * k, vy = (hx * sn + hy * cs) * scale * k;
          addSpark(x, y, vx, vy, pick(pal), {
            decay: rand(.38, .5), size: k === 1 ? rand(2.2, 3.2) : rand(1.6, 2.4),
            glitter: Math.random() < .25, drag: .955, grav: 26, fromShow,
          });
        }
      }
      // a few twinkling embers inside
      for (let i = 0; i < 18 * BUDGET; i++) {
        const a = rand(0, TAU), sp = rand(10, 60);
        addSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, '#fff3c4', { decay: rand(.6, .9), size: 1.4, glitter: true, drag: .95, grav: 20, fromShow });
      }
      flashes.push({ x, y, r: 120, life: 1, fromShow });
      boom(bus, (x / w) * 1.6 - .8, fromShow ? .8 : .6);
    } else {
      const pal = pick(PALETTES);
      const ring = Math.random() < .25;
      const count = Math.round((ring ? 170 : rand(110, 150)) * BUDGET);
      const power = rand(170, 290);
      for (let i = 0; i < count; i++) {
        const a = (i / count) * TAU + rand(-.05, .05);
        const sp = ring ? power : power * Math.sqrt(Math.random());
        addSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, pick(pal), {
          decay: rand(.32, .55), size: rand(1.6, 3), glitter: Math.random() < .35, drag: .975, grav: 70, fromShow,
        });
      }
      flashes.push({ x, y, r: power * .9, life: 1, fromShow });
      boom(bus, (x / w) * 1.6 - .8, rand(.7, 1));
    }
    if (vibrated < 2 && navigator.vibrate) { vibrated++; try { navigator.vibrate(25); } catch (e) {} }
  }

  /* ───────── Frame loop ───────── */
  function frame(now) {
    if (!running) return;
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;

    // the timed show: volleys, then a taper + fade that only affects the show's own fireworks
    let showAlpha = 1;
    if (show) {
      const elapsed = now - show.start;
      while (show.queue.length && elapsed >= show.queue[0].at) launch({ ...show.queue.shift().o, fromShow: true });
      if (elapsed >= show.duration) {
        const k = Math.min(1, (elapsed - show.duration) / show.fade);
        showAlpha = Math.pow(1 - k, 2);
        if (k >= 1) {
          show = null;
          rockets = rockets.filter((r) => !r.fromShow);
          sparks = sparks.filter((s) => !s.fromShow);
          flashes = flashes.filter((f) => !f.fromShow);
        }
      }
    }
    const A = (o) => (o.fromShow ? showAlpha : 1);

    if (!show && !rockets.length && !sparks.length && !flashes.length) { teardown(); return; }

    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.t += dt / r.dur;
      const e = 1 - Math.pow(1 - Math.min(1, r.t), 2.2);
      const x = r.sx + (r.tx - r.sx) * e, y = (h + 10) + (r.ty - h - 10) * e;
      r.trail.push([x, y]); if (r.trail.length > 10) r.trail.shift();
      const ra = A(r);
      for (let j = 0; j < r.trail.length; j++) {
        const [px, py] = r.trail[j];
        ctx.fillStyle = r.heart ? `rgba(255,170,190,${(j / r.trail.length) * .85 * ra})` : `rgba(255,220,150,${(j / r.trail.length) * .8 * ra})`;
        ctx.beginPath(); ctx.arc(px + rand(-.4, .4), py, r.fromShow ? 1.1 : 1.7, 0, TAU); ctx.fill();
      }
      if (r.t >= 1) { rockets.splice(i, 1); if (ra > .05) explode(r); }
    }

    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i]; f.life -= dt * 3.2;
      if (f.life <= 0) { flashes.splice(i, 1); continue; }
      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
      g.addColorStop(0, `rgba(255,240,200,${(f.k ?? .35) * f.life * A(f)})`);
      g.addColorStop(1, 'rgba(255,240,200,0)');
      ctx.fillStyle = g; ctx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }

    ctx.lineCap = 'round';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.px = s.x; s.py = s.y;
      s.vx *= s.drag; s.vy = s.vy * s.drag + s.grav * dt;
      s.x += s.vx * dt; s.y += s.vy * dt;
      s.life -= s.decay * dt;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      let a = Math.min(1, s.life * 1.4) * A(s);
      if (s.glitter && s.life < .6) a *= Math.random() < .5 ? .2 : 1;
      ctx.strokeStyle = s.color; ctx.globalAlpha = a;
      ctx.lineWidth = s.size;
      ctx.beginPath(); ctx.moveTo(s.px, s.py); ctx.lineTo(s.x, s.y); ctx.stroke();
      const gs = s.size * 7;
      ctx.globalAlpha = a * (s.soft ? .28 : .45);
      ctx.drawImage(glow(s.color), s.x - gs / 2, s.y - gs / 2, gs, gs);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    raf = requestAnimationFrame(frame);
  }

  /* ───────── Public API ───────── */
  function startShow(o = {}) {
    ensureCanvas();
    const now = performance.now();
    const f = o.focus;
    const cx = f ? f.left + f.width / 2 : w / 2;
    const top = f ? Math.max(h * .14, f.top - 70) : h * .3;
    const hi = (dy) => Math.max(h * .08, top + dy);
    // A composed sequence: centre willow, two small rings, a heart, then a gentle willow pair as the finale
    show = {
      duration: 5000, fade: 3000, ...o, start: now,
      queue: [
        { at: 0,    o: { x: cx,            y: hi(-40), style: 'willow', dur: .95 } },
        { at: 900,  o: { x: cx - w * .3,   y: hi(20),  style: 'ring',   dur: 1.15 } },
        { at: 1500, o: { x: cx + w * .3,   y: hi(0),   style: 'ring',   dur: 1.15 } },
        { at: 2300, o: { x: cx,            y: hi(-10), style: 'heart',  dur: 1.2 } },
        { at: 3400, o: { x: cx - w * .22,  y: hi(-60), style: 'willow', dur: 1.3 } },
        { at: 3750, o: { x: cx + w * .22,  y: hi(-50), style: 'willow', dur: 1.3 } },
      ],
    };
    if (ac && showBus) {
      const t = ac.currentTime;
      showBus.gain.cancelScheduledValues(t);
      showBus.gain.setValueAtTime(.6, t);
      showBus.gain.setValueAtTime(.6, t + show.duration / 1000);
      showBus.gain.linearRampToValueAtTime(0, t + (show.duration + show.fade) / 1000 + .4);
    }
    start();
  }

  let lastTap = 0;
  function tap(x, y) {
    const now = performance.now();
    if (now - lastTap < 220) return;              // ignore accidental double taps
    lastTap = now;
    ensureCanvas();
    if (rockets.filter((r) => !r.fromShow).length >= 6) return;
    launch({ x, y: Math.max(h * .1, Math.min(y, h * .85)), heart: true });
    start();
  }

  document.addEventListener('visibilitychange', () => { if (document.hidden && running) teardown(); });
  window.Fireworks = { prime, show: startShow, tap, get running() { return running; } };
})();
