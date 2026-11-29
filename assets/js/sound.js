/* SFX: the opening's soundscape, synthesised live with Web Audio (no audio files).
   SFX.unlock()  call inside a tap so the browser allows sound; returns the AudioContext
   SFX.ambience.start() / .stop(seconds)   night crickets + soft breeze
   SFX.chime(), SFX.swell(sec), SFX.knock(n), SFX.latch(), SFX.creak(sec), SFX.whoosh(sec) */
(function () {
  let ac = null, out = null, noise = null;
  const rand = (a, b) => a + Math.random() * (b - a);

  function unlock() {
    try {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ac = new AC();
        const comp = ac.createDynamicsCompressor();
        comp.threshold.value = -18; comp.ratio.value = 4;
        out = ac.createGain(); out.gain.value = .9;
        out.connect(comp); comp.connect(ac.destination);
        const len = ac.sampleRate * 3, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        noise = buf;
      }
      if (ac.state === 'suspended') ac.resume();
    } catch (e) { ac = null; }
    return ac;
  }
  const now = () => ac.currentTime;
  function env(g, t, peak, a, d) {
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(.0001, t + a + d);
  }
  function noiseSrc(t, dur) {
    const n = ac.createBufferSource(); n.buffer = noise; n.loop = true;
    n.start(t, rand(0, 2)); n.stop(t + dur + .05);
    return n;
  }

  /* ── Night ambience: chirping crickets + a slow breeze ── */
  const ambience = {
    bus: null, timer: 0,
    start() {
      if (!ac || this.bus) return;
      const t = now();
      this.bus = ac.createGain(); this.bus.gain.setValueAtTime(0, t);
      this.bus.gain.linearRampToValueAtTime(1, t + 2.5);
      this.bus.connect(out);
      // breeze: looped noise, low-passed, with a slow swelling filter
      const n = ac.createBufferSource(); n.buffer = noise; n.loop = true;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
      const lfo = ac.createOscillator(), lfoG = ac.createGain();
      lfo.frequency.value = .09; lfoG.gain.value = 220; lfo.connect(lfoG); lfoG.connect(lp.frequency);
      const g = ac.createGain(); g.gain.value = .05;
      n.connect(lp); lp.connect(g); g.connect(this.bus);
      n.start(); lfo.start();
      this.nodes = [n, lfo];
      // crickets: short trains of high chirps at random intervals, panned around
      const chirp = () => {
        if (!this.bus) return;
        const t0 = now(), f = rand(4200, 5200), pan = rand(-.8, .8), reps = 3 + (Math.random() * 3 | 0);
        for (let i = 0; i < reps; i++) {
          const s = t0 + i * .055, o = ac.createOscillator(), og = ac.createGain();
          o.frequency.value = f; env(og, s, .012, .004, .035);
          const p = ac.createStereoPanner ? ac.createStereoPanner() : null;
          o.connect(og);
          if (p) { p.pan.value = pan; og.connect(p); p.connect(this.bus); } else og.connect(this.bus);
          o.start(s); o.stop(s + .05);
        }
        this.timer = setTimeout(chirp, rand(250, 900));
      };
      chirp();
    },
    stop(sec = 2) {
      if (!this.bus) return;
      const b = this.bus, t = now(); this.bus = null;
      clearTimeout(this.timer);
      b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(b.gain.value, t);
      b.gain.linearRampToValueAtTime(0, t + sec);
      setTimeout(() => { (this.nodes || []).forEach((n) => { try { n.stop(); } catch (e) {} }); b.disconnect(); }, sec * 1000 + 200);
    },
  };

  /* ── One-shots ── */
  function chime() {
    if (!ac) return;
    const t = now();
    [1320, 1760, 2640, 3520].forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = f;
      env(g, t + i * .07, .05 / (i + 1), .01, 2.4);
      o.connect(g); g.connect(out); o.start(t + i * .07); o.stop(t + 3);
    });
  }
  function swell(sec = 3) {
    if (!ac) return;
    const t = now(), g = ac.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + sec * .7);
    g.gain.linearRampToValueAtTime(0, t + sec + .6);
    g.connect(out);
    [55, 82.5, 110.4, 165].forEach((f) => {
      const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
      o.frequency.linearRampToValueAtTime(f * 1.02, t + sec);
      o.connect(g); o.start(t); o.stop(t + sec + .7);
    });
    const n = noiseSrc(t, sec + .6), bp = ac.createBiquadFilter(), ng = ac.createGain();
    bp.type = 'bandpass'; bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(1600, t + sec);
    ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(.03, t + sec * .8); ng.gain.linearRampToValueAtTime(0, t + sec + .5);
    n.connect(bp); bp.connect(ng); ng.connect(out);
  }
  function knock(n = 1) {
    if (!ac) return;
    const t = now();
    // wooden body: band-passed noise thump + low sine
    const s = noiseSrc(t, .3), bp = ac.createBiquadFilter(), g = ac.createGain();
    bp.type = 'bandpass'; bp.frequency.value = 170 + n * 15; bp.Q.value = 1.3;
    env(g, t, .9, .003, .16);
    s.connect(bp); bp.connect(g); g.connect(out);
    const o = ac.createOscillator(), og = ac.createGain();
    o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(55, t + .2);
    env(og, t, .5, .002, .22);
    o.connect(og); og.connect(out); o.start(t); o.stop(t + .3);
    // a little room echo
    const d = ac.createDelay(); d.delayTime.value = .09; const dg = ac.createGain(); dg.gain.value = .18;
    g.connect(d); d.connect(dg); dg.connect(out);
  }
  function latch() {
    if (!ac) return;
    const t = now();
    [0, .07].forEach((dt, i) => {
      const s = noiseSrc(t + dt, .05), hp = ac.createBiquadFilter(), g = ac.createGain();
      hp.type = 'highpass'; hp.frequency.value = 2500;
      env(g, t + dt, i ? .25 : .4, .001, .04);
      s.connect(hp); hp.connect(g); g.connect(out);
      const o = ac.createOscillator(), og = ac.createGain();
      o.frequency.value = i ? 1850 : 2300; env(og, t + dt, .05, .001, .12);
      o.connect(og); og.connect(out); o.start(t + dt); o.stop(t + dt + .15);
    });
  }
  function creak(sec = 1.8) {
    if (!ac) return;
    const t = now() + .05;
    const o = ac.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(70, t);
    o.frequency.linearRampToValueAtTime(115, t + sec * .4);
    o.frequency.linearRampToValueAtTime(88, t + sec);
    const vib = ac.createOscillator(), vg = ac.createGain();
    vib.frequency.value = 17; vg.gain.value = 9; vib.connect(vg); vg.connect(o.frequency);
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 950; bp.Q.value = 7;
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .15);
    g.gain.setValueAtTime(.16, t + sec * .6); g.gain.linearRampToValueAtTime(0, t + sec);
    o.connect(bp); bp.connect(g); g.connect(out);
    o.start(t); vib.start(t); o.stop(t + sec + .1); vib.stop(t + sec + .1);
  }
  function whoosh(sec = 1.6) {
    if (!ac) return;
    const t = now(), s = noiseSrc(t, sec + .2), bp = ac.createBiquadFilter(), g = ac.createGain();
    bp.type = 'bandpass'; bp.Q.value = .9;
    bp.frequency.setValueAtTime(250, t); bp.frequency.exponentialRampToValueAtTime(2600, t + sec * .7);
    bp.frequency.exponentialRampToValueAtTime(700, t + sec);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.32, t + sec * .7); g.gain.linearRampToValueAtTime(0, t + sec);
    s.connect(bp); bp.connect(g); g.connect(out);
  }

  window.SFX = { unlock, get ctx() { return ac; }, ambience, chime, swell, knock, latch, creak, whoosh };
})();
