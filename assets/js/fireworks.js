/* Fireworks: a temporary overlay canvas above the page, with synthesised sound.
   Fireworks.prime()  — call inside a tap/click so the browser allows audio.
   Fireworks.show({ duration, fade, focus }) — launch volleys for `duration` ms, then fade
   visuals and sound out together over `fade` ms, and clean up. */
(function () {
  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const PALETTES = [
    ['#fff3c4', '#f3dc9a', '#ffd36b'],          // gold
    ['#ff8fa8', '#ff5c7d', '#ffd0da'],          // rose
    ['#fffaf0', '#f6ecd6', '#ffe9b0'],          // ivory
    ['#ffd36b', '#ff7a59', '#fff3c4'],          // amber
    ['#c8e6ff', '#fff6e0', '#f3dc9a'],          // silver-gold
  ];

  /* ───────── Sound (Web Audio, generated live) ───────── */
  let ac = null, master = null, noise = null;
  function prime() {
    try {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ac = new AC();
        master = ac.createGain(); master.gain.value = 0;
        const comp = ac.createDynamicsCompressor();
        comp.threshold.value = -16; comp.ratio.value = 6;
        master.connect(comp); comp.connect(ac.destination);
        const len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        noise = buf;
      }
      if (ac.state === 'suspended') ac.resume();
    } catch (e) { ac = null; }
  }
  function out(pan) {
    if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; p.connect(master); return p; }
    return master;
  }
  function whistle(pan, dur) {
    if (!ac) return;
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(rand(520, 700), t);
    o.frequency.exponentialRampToValueAtTime(rand(1300, 1900), t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.035, t + .05);
    g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g); g.connect(out(pan));
    o.start(t); o.stop(t + dur + .05);
  }
  function boom(pan, size) {
    if (!ac) return;
    const t = ac.currentTime;
    // body of the bang: filtered noise
    const n = ac.createBufferSource(); n.buffer = noise;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1800, t); lp.frequency.exponentialRampToValueAtTime(160, t + 1.1);
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.55 * size, t + .006);
    g.gain.exponentialRampToValueAtTime(.001, t + 1.4);
    n.connect(lp); lp.connect(g); g.connect(out(pan));
    n.start(t, rand(0, 1)); n.stop(t + 1.5);
    // low thump
    const o = ac.createOscillator(), og = ac.createGain();
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(38, t + .35);
    og.gain.setValueAtTime(.5 * size, t); og.gain.exponentialRampToValueAtTime(.001, t + .45);
    o.connect(og); og.connect(out(pan)); o.start(t); o.stop(t + .5);
    // glittery crackle afterwards
    for (let i = 0; i < 14; i++) {
      const s = t + .25 + Math.random() * .9;
      const c = ac.createBufferSource(); c.buffer = noise;
      const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = rand(2500, 5000);
      const cg = ac.createGain();
      cg.gain.setValueAtTime(0, s); cg.gain.linearRampToValueAtTime(rand(.05, .12) * size, s + .003);
      cg.gain.exponentialRampToValueAtTime(.001, s + rand(.02, .05));
      c.connect(hp); hp.connect(cg); cg.connect(out(pan + rand(-.2, .2)));
      c.start(s, rand(0, 1.5)); c.stop(s + .06);
    }
  }

  /* ───────── Visuals ───────── */
  let cv = null, ctx = null, w = 0, h = 0, raf = 0, running = false;
  let rockets = [], sparks = [], flashes = [];
  let alpha = 1, startT = 0, opts = null, nextLaunch = 0, launched = 0;
  const cores = navigator.hardwareConcurrency || 4;
  const BUDGET = cores <= 4 ? .6 : 1; // fewer sparks on low-end phones

  const glowCache = {};
  function glow(color) {
    if (glowCache[color]) return glowCache[color];
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const g = c.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, color); gr.addColorStop(.35, color + '88'); gr.addColorStop(1, color + '00');
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    return (glowCache[color] = c);
  }

  function setup() {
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
    cv = null; rockets = []; sparks = []; flashes = [];
    if (master) master.gain.setValueAtTime(0, ac.currentTime);
  }

  function launch(x, targetY) {
    const tx = x ?? rand(w * .1, w * .9);
    const ty = targetY ?? rand(h * .12, h * .42);
    const dur = rand(.75, 1.05);
    rockets.push({ x: tx + rand(-30, 30), y: h + 10, tx, ty, t: 0, dur, sx: tx + rand(-30, 30), trail: [] });
    whistle((tx / w) * 1.6 - .8, dur);
    launched++;
  }
  function explode(x, y) {
    const pal = PALETTES[(Math.random() * PALETTES.length) | 0];
    const kind = Math.random();
    const count = Math.round((kind < .2 ? 170 : rand(110, 150)) * BUDGET);
    const power = rand(170, 290);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU + rand(-.05, .05);
      // ring burst vs. peony (filled sphere)
      const sp = kind < .25 ? power : power * Math.sqrt(Math.random());
      sparks.push({
        x, y, px: x, py: y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 1, decay: rand(.32, .55), color: pal[(Math.random() * pal.length) | 0],
        size: rand(1.6, 3), glitter: Math.random() < .35,
      });
    }
    flashes.push({ x, y, r: power * .9, life: 1 });
    boom((x / w) * 1.6 - .8, rand(.7, 1));
    if (launched <= 2 && navigator.vibrate) { try { navigator.vibrate(25); } catch (e) {} }
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min(.05, (now - (frame.last || now)) / 1000); frame.last = now;
    const elapsed = now - startT;

    // schedule volleys during the show
    const taper = opts.duration + opts.fade * .55;
    if (elapsed < taper && now >= nextLaunch) {
      const late = Math.max(0, (elapsed - opts.duration) / (taper - opts.duration)); // 0 → 1 while tapering
      if (Math.random() < .4 * (1 - late)) { launch(); launch(); } else launch();
      nextLaunch = now + rand(240, 480) * (1 + late * 2.5);
    }
    // global fade after the show (visual + audio together)
    if (elapsed >= opts.duration) {
      const k = Math.min(1, (elapsed - opts.duration) / opts.fade);
      alpha = Math.pow(1 - k, 2);   // eases smoothly down to zero
      if (k >= 1) { teardown(); return; }
    }

    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';

    // rockets with sparkle trails
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.t += dt / r.dur;
      const e = 1 - Math.pow(1 - Math.min(1, r.t), 2.2);
      const x = r.sx + (r.tx - r.sx) * e, y = (h + 10) + (r.ty - h - 10) * e;
      r.trail.push([x, y]); if (r.trail.length > 10) r.trail.shift();
      for (let j = 0; j < r.trail.length; j++) {
        const [tx, ty] = r.trail[j], a = (j / r.trail.length) * .8 * alpha;
        ctx.fillStyle = `rgba(255,220,150,${a})`;
        ctx.beginPath(); ctx.arc(tx + rand(-.6, .6), ty, 1.6, 0, TAU); ctx.fill();
      }
      if (r.t >= 1) { rockets.splice(i, 1); if (alpha > .05) explode(r.tx, r.ty); }
    }

    // explosion flashes
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i]; f.life -= dt * 3.2;
      if (f.life <= 0) { flashes.splice(i, 1); continue; }
      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
      g.addColorStop(0, `rgba(255,240,200,${.35 * f.life * alpha})`);
      g.addColorStop(1, 'rgba(255,240,200,0)');
      ctx.fillStyle = g; ctx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }

    // sparks: streaks from previous to current position
    ctx.lineCap = 'round';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.px = s.x; s.py = s.y;
      s.vx *= .975; s.vy = s.vy * .975 + 70 * dt;
      s.x += s.vx * dt; s.y += s.vy * dt;
      s.life -= s.decay * dt;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      let a = Math.min(1, s.life * 1.4) * alpha;
      if (s.glitter && s.life < .6) a *= Math.random() < .5 ? .2 : 1;
      ctx.strokeStyle = s.color; ctx.globalAlpha = a;
      ctx.lineWidth = s.size;
      ctx.beginPath(); ctx.moveTo(s.px, s.py); ctx.lineTo(s.x, s.y); ctx.stroke();
      const gs = s.size * 7;
      ctx.globalAlpha = a * .45;
      ctx.drawImage(glow(s.color), s.x - gs / 2, s.y - gs / 2, gs, gs);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    raf = requestAnimationFrame(frame);
  }

  function show(o = {}) {
    opts = { duration: 5000, fade: 2600, focus: null, ...o };
    if (running) teardown();
    setup();
    running = true; alpha = 1; launched = 0; frame.last = 0;
    startT = performance.now();
    // opening volley framing the date
    const f = opts.focus;
    const cx = f ? f.left + f.width / 2 : w / 2;
    const top = f ? Math.max(h * .12, f.top - 60) : h * .3;
    launch(cx - w * .28, top); launch(cx + w * .28, top + 20); launch(cx, Math.max(h * .1, top - 70));
    nextLaunch = startT + 700;
    // sound: fade in instantly, then fade out with the visuals
    if (ac && master) {
      const t = ac.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(.9, t);
      master.gain.setValueAtTime(.9, t + opts.duration / 1000);
      master.gain.linearRampToValueAtTime(0, t + (opts.duration + opts.fade) / 1000 + .4);
    }
    raf = requestAnimationFrame(frame);
  }

  document.addEventListener('visibilitychange', () => { if (document.hidden && running) teardown(); });
  window.Fireworks = { prime, show, get running() { return running; } };
})();
