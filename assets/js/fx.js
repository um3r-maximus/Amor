/* Ambient FX: twinkling stars, drifting rose petals and rising gold dust on one canvas.
   Sprites are pre-rendered once; each frame only does cheap drawImage calls.
   Budgets scale with the device, and the loop stops when hidden or paused. */
(function () {
  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);

  // Device tier: 0 low · 1 mid · 2 high
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  const small = Math.min(screen.width, screen.height) < 500;
  const tier = cores <= 4 || mem <= 2 ? 0 : (cores >= 8 && mem >= 8 && !small ? 2 : 1);
  const BUDGET = [
    { petals: 14, dust: 34, stars: 70, dpr: 1 },
    { petals: 24, dust: 60, stars: 110, dpr: 1.5 },
    { petals: 36, dust: 90, stars: 150, dpr: 2 },
  ][tier];

  function makePetalSprite(c1, c2) {
    const s = 64, cv = document.createElement('canvas');
    cv.width = cv.height = s;
    const g = cv.getContext('2d');
    g.translate(s / 2, s / 2);
    const grd = g.createLinearGradient(-20, -26, 18, 26);
    grd.addColorStop(0, c1); grd.addColorStop(1, c2);
    g.fillStyle = grd;
    g.beginPath();
    g.moveTo(0, 26);
    g.bezierCurveTo(-24, 10, -20, -22, -4, -26);
    g.quadraticCurveTo(0, -20, 4, -26);
    g.bezierCurveTo(20, -22, 24, 10, 0, 26);
    g.fill();
    // soft vein highlight
    g.strokeStyle = 'rgba(255,220,220,.25)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(0, 22); g.quadraticCurveTo(-3, 0, 0, -18); g.stroke();
    return cv;
  }

  function makeGlowSprite(color, size) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = size;
    const g = cv.getContext('2d');
    const r = size / 2;
    const grd = g.createRadialGradient(r, r, 0, r, r, r);
    grd.addColorStop(0, 'rgba(255,250,230,1)');
    grd.addColorStop(.18, color);
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(0, 0, size, size);
    return cv;
  }

  const FX = {
    canvas: null, ctx: null, w: 0, h: 0, dpr: 1,
    stars: [], petals: [], dust: [], bursts: [],
    running: false, paused: false, petalsOn: false, raf: 0, last: 0,
    sprites: null,

    init(canvas, { animate = true } = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: true });
      this.animate = animate;
      this.sprites = {
        petals: [
          makePetalSprite('#d23a55', '#7a0f24'),
          makePetalSprite('#e86a7f', '#a3203a'),
          makePetalSprite('#b3263e', '#5a0a1a'),
          makePetalSprite('#f4b6c2', '#c25a70'),
        ],
        dust: makeGlowSprite('rgba(243,210,130,.9)', 32),
        star: makeGlowSprite('rgba(230,230,255,.8)', 16),
      };
      this.resize();
      addEventListener('resize', () => this.resize(), { passive: true });
      document.addEventListener('visibilitychange', () => (document.hidden ? this.stop() : this.start()));
      if (!animate) { this.drawStatic(); return; }
      this.start();
    },

    resize() {
      const dpr = Math.min(devicePixelRatio || 1, BUDGET.dpr);
      const w = innerWidth, h = innerHeight;
      this.dpr = dpr; this.w = w; this.h = h;
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.stars = Array.from({ length: BUDGET.stars }, () => ({
        x: rand(0, w), y: rand(0, h * .75), r: rand(.4, 1.5) * (Math.random() < .08 ? 2 : 1),
        p: rand(0, TAU), sp: rand(.4, 1.6),
      }));
      if (!this.animate) this.drawStatic();
    },

    newPetal(top) {
      const z = rand(.35, 1); // depth: 1 = near
      return {
        x: rand(-.1, 1.1) * this.w, y: top ? rand(-this.h, -20) : rand(-40, this.h),
        z, size: 9 + z * 16,
        vy: 18 + z * 38, vx: rand(-8, 14),
        rot: rand(0, TAU), vr: rand(-1.4, 1.4),
        flip: rand(0, TAU), vf: rand(1.2, 3),
        sway: rand(0, TAU), swayAmp: rand(14, 40), swaySp: rand(.5, 1.2),
        img: this.sprites.petals[(Math.random() * 4) | 0],
        alpha: .55 + z * .45,
      };
    },
    newDust(any) {
      const z = rand(.3, 1);
      return {
        x: rand(0, this.w), y: any ? rand(0, this.h) : this.h + 10,
        z, size: 3 + z * 9, vy: -(6 + z * 16), vx: rand(-4, 4),
        p: rand(0, TAU), sp: rand(1, 3), life: 1,
      };
    },

    startPetals() {
      if (this.petalsOn) return;
      this.petalsOn = true;
      this.petals = Array.from({ length: BUDGET.petals }, () => this.newPetal(true));
      this.dust = Array.from({ length: BUDGET.dust }, () => this.newDust(true));
    },

    // Radial burst of gold sparks + petals from a point (door opening, RSVP sent…)
    burst(x, y, n = 60, petals = 10) {
      if (!this.animate) return;
      for (let i = 0; i < n; i++) {
        const a = rand(0, TAU), v = rand(60, 340);
        this.bursts.push({ kind: 'dust', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, size: rand(3, 10), life: 1, decay: rand(.5, 1.1) });
      }
      for (let i = 0; i < petals; i++) {
        const a = rand(-Math.PI, 0), v = rand(80, 260), p = this.newPetal(false);
        Object.assign(p, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, kind: 'petal', life: 1, decay: rand(.18, .3) });
        this.bursts.push(p);
      }
      this.start();
    },

    // A gentle shower of petals from the top (closing section)
    shower(count = 24) {
      if (!this.animate) return;
      for (let i = 0; i < count; i++) {
        const p = this.newPetal(true);
        p.kind = 'petal'; p.life = 1; p.decay = .05; p.y = rand(-200, -20);
        this.bursts.push(p);
      }
    },

    setPaused(v) { this.paused = v; v ? this.stop() : this.start(); },

    start() {
      if (!this.animate || this.running || this.paused || document.hidden) return;
      this.running = true; this.last = performance.now();
      const loop = (t) => {
        if (!this.running) return;
        const dt = Math.min(.05, (t - this.last) / 1000); this.last = t;
        this.frame(dt, t / 1000);
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    },
    stop() { this.running = false; cancelAnimationFrame(this.raf); },

    drawStatic() {
      const { ctx, w, h } = this;
      ctx.clearRect(0, 0, w, h);
      for (const s of this.stars) {
        ctx.globalAlpha = .6;
        const d = s.r * 6; ctx.drawImage(this.sprites.star, s.x - d / 2, s.y - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
    },

    frame(dt, time) {
      const { ctx, w, h } = this;
      ctx.clearRect(0, 0, w, h);

      // stars (fade out as the page scrolls deep, sky stays calm behind text)
      const fade = Math.max(.25, 1 - scrollY / (h * 2.2));
      for (const s of this.stars) {
        ctx.globalAlpha = fade * (.35 + .65 * (.5 + .5 * Math.sin(s.p + time * s.sp)));
        const d = s.r * 6; ctx.drawImage(this.sprites.star, s.x - d / 2, s.y - d / 2, d, d);
      }

      // gold dust: additive glow
      ctx.globalCompositeOperation = 'lighter';
      if (this.petalsOn) {
        for (let i = 0; i < this.dust.length; i++) {
          const p = this.dust[i];
          p.y += p.vy * dt; p.x += (p.vx + Math.sin(time * p.sp + p.p) * 6) * dt;
          if (p.y < -20) this.dust[i] = this.newDust(false);
          ctx.globalAlpha = (.25 + .5 * (.5 + .5 * Math.sin(time * p.sp * 2 + p.p))) * p.z;
          ctx.drawImage(this.sprites.dust, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        }
      }
      for (const b of this.bursts) {
        if (b.kind !== 'dust') continue;
        b.vx *= .96; b.vy = b.vy * .96 + 30 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= b.decay * dt;
        ctx.globalAlpha = Math.max(0, b.life);
        ctx.drawImage(this.sprites.dust, b.x - b.size / 2, b.y - b.size / 2, b.size, b.size);
      }
      ctx.globalCompositeOperation = 'source-over';

      // petals
      const drawPetal = (p) => {
        ctx.save();
        ctx.translate(p.x + Math.sin(time * p.swaySp + p.sway) * p.swayAmp, p.y);
        ctx.rotate(p.rot);
        ctx.scale(Math.cos(p.flip), 1); // 3D tumble
        ctx.globalAlpha = p.alpha * (p.life === undefined ? 1 : Math.min(1, p.life * 2));
        ctx.drawImage(p.img, -p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      };
      if (this.petalsOn) {
        for (let i = 0; i < this.petals.length; i++) {
          const p = this.petals[i];
          p.y += p.vy * dt; p.x += p.vx * dt; p.rot += p.vr * dt; p.flip += p.vf * dt;
          if (p.y > h + 40) this.petals[i] = this.newPetal(true);
          drawPetal(p);
        }
      }
      for (const b of this.bursts) {
        if (b.kind !== 'petal') continue;
        b.vx *= .985; b.vy += 60 * dt; b.vy = Math.min(b.vy, 40 + b.z * 50);
        b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vr * dt; b.flip += b.vf * dt; b.life -= b.decay * dt;
        drawPetal(b);
      }
      this.bursts = this.bursts.filter((b) => b.life > 0 && b.y < h + 60);
      ctx.globalAlpha = 1;
    },
  };

  window.FX = FX;
})();
