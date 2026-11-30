/* Orchestration: binds config → page, runs the cinematic intro, scroll reveals,
   countdown, calendar, directions and the music/motion controls. */
(function () {
  const cfg = window.INVITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const motion = !reduce && hasGsap;
  if (motion) { html.classList.add('motion'); gsap.registerPlugin(ScrollTrigger); }
  html.classList.add('locked');

  /* ───────── Config → DOM ───────── */
  const params = new URLSearchParams(location.search);
  const to = (params.get('to') || '').trim().slice(0, 60);
  const tz = cfg.barat.timeZone || 'Asia/Karachi';
  const start = new Date(cfg.barat.start);
  const end = new Date(cfg.barat.end || start.getTime() + 4 * 3600e3);
  const fmt = (o) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, ...o }).format(start);
  const clock = (d) => new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' }).format(d);

  const groomClean = cfg.groom;
  const gp = cfg.groomParent || null;
  const values = {
    groomRelation: gp ? gp.relation || 'son of' : '',
    groomRank: gp ? gp.rank || '' : '',
    groomParentName: gp ? gp.name || '' : '',
    groomParentLine: gp ? [gp.rank, gp.name].filter(Boolean).join(' ') : '',
    guest: to ? (/family/i.test(to) ? to : `${to} & family`) : cfg.defaultGuest,
    hosts: cfg.hosts,
    hostsFamily: cfg.hostsFamily,
    bride: cfg.bride,
    groom: groomClean,
    dateLong: `${fmt({ weekday: 'long' })} · ${fmt({ day: 'numeric', month: 'long', year: 'numeric' })}`,
    weekday: fmt({ weekday: 'long' }),
    day: fmt({ day: '2-digit' }),
    monthYear: fmt({ month: 'long', year: 'numeric' }),
    time: cfg.barat.showEndTime
      ? `${clock(start)} – ${clock(end)}`
      : `${clock(start)} ${cfg.barat.timeNote || ''}`.trim(),
    initialB: (cfg.bride || 'R').trim().charAt(0).toUpperCase(),
    initialG: (cfg.groom || '').replace(/[\[\]]/g, '').trim().charAt(0).toUpperCase() || '♥',
    contacts: cfg.contacts || [],
    venueName: cfg.venue.name,
    venueCity: cfg.venue.city,
  };
  $$('[data-bind]').forEach((el) => {
    const v = values[el.dataset.bind];
    if (v == null) return;
    el.textContent = v;
    if (el.hidden && v) el.hidden = false;
  });
  $('.date').setAttribute('aria-label', `${values.weekday}, ${fmt({ day: 'numeric', month: 'long', year: 'numeric' })}`);
  $('#names').setAttribute('aria-label', `${cfg.bride} with ${groomClean}` + (gp ? `, ${values.groomRelation} ${values.groomParentLine}` : ''));
  if (!gp) $('#groomParent').remove();
  document.title = `${cfg.bride} & ${groomClean} · Barat Invitation`;

  // Contact numbers: tap to call (local 03xx… → +923xx…)
  const contactList = $('#contactList');
  if (contactList) {
    if (!values.contacts.length) contactList.parentElement.remove();
    values.contacts.forEach((num) => {
      const digits = String(num).replace(/\D/g, '');
      const intl = digits.startsWith('0') ? '+92' + digits.slice(1) : '+' + digits;
      const a = document.createElement('a');
      a.className = 'btn contact__num'; a.href = 'tel:' + intl;
      a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>';
      a.append(num);
      a.setAttribute('aria-label', 'Call ' + num);
      contactList.appendChild(a);
    });
  }

  // Split names into letters for the per-glyph reveal
  $$('[data-split]').forEach((el) => {
    const t = el.textContent;
    el.textContent = '';
    for (const c of t) {
      const s = document.createElement('span');
      s.className = 'ch'; s.setAttribute('aria-hidden', 'true');
      s.textContent = c === ' ' ? ' ' : c;
      el.appendChild(s);
    }
    el.classList.add('is-split');
  });

  /* ───────── Artwork + FX ───────── */
  Gate.build(cfg);
  FX.init($('#fx'), { animate: !reduce });

  /* ───────── Music ───────── */
  // Two sources: a YouTube video streamed through the official embed player (music.youtubeId),
  // or a local MP3 (music.src). Either way, playback starts on the guest's tap on the seal.
  const musicBtn = $('#musicBtn');
  const music = cfg.music || {};
  const targetVol = music.volume ?? .55;
  let audio = null, yt = null, ytReady = false, wantPlay = false, musicOn = false;

  function setMusicUi(on) {
    musicOn = on;
    musicBtn.hidden = false;
    musicBtn.dataset.state = on ? 'on' : 'off';
    musicBtn.setAttribute('aria-label', on ? 'Mute music' : 'Play music');
  }
  function fadeIn(setVol) {
    const o = { v: 0 }; setVol(0);
    if (hasGsap) gsap.to(o, { v: targetVol, duration: 3, ease: 'power1.out', onUpdate: () => setVol(o.v) });
    else setVol(targetVol);
  }

  // Load the YouTube player early (once the doors are showing) so a tap can start it instantly,
  // which mobile browsers require: playback has to begin inside the tap itself.
  function preloadYouTube() {
    if (!music.youtubeId || window.YT) return;
    window.onYouTubeIframeAPIReady = () => {
      yt = new YT.Player('ytPlayer', {
        width: 200, height: 200, videoId: music.youtubeId,
        playerVars: { playsinline: 1, controls: 0, disablekb: 1, rel: 0, loop: 1, playlist: music.youtubeId, start: music.startAt || 0 },
        events: {
          onReady: () => { ytReady = true; if (wantPlay) playYouTube(); },
          onStateChange: (e) => { if (e.data === 1 && wantFade && !musicOn) setMusicUi(true); },
          onError: () => { musicBtn.hidden = true; },
        },
      });
    };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => { musicBtn.hidden = true; };
    document.head.appendChild(s);
  }
  // Music starts silently inside the guest's first tap (phones only allow playback from a tap),
  // then fades in as the doors open, so no second tap is ever needed.
  let musicStarted = false, wantFade = false;
  function fadeYT() { if (yt.unMute) yt.unMute(); fadeIn((v) => yt.setVolume(Math.round(v * 100))); }
  function playYouTube() {
    yt.setVolume(0);
    yt.playVideo();
    if (wantFade) fadeYT();
  }
  function startMusic() {
    if (musicStarted) return;
    musicStarted = true;
    if (music.youtubeId) {
      wantPlay = true;
      if (ytReady) playYouTube();
      return;
    }
    if (!music.src) return;
    audio = new Audio(music.src);
    audio.loop = true; audio.preload = 'auto';
    audio.muted = true; audio.volume = 0;          // muted works on iPhones, where volume is fixed
    audio.addEventListener('error', () => { musicBtn.hidden = true; });
    audio.play().then(() => { if (wantFade) fadeMusicIn(true); }).catch(() => { musicBtn.hidden = true; });
  }
  function fadeMusicIn(force) {
    if (wantFade && !force) return;
    wantFade = true;
    setMusicUi(true);
    if (music.youtubeId) { if (yt && ytReady) fadeYT(); }
    else if (audio) { try { audio.currentTime = 0; } catch (e) {} audio.muted = false; fadeIn((v) => { audio.volume = v; }); }   // start the song from its opening
  }
  musicBtn.addEventListener('click', () => {
    if (yt && ytReady) {
      if (musicOn) { yt.pauseVideo(); setMusicUi(false); } else { yt.setVolume(Math.round(targetVol * 100)); yt.playVideo(); setMusicUi(true); }
    } else if (audio) {
      if (audio.paused) { audio.play(); setMusicUi(true); } else { audio.pause(); setMusicUi(false); }
    }
  });

  /* ───────── Motion pause (WCAG 2.2.2) ───────── */
  const motionBtn = $('#motionBtn');
  if (reduce) motionBtn.hidden = true;
  motionBtn.addEventListener('click', () => {
    const paused = !html.classList.contains('motion-paused');
    html.classList.toggle('motion-paused', paused);
    FX.setPaused(paused);
    motionBtn.dataset.state = paused ? 'paused' : 'playing';
    motionBtn.setAttribute('aria-label', paused ? 'Play animations' : 'Pause animations');
  });

  /* ───────── ACT 0/I — Prelude → doors ───────── */
  const gate = $('#gate');
  const openBtn = $('#openBtn');
  let prelude = null;

  /* Phases: 'begin' (tap to start) → 'intro' (Bismillah, title cards, approach) → 'doors' (seal glows, doors open by themselves) → 'opening' */
  let phase = 'begin', intro = null, breathe = null, sealTl = null;
  const skipBtn = $('#skipBtn');

  function setupIntro() {
    if (!motion) {
      // Reduced motion / no GSAP: no cinematic intro, the doors wait for a single tap
      ['.begin', '.prelude', '.approach'].forEach((q) => { const el = $(q); if (el) el.remove(); });
      $('#ctaText').textContent = 'Tap to open';
      phase = 'doors';
      return;
    }
    gsap.set('.portal, .gate__top > *, .gate__bottom > *', { opacity: 0 });
    gsap.from('.begin__btn, .begin__cta, .begin__hint', { opacity: 0, y: 14, duration: 1.2, stagger: .15, ease: 'power3.out' });
  }

  function begin() {
    if (phase !== 'begin') return;
    phase = 'intro';
    if (window.SFX) { SFX.unlock(); SFX.ambience.start(); }
    if (window.Fireworks) Fireworks.prime();
    startMusic();   // silent for now, inside this tap; fades in when the doors open
    gsap.to('.begin', { opacity: 0, duration: .9, ease: 'power2.inOut', onComplete: () => $('.begin').remove() });
    skipBtn.hidden = false;
    gsap.fromTo(skipBtn, { opacity: 0 }, { opacity: 1, duration: .8, delay: 1.2 });
    runIntro();
  }

  function runIntro() {
    const cards = $$('.title-card');
    intro = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: enterDoors, delay: .3 })
      // Bismillah
      .to('.prelude__thread', { scaleX: 1, duration: .9, ease: 'power3.inOut' })
      .call(() => window.SFX && SFX.chime(), null, '-=.3')
      .to('.prelude__bismillah', { clipPath: 'inset(0 0 0 0%)', duration: 1.3, ease: 'power2.inOut' }, '-=.4')
      .to('.prelude__bismillah', { backgroundPosition: '100% 0', duration: 1.5, ease: 'power1.inOut' }, '<.3')
      .to('.prelude__thread--b', { scaleX: 1, duration: .9, ease: 'power3.inOut' }, '<')
      .to('.prelude__thread, .prelude__bismillah', { opacity: 0, y: -10, filter: 'blur(6px)', duration: .6, ease: 'power2.in' }, '+=.2');
    // Title cards: drift in from a soft blur, hold, drift out
    cards.forEach((c, i) => {
      intro
        .fromTo(c, { opacity: 0, y: 14, filter: 'blur(10px)', letterSpacing: '.06em' },
          { opacity: 1, y: 0, filter: 'blur(0px)', letterSpacing: '0em', duration: .75, ease: 'power2.out' }, i ? '-=.3' : '+=.05')
        .to(c, { opacity: 0, y: -10, filter: 'blur(8px)', duration: .5, ease: 'power2.in' }, '+=.45');
    });
    // Approach shot: sky → clouds rushing past → palace rises → push into its glowing doorway
    intro
      .addLabel('approach', '-=.35')
      .call(() => window.SFX && SFX.swell(3.6), null, 'approach')
      .set('.approach', { opacity: 1 }, 'approach')
      .to('.prelude', { opacity: 0, duration: .9, ease: 'power2.inOut' }, 'approach')
      .fromTo('.approach__stars', { yPercent: 0 }, { yPercent: -14, duration: 3.6, ease: 'none' }, 'approach')
      .fromTo('.approach__moon', { y: 0 }, { y: -90, duration: 3.6, ease: 'power1.in' }, 'approach')
      .fromTo('.approach__cloud', { yPercent: 60, opacity: 0 }, { yPercent: -260, opacity: 1, duration: 2.6, ease: 'power1.in', stagger: .25 }, 'approach')
      .to('.approach__cloud', { opacity: 0, duration: .8 }, 'approach+=2.2')
      .fromTo('.approach__palace', { yPercent: 75, scale: 1 }, { yPercent: 0, duration: 1.8, ease: 'power2.out' }, 'approach+=.1')
      .to('.approach__palace', { scale: 5.5, duration: 1.5, ease: 'power3.in' }, 'approach+=1.6')
      .to('.approach__glow', { opacity: 1, scale: 1.6, duration: 1.3, ease: 'power2.in' }, 'approach+=1.8')
      // cut through the glow to the carved doors
      .addLabel('doors', 'approach+=2.9')
      .to('.approach', { opacity: 0, duration: .9, ease: 'power2.inOut' }, 'doors')
      .fromTo('.portal', { opacity: 0, scale: 1.25, filter: 'brightness(2.2) blur(6px)' },
        { opacity: 1, scale: 1, filter: 'brightness(1) blur(0px)', duration: 1.6, ease: 'power3.out', clearProps: 'filter' }, 'doors')
      .to('.gate__top > *, .gate__bottom > *', { opacity: 1, y: 0, stagger: .14, duration: 1 }, 'doors+=.7')
      .call(enterDoors, null, 'doors+=.5')   // the seal glow starts as soon as the doors are there
      .set('.prelude, .approach', { display: 'none' });
  }

  // Doors waiting: warm light breathes through the lattice and the gap between the doors
  function enterDoors() {
    if (phase === 'doors' || phase === 'opening') return;
    phase = 'doors';
    gsap.to(skipBtn, { opacity: 0, duration: .5, onComplete: () => { skipBtn.hidden = true; } });
    gsap.set('.portal__seam', { opacity: .3, scaleY: 1 });
    gsap.set('.portal__beyond', { opacity: .22 });
    breathe = gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 2.2, ease: 'sine.inOut' } })
      .to('.portal__beyond', { opacity: .42 }, 0)
      .to('.portal__seam', { opacity: .55 }, 0)
      .fromTo('.portal__rays', { opacity: .06 }, { opacity: .16 }, 0);
    gsap.to('.portal__rays', { rotate: 30, duration: 40, ease: 'none', repeat: -1 });

    // The R | U letters light up, the seal blooms with warm light, the lattice brightens… then the doors open
    sealTl = gsap.timeline({ delay: .9 })
      .call(() => { if (breathe) { breathe.kill(); breathe = null; } if (window.SFX) SFX.chime(); })
      .to('.seal-half text:last-of-type', { fill: '#fff8e1', duration: 1.1, ease: 'power2.out' })
      .to('.seal-half text:first-of-type', { opacity: 1, fill: '#ffffff', duration: 1.1, ease: 'power2.out' }, '<')
      .fromTo('.seal-glow', { opacity: 0, scale: .55 }, { opacity: 1, scale: 1.25, duration: 1.4, ease: 'power2.out' }, '<')
      .call(() => $('.seal-glow').classList.add('is-glinting'), null, '<.35')
      .to('.portal__beyond', { opacity: .6, duration: 1.4, ease: 'sine.inOut' }, '<')
      .to('.portal__seam', { opacity: .95, duration: 1.2, ease: 'sine.inOut' }, '<')
      .to('.portal__rays', { opacity: .3, duration: 1.4 }, '<')
      .call(openInvite, null, '+=.9');
  }

  skipBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (intro) intro.progress(1); else enterDoors();
    if (window.SFX) SFX.ambience.start();
  });

  let opened = false, openTl = null;
  function openInvite() {
    if (opened) { if (openTl) openTl.timeScale(3); return; } // a further tap fast-forwards
    opened = true;
    phase = 'opening';
    if (intro) intro.progress(1);
    if (breathe) { breathe.kill(); breathe = null; }
    if (sealTl) { sealTl.kill(); sealTl = null; }
    startMusic();
    fadeMusicIn();

    if (!motion) {
      gate.style.transition = 'opacity .7s ease';
      gate.style.opacity = '0';
      setTimeout(finishOpen, 700);
      return;
    }

    const portal = $('.portal').getBoundingClientRect();
    const scene = $('.gate__scene').getBoundingClientRect();
    const ox = portal.left + portal.width / 2 - scene.left;
    const oy = portal.top + portal.height * .55 - scene.top;
    gsap.set('.gate__scene', { transformOrigin: `${ox}px ${oy}px` });
    const cx = portal.left + portal.width / 2, cy = portal.top + portal.height * .52;
    const hero = heroIntro().pause(); // from-states apply now, so nothing flashes before its cue

    openTl = gsap.timeline({ onComplete: finishOpen })
      .call(() => window.SFX && SFX.latch(), null, .05)
      .to('.portal__halo, .gate__top, .gate__bottom', { opacity: 0, duration: .45, ease: 'power2.out' }, 0)
      .to('.portal__seam', { opacity: 1, scaleY: 1, duration: .55, ease: 'power2.out' }, .1)
      // unlatch: a small inward nudge before the swing
      .to('.door--l', { rotateY: 5, duration: .2, ease: 'power1.inOut', yoyo: true, repeat: 1 }, .45)
      .to('.door--r', { rotateY: -5, duration: .2, ease: 'power1.inOut', yoyo: true, repeat: 1 }, .45)
      .to('.seal-glow', { opacity: 0, scale: 1.6, duration: 1.2, ease: 'power2.in' }, .7)
      .addLabel('swing', .95)
      .call(() => window.SFX && SFX.creak(2.3), null, 'swing')
      .to('.door--l', { rotateY: 108, duration: 2.5, ease: 'power3.inOut' }, 'swing')
      .to('.door--r', { rotateY: -108, duration: 2.5, ease: 'power3.inOut' }, 'swing')
      .to('.door__shade', { opacity: 1, duration: 2, ease: 'power2.in' }, 'swing')
      .to('.portal__beyond', { opacity: 1, duration: 1.3, ease: 'power2.out' }, 'swing+=.1')
      .to('.portal__seam', { opacity: 0, duration: .4 }, 'swing+=.25')
      .to('.portal__rays', { opacity: 1, duration: 1.8, ease: 'power2.out' }, 'swing+=.3')
      .fromTo('.portal__rays', { rotate: -8 }, { rotate: 22, duration: 4.5, ease: 'none' }, 'swing')
      .call(() => FX.burst(cx, cy, 70, 0), null, 'swing+=.35')
      .addLabel('push', 'swing+=1.55')
      .call(() => { if (window.SFX) { SFX.whoosh(1.9); SFX.ambience.stop(2.5); } }, null, 'push')
      .to('.gate__scene', { scale: 6, duration: 1.8, ease: 'power3.in' }, 'push')
      .to('.gate__wall', { scale: 1.7, opacity: 0, duration: 1.6, ease: 'power2.in' }, 'push')
      .to('.portal__rays', { opacity: 0, duration: 1.2 }, 'push+=.4')
      .to(gate, { backgroundColor: 'rgba(10,5,16,0)', duration: 1, ease: 'power2.in' }, 'push+=.5')
      .to('.gate__scene', { opacity: 0, duration: .8, ease: 'power2.in' }, 'push+=1.05')
      .fromTo('.hero__layers', { scale: 1.2, opacity: .3 }, { scale: 1, opacity: 1, duration: 2.8, ease: 'power3.out' }, 'push+=.7')
      .call(() => hero.play(), null, 'push+=1.25')
      .to('.letterbox__bar', { scaleY: 0, duration: 1.3, ease: 'power3.inOut' }, 'push+=1.2');
  }

  function heroIntro() {
    const ch = { opacity: 0, yPercent: 70, rotateX: -85, filter: 'blur(10px)', duration: 1.15, ease: 'power3.out', stagger: .075 };
    return gsap.timeline()
      .call(() => FX.startPetals())
      .from('.bismillah', { opacity: 0, y: 18, filter: 'blur(8px)', duration: 1.2, ease: 'power3.out', clearProps: 'filter' })
      .from('.flourish', { scaleX: 0, opacity: 0, duration: 1, ease: 'power3.inOut' }, '-=.7')
      .from('.hero__hosts', { opacity: 0, y: 14, letterSpacing: '.42em', duration: 1.2, ease: 'power3.out' }, '-=.6')
      .from('.hero__lead', { opacity: 0, y: 12, duration: 1, ease: 'power2.out' }, '-=.75')
      .from('.name--bride .ch', { ...ch, clearProps: 'filter' }, '-=.45')
      .from('.names__with', { opacity: 0, scale: .5, duration: 1, ease: 'back.out(2.2)' }, '-=.55')
      .from('.name--groom .ch', { ...ch, clearProps: 'filter' }, '-=.55')
      .from('.groom-parent > *', { opacity: 0, y: 10, filter: 'blur(6px)', duration: .9, stagger: .18, ease: 'power2.out', clearProps: 'filter' }, '-=.35')
      .fromTo('.names .ch', { backgroundPosition: '0% 0' }, { backgroundPosition: '100% 0', duration: 1.6, ease: 'power2.inOut', stagger: .05 }, '-=.7')
      .from('.scroll-cue', { opacity: 0, y: 8, duration: .9 }, '-=.5');
  }

  function finishOpen() {
    gate.hidden = true;
    html.classList.remove('locked');
    html.classList.add('is-open');
    if (!motion) FX.startPetals();
    $('#names').setAttribute('tabindex', '-1');
    $('#names').focus({ preventScroll: true });
    if (motion) setupReveals();
  }

  // Taps act on finger-up (instant, never swallowed as a double-tap, and still unlocks sound).
  // Keyboard presses arrive as clicks with detail 0.
  const gateTap = () => {
    if (phase === 'begin') begin();
    else if (phase === 'doors') openInvite();   // optional: a tap just opens the doors sooner
    else if (phase === 'opening' && openTl) openTl.timeScale(3);
  };
  gate.addEventListener('pointerup', (e) => { if (e.target.closest('#skipBtn')) return; if (e.isPrimary !== false) gateTap(); });
  gate.addEventListener('click', (e) => { if (e.detail === 0 && !e.target.closest('#skipBtn')) gateTap(); });

  // Wait briefly for the fonts so the Bismillah and the seal letters render in the right faces
  Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1800))])
    .then(() => { setupIntro(); preloadYouTube(); });

  /* ───────── Scroll reveals ───────── */
  function setupReveals() {
    ScrollTrigger.refresh();

    const rtl = $$('.verse__ar, .closing__dua');
    rtl.forEach((el) => {
      gsap.fromTo(el, { opacity: 1, clipPath: 'inset(0 0 0 100%)' },
        { clipPath: 'inset(0 0 0 0%)', duration: 2, ease: 'power2.inOut', clearProps: 'clipPath',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
    });

    ScrollTrigger.batch($$('.reveal').filter((el) => !rtl.includes(el)), {
      start: 'top 90%', once: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 30, filter: 'blur(6px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.15, ease: 'power3.out', stagger: .12, clearProps: 'filter' }),
    });

    $$('.arch-card').forEach((card) => {
      const frame = $('.arch-card__frame', card), img = $('img', card), cap = $('figcaption', card);
      gsap.set(cap, { opacity: 0 });
      gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 82%', once: true } })
        .fromTo(frame, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'power3.inOut', clearProps: 'clipPath' })
        .fromTo(cap, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .9, ease: 'power2.out' }, '-=.5');
      // gentle drift; the 'fit' card (Save the Date) barely moves so its lettering always stays in frame
      const fit = card.classList.contains('arch-card--fit');
      gsap.fromTo(img, fit ? { scale: 1 } : { scale: 1.28, yPercent: -5 }, { ...(fit ? { scale: 1.04 } : { scale: 1.06, yPercent: 5 }), ease: 'none',
        scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    const card = $('.card');
    gsap.fromTo(card, { clipPath: 'inset(50% 0% 50% 0%)', opacity: .4 },
      { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 1.6, ease: 'power3.inOut', clearProps: 'clipPath',
        scrollTrigger: { trigger: card, start: 'top 80%', once: true } });

    ScrollTrigger.create({ trigger: '#closing', start: 'top 55%', once: true, onEnter: () => FX.shower(30) });
  }

  // "Scratch the gold card below" link: glide to the scratch card, centred on screen
  $$('.cta-caption__link').forEach((l) => l.addEventListener('click', (e) => {
    e.preventDefault();
    $('#scratch').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  }));

  /* ───────── Scratch-to-reveal date ───────── */
  // Gold foil drawn on a canvas over the date; guests rub it away with a finger or the mouse.
  // Once about half is cleared, the rest dissolves with a sparkle burst. The hint button reveals it in one go
  // (for keyboard and screen-reader users, or anyone who just wants to see it).
  (function setupScratch() {
    const box = $('#scratch'), cv = $('.scratch__foil', box), hint = $('#scratchHint');
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    let w = 0, h = 0, dpr = 1, drawing = false, last = null, strokes = 0, revealed = false;

    function paintFoil() {
      const r = box.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 2); w = r.width; h = r.height;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#8a6a2b'); g.addColorStop(.28, '#e9cd85'); g.addColorStop(.46, '#fff1c2');
      g.addColorStop(.62, '#c9a24a'); g.addColorStop(1, '#7a5a1e');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // brushed-metal grain + glitter
      for (let i = 0; i < w * h / 18; i++) {
        ctx.fillStyle = Math.random() < .5 ? 'rgba(255,248,220,.18)' : 'rgba(90,60,10,.14)';
        ctx.fillRect(Math.random() * w, Math.random() * h, Math.random() * 3 + .5, .7);
      }
      for (let i = 0; i < w * h / 380; i++) {
        ctx.fillStyle = 'rgba(255,255,240,.9)';
        ctx.beginPath(); ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 1.1 + .3, 0, Math.PI * 2); ctx.fill();
      }
      // engraved inner border
      ctx.strokeStyle = 'rgba(90,60,10,.45)'; ctx.lineWidth = 1;
      ctx.strokeRect(6.5, 6.5, w - 13, h - 13);
      ctx.strokeStyle = 'rgba(255,240,200,.5)';
      ctx.strokeRect(7.5, 7.5, w - 15, h - 15);
    }

    function pos(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function scratchTo(p) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 38;
      ctx.beginPath(); ctx.moveTo((last || p).x, (last || p).y); ctx.lineTo(p.x + .01, p.y); ctx.stroke();
      last = p;
      if (Math.random() < .35) {
        const r = cv.getBoundingClientRect();
        FX.burst(r.left + p.x, r.top + p.y, 4, 0);
      }
    }
    function cleared() {
      const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
      let clear = 0, n = 0;
      for (let i = 3; i < d.length; i += 4 * 24) { n++; if (d[i] < 40) clear++; }
      return clear / n;
    }
    function reveal() {
      if (revealed) return;
      revealed = true;
      box.classList.add('is-revealed');
      hint.setAttribute('tabindex', '-1');
      const r = box.getBoundingClientRect();
      FX.burst(r.left + r.width / 2, r.top + r.height / 2, 80, 16);
      // Celebration: 5 s of fireworks over the card (with sound), then a slow fade
      if (motion && !html.classList.contains('motion-paused') && window.Fireworks) {
        Fireworks.show({ duration: 5000, fade: 2800, focus: r });
      }
      if (motion) {
        gsap.fromTo('.date__day', { scale: .6, opacity: 0 }, { scale: 1, opacity: 1, duration: 1, ease: 'back.out(2.4)', delay: .15 });
        gsap.fromTo('.date__weekday, .date__month', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .8, stagger: .1, delay: .3 });
      }
      setTimeout(() => cv.remove(), 1000);
      showDownload();
    }

    cv.addEventListener('pointerdown', (e) => {
      if (revealed) return;
      if (window.Fireworks) Fireworks.prime();   // unlock audio inside the gesture
      drawing = true; last = null; cv.setPointerCapture(e.pointerId);
      box.classList.add('is-scratching');
      scratchTo(pos(e));
    });
    cv.addEventListener('pointermove', (e) => { if (drawing) scratchTo(pos(e)); });
    const end = () => {
      if (!drawing) return;
      drawing = false; last = null; strokes++;
      if (cleared() > .5 || strokes >= 12) reveal();
    };
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
    hint.addEventListener('click', () => { if (window.Fireworks) Fireworks.prime(); reveal(); });

    paintFoil();
    if ('ResizeObserver' in window) new ResizeObserver(() => { if (!revealed && !box.classList.contains('is-scratching')) paintFoil(); }).observe(box);
  })();

  /* ───────── Tap anywhere → a heart firework ───────── */
  // Once the invitation is open, a tap on empty space launches one rocket that bursts into hearts
  // where the guest tapped. Taps on buttons, links, the map, the scratch card or the controls are left alone.
  document.addEventListener('click', (e) => {
    if (!html.classList.contains('is-open') || !window.Fireworks) return;
    if (!motion || html.classList.contains('motion-paused')) return;
    if (e.target.closest('a, button, input, textarea, select, label, iframe, .scratch, .map, .controls')) return;
    Fireworks.prime();
    Fireworks.tap(e.clientX, e.clientY);
  });

  /* ───────── Download the invitation as an image card ───────── */
  const dlBtn = $('#downloadBtn');
  function showDownload() {
    if (!dlBtn.hidden) return;
    dlBtn.hidden = false;
    if (motion) gsap.fromTo(dlBtn, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .9, delay: 1.2, ease: 'back.out(1.6)' });
  }
  dlBtn.addEventListener('click', async () => {
    if (dlBtn.getAttribute('aria-busy') === 'true' || !window.InviteCard) return;
    const label = $('span', dlBtn), old = label.textContent;
    dlBtn.setAttribute('aria-busy', 'true'); label.textContent = 'Preparing…';
    try {
      const safe = (t) => String(t).replace(/[^\w]+/g, '-').replace(/^-|-$/g, '');
      await InviteCard.download(values, `${safe(cfg.bride)}-${safe(groomClean)}-Barat-Invitation.jpg`);
      label.textContent = 'Saved ✓';
    } catch (e) {
      label.textContent = 'Try again';
    }
    setTimeout(() => { label.textContent = old; dlBtn.removeAttribute('aria-busy'); }, 2200);
  });

  /* ───────── Countdown ───────── */
  const cells = Object.fromEntries($$('.countdown__num').map((n) => [n.dataset.unit, n]));
  function tickCountdown() {
    let ms = start - Date.now();
    if (isNaN(ms)) return;
    if (ms <= 0) {
      $('#countdown').hidden = true; $('.countdown__done').hidden = false;
      return clearInterval(timer);
    }
    const d = Math.floor(ms / 864e5); ms -= d * 864e5;
    const h = Math.floor(ms / 36e5); ms -= h * 36e5;
    const m = Math.floor(ms / 6e4); ms -= m * 6e4;
    const s = Math.floor(ms / 1e3);
    for (const [k, v] of Object.entries({ d, h, m, s })) {
      const txt = String(v).padStart(2, '0');
      const el = cells[k];
      if (el.textContent !== txt) {
        el.textContent = txt;
        el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick');
      }
    }
  }
  const timer = setInterval(tickCountdown, 1000);
  tickCountdown();

  /* ───────── Calendar + directions ───────── */
  const title = `Barat · ${cfg.bride} with ${groomClean}`;
  const where = [cfg.venue.name, cfg.venue.city].filter(Boolean).join(', ');
  const details = `With the blessings of Allah, ${cfg.hostsFamily} request the honour of your presence at the Barat of their beloved daughter ${cfg.bride}.`;
  const utc = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const icsEsc = (s) => String(s).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n');

  $('#gcalBtn').href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
    action: 'TEMPLATE', text: title, dates: `${utc(start)}/${utc(end)}`, details, location: where, ctz: tz,
  });

  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Rafiq Family//Barat Invitation//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:barat-${utc(start)}-ramsha@invitation`,
    `DTSTAMP:${utc(new Date())}`,
    `DTSTART:${utc(start)}`,
    `DTEND:${utc(end)}`,
    `SUMMARY:${icsEsc(title)}`,
    `LOCATION:${icsEsc(where)}`,
    `DESCRIPTION:${icsEsc(details)}`,
    'BEGIN:VALARM', 'TRIGGER:-PT3H', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(title)}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  $('#icsBtn').href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);

  // Embedded map (Google's key-free embed); pinned by coordinates when available
  const v = cfg.venue;
  const mapQ = v.lat && v.lng ? `${v.lat},${v.lng} (${v.name})` : where;
  const frame = $('#mapFrame');
  frame.src = `https://maps.google.com/maps?q=${encodeURIComponent(mapQ)}&z=16&output=embed`;
  frame.title = `Map showing ${where}`;

  $('#mapOpenBtn').href = $('#mapBtn').href = cfg.venue.mapsUrl ||
    'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(where);

  // Exposed for automated checks
  window.__invite = { values, ics };
})();
