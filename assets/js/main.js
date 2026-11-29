/* Orchestration: binds config → page, runs the cinematic intro, scroll reveals,
   countdown, calendar, directions, WhatsApp RSVP and the music/motion controls. */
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
  const values = {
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
    venueName: cfg.venue.name,
    venueCity: cfg.venue.city,
    replyBy: cfg.rsvp.replyBy ? `Kindly reply by ${cfg.rsvp.replyBy}` : '',
  };
  $$('[data-bind]').forEach((el) => {
    const v = values[el.dataset.bind];
    if (v == null) return;
    el.textContent = v;
    if (el.hidden && v) el.hidden = false;
  });
  $('.date').setAttribute('aria-label', `${values.weekday}, ${fmt({ day: 'numeric', month: 'long', year: 'numeric' })}`);
  $('#names').setAttribute('aria-label', `${cfg.bride} with ${groomClean}`);
  document.title = `${cfg.bride}'s Barat — An Invitation`;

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
  function nowPlaying() {
    if (!music.credit) return;
    const t = $('#nowPlaying');
    t.querySelector('span').textContent = music.credit;
    t.hidden = false;
    requestAnimationFrame(() => t.classList.add('is-shown'));
    setTimeout(() => t.classList.remove('is-shown'), 5200);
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
          onStateChange: (e) => { if (e.data === 1 && !musicOn) { setMusicUi(true); nowPlaying(); } },
          onError: () => { musicBtn.hidden = true; },
        },
      });
    };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => { musicBtn.hidden = true; };
    document.head.appendChild(s);
  }
  function playYouTube() {
    fadeIn((v) => yt.setVolume(Math.round(v * 100)));
    yt.playVideo();
  }

  function startMusic() {
    if (music.youtubeId) {
      wantPlay = true;
      if (ytReady) playYouTube();
      return;
    }
    if (!music.src) return;
    audio = new Audio(music.src);
    audio.loop = true; audio.preload = 'auto';
    audio.addEventListener('error', () => { musicBtn.hidden = true; });
    audio.play().then(() => {
      setMusicUi(true); nowPlaying();
      fadeIn((v) => { audio.volume = v; });
    }).catch(() => { musicBtn.hidden = true; });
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

  function runPrelude() {
    if (!motion) { $('.prelude').remove(); return; }
    gsap.set('.portal, .gate__top > *, .gate__bottom > *', { opacity: 0 });
    prelude = gsap.timeline({ defaults: { ease: 'power3.out' } })
      .to('.prelude__thread', { scaleX: 1, duration: 1.1, ease: 'power3.inOut' })
      .to('.prelude__bismillah', { clipPath: 'inset(0 0 0 0%)', duration: 1.5, ease: 'power2.inOut' }, '-=.45')
      .to('.prelude__bismillah', { backgroundPosition: '100% 0', duration: 1.6, ease: 'power1.inOut' }, '<.3')
      .to('.prelude__thread--b', { scaleX: 1, duration: 1, ease: 'power3.inOut' }, '<')
      .to('.prelude', { opacity: 0, duration: 1, ease: 'power2.inOut' }, '+=.5')
      .fromTo('.portal', { opacity: 0, scale: .9, y: 24, filter: 'brightness(.3)' },
        { opacity: 1, scale: 1, y: 0, filter: 'brightness(1)', duration: 1.8, clearProps: 'filter' }, '-=.6')
      .to('.gate__top > *, .gate__bottom > *', { opacity: 1, y: 0, stagger: .14, duration: 1 }, '-=1.1')
      .set('.prelude', { display: 'none' });
  }

  let opened = false, openTl = null;
  function openInvite() {
    if (opened) { if (openTl) openTl.timeScale(3); return; } // second tap fast-forwards
    opened = true;
    if (prelude) prelude.progress(1);
    startMusic();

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
      .to('.portal__halo, .gate__top, .gate__bottom', { opacity: 0, duration: .45, ease: 'power2.out' }, 0)
      .to('.portal__seam', { opacity: 1, scaleY: 1, duration: .55, ease: 'power2.out' }, .1)
      // unlatch: a small inward nudge before the swing
      .to('.door--l', { rotateY: 5, duration: .2, ease: 'power1.inOut', yoyo: true, repeat: 1 }, .45)
      .to('.door--r', { rotateY: -5, duration: .2, ease: 'power1.inOut', yoyo: true, repeat: 1 }, .45)
      .addLabel('swing', .95)
      .to('.door--l', { rotateY: 108, duration: 2.5, ease: 'power3.inOut' }, 'swing')
      .to('.door--r', { rotateY: -108, duration: 2.5, ease: 'power3.inOut' }, 'swing')
      .to('.door__shade', { opacity: 1, duration: 2, ease: 'power2.in' }, 'swing')
      .to('.portal__beyond', { opacity: 1, duration: 1.3, ease: 'power2.out' }, 'swing+=.1')
      .to('.portal__seam', { opacity: 0, duration: .4 }, 'swing+=.25')
      .to('.portal__rays', { opacity: 1, duration: 1.8, ease: 'power2.out' }, 'swing+=.3')
      .fromTo('.portal__rays', { rotate: -8 }, { rotate: 22, duration: 4.5, ease: 'none' }, 'swing')
      .call(() => FX.burst(cx, cy, 70, 0), null, 'swing+=.35')
      .addLabel('push', 'swing+=1.55')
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
      .fromTo('.names .ch', { backgroundPosition: '0% 0' }, { backgroundPosition: '100% 0', duration: 1.6, ease: 'power2.inOut', stagger: .05 }, '-=.7')
      .from('.hero__date', { opacity: 0, y: 10, duration: .9, ease: 'power2.out' }, '-=1.4')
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

  openBtn.addEventListener('click', openInvite);
  gate.addEventListener('click', (e) => { if (e.target !== openBtn && !openBtn.contains(e.target)) openInvite(); });

  // Wait briefly for the fonts so the Bismillah and the seal letters render in the right faces
  Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1800))])
    .then(() => { runPrelude(); preloadYouTube(); });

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
      gsap.fromTo(img, { scale: 1.28, yPercent: -5 }, { scale: 1.06, yPercent: 5, ease: 'none',
        scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    const card = $('.card');
    gsap.fromTo(card, { clipPath: 'inset(50% 0% 50% 0%)', opacity: .4 },
      { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 1.6, ease: 'power3.inOut', clearProps: 'clipPath',
        scrollTrigger: { trigger: card, start: 'top 80%', once: true } });
    const dayEl = $('.date__day');
    const dayVal = parseInt(dayEl.textContent, 10);
    if (dayVal) {
      const o = { v: 1 };
      gsap.to(o, { v: dayVal, duration: 1.6, ease: 'power2.out', delay: .5,
        onUpdate: () => { dayEl.textContent = String(Math.round(o.v)).padStart(2, '0'); },
        scrollTrigger: { trigger: card, start: 'top 80%', once: true } });
      dayEl.textContent = '01';
    }

    ScrollTrigger.create({ trigger: '#closing', start: 'top 55%', once: true, onEnter: () => FX.shower(30) });
  }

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

  $('#mapBtn').href = cfg.venue.mapsUrl ||
    'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(where);

  /* ───────── RSVP via WhatsApp ───────── */
  const form = $('#rsvpForm');
  const nameInput = $('#rsvpName');
  const countEl = $('#guestCount');
  let guests = 2;
  if (to) nameInput.value = to.replace(/\s*&?\s*family$/i, '');

  $$('.stepper__btn').forEach((b) => b.addEventListener('click', () => {
    guests = Math.min(15, Math.max(1, guests + Number(b.dataset.step)));
    countEl.textContent = guests;
  }));
  $$('input[name="attending"]').forEach((r) => r.addEventListener('change', () => {
    $('#guestField').hidden = form.attending.value !== 'yes';
  }));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const err = $('#nameError');
    if (!name) {
      nameInput.setAttribute('aria-invalid', 'true'); nameInput.setAttribute('aria-describedby', 'nameError');
      err.hidden = false; nameInput.focus(); return;
    }
    nameInput.removeAttribute('aria-invalid'); err.hidden = true;
    const yes = form.attending.value === 'yes';
    const msg = form.message.value.trim();
    const text = [
      'Assalam-o-Alaikum!',
      `RSVP for ${cfg.bride}'s Barat (${values.dateLong})`,
      '',
      `Name: ${name}`,
      yes ? `Attending: Yes, InshaAllah (${guests} ${guests === 1 ? 'guest' : 'guests'})` : 'Attending: Regretfully unable to attend',
      msg ? `Message: ${msg}` : '',
    ].filter((l, i, a) => l !== '' || (i > 0 && a[i - 1] !== '')).join('\n').trim();
    const url = `https://wa.me/${String(cfg.rsvp.whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;

    const r = form.querySelector('[type="submit"]').getBoundingClientRect();
    FX.burst(r.left + r.width / 2, r.top, 40, 14);
    const w = window.open(url, '_blank');
    if (w) w.opener = null; else location.href = url;
  });

  // Exposed for automated checks
  window.__invite = { values, ics };
})();
