/* InviteCard: draws a 1080×1920 invitation card (status/story size) on a canvas and downloads it as a JPEG.
   Everything is drawn here, in the page's own fonts and gold palette, so it looks like a designed card
   rather than a screenshot. */
(function () {
  const W = 1080, H = 1920, CX = W / 2;
  const GOLD = ['#8a6a2b', '#c9a24a', '#f3dc9a', '#c9a24a', '#8a6a2b'];

  function goldFill(ctx, x0, x1) {
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    GOLD.forEach((c, i) => g.addColorStop(i / (GOLD.length - 1), c));
    return g;
  }
  function text(ctx, str, y, font, fill, opts = {}) {
    ctx.save();
    ctx.font = font;
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    if (opts.spacing) ctx.letterSpacing = opts.spacing + 'px';
    if (opts.dir) ctx.direction = opts.dir;
    let f = fill;
    if (fill === 'gold') { const w = ctx.measureText(str).width; f = goldFill(ctx, CX - w / 2, CX + w / 2); }
    if (opts.glow) { ctx.shadowColor = opts.glow; ctx.shadowBlur = 24; }
    ctx.fillStyle = f;
    ctx.fillText(str, opts.x ?? CX, y);
    ctx.restore();
  }
  function rule(ctx, y, half = 170) {
    ctx.save();
    const g = ctx.createLinearGradient(CX - half, 0, CX + half, 0);
    g.addColorStop(0, 'rgba(201,162,74,0)'); g.addColorStop(.5, '#c9a24a'); g.addColorStop(1, 'rgba(201,162,74,0)');
    ctx.fillStyle = g; ctx.fillRect(CX - half, y, half * 2, 1.6);
    ctx.fillStyle = '#f3dc9a';
    ctx.beginPath(); ctx.moveTo(CX, y - 7); ctx.lineTo(CX + 7, y + 1); ctx.lineTo(CX, y + 9); ctx.lineTo(CX - 7, y + 1); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function svgImage(svgString) {
    return new Promise((res) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => res(null);
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
    });
  }

  async function draw(v) {
    const fonts = [
      '700 120px "Cinzel Decorative"', '600 40px "Cinzel"', '500 40px "Cinzel"', 'italic 400 40px "Cormorant Garamond"',
      '600 56px "Cormorant Garamond"', '80px "Pinyon Script"', '56px "Amiri"', '500 40px "Noto Nastaliq Urdu"',
    ];
    if (document.fonts) await Promise.all(fonts.map((f) => document.fonts.load(f, 'شادی مبارک بِسْمِ ABC 01')).concat(document.fonts.ready)).catch(() => {});

    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');

    // night background
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#05061a'); bg.addColorStop(.45, '#0d1330'); bg.addColorStop(.8, '#1a0d24'); bg.addColorStop(1, '#2b0911');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(CX, 980, 60, CX, 980, 760);
    glow.addColorStop(0, 'rgba(107,22,38,.55)'); glow.addColorStop(1, 'rgba(107,22,38,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    // stars
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 170; i++) {
      const x = rnd() * W, y = rnd() * H * .7, r = rnd() * 1.6 + .3;
      ctx.fillStyle = `rgba(255,250,230,${.25 + rnd() * .6})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    // crescent moon
    // crescent drawn on its own layer so the cut-out doesn't erase the sky behind it
    const m = document.createElement('canvas'); m.width = m.height = 160;
    const mc = m.getContext('2d');
    mc.translate(80, 80); mc.rotate(-.3);
    mc.fillStyle = '#f3dc9a'; mc.beginPath(); mc.arc(0, 0, 40, 0, Math.PI * 2); mc.fill();
    mc.globalCompositeOperation = 'destination-out';
    mc.beginPath(); mc.arc(-16, -9, 38, 0, Math.PI * 2); mc.fill();
    ctx.save(); ctx.shadowColor = 'rgba(243,220,154,.7)'; ctx.shadowBlur = 30;
    ctx.drawImage(m, 880 - 80, 210 - 80); ctx.restore();

    // palace skyline along the bottom (reuses the page's SVG art)
    if (window.Gate && Gate.skyline) {
      const defs = document.querySelector('svg defs');
      const sky = Gate.skyline().replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="400" `)
        .replace('>', '>' + (defs ? defs.outerHTML : ''));
      const img = await svgImage(sky);
      if (img) { ctx.globalAlpha = .9; ctx.drawImage(img, -60, H - 430, W + 120, 400 * (W + 120) / 1200); ctx.globalAlpha = 1; }
    }

    // gold frame: double border + Mughal arch
    ctx.strokeStyle = goldFill(ctx, 0, W); ctx.lineWidth = 3; ctx.strokeRect(34, 34, W - 68, H - 68);
    ctx.strokeStyle = 'rgba(201,162,74,.55)'; ctx.lineWidth = 1.2; ctx.strokeRect(48, 48, W - 96, H - 96);
    if (window.Gate && Gate.arch) {
      const ax = 110, ay = 250, aw = W - 220, ah = 1450;
      const p = new Path2D(Gate.arch(ax, ay, aw, ah));
      ctx.save();
      const panel = ctx.createLinearGradient(0, ay, 0, ay + ah);
      panel.addColorStop(0, 'rgba(30,8,20,.94)'); panel.addColorStop(1, 'rgba(43,9,17,.97)');
      ctx.fillStyle = panel; ctx.fill(p);
      ctx.strokeStyle = goldFill(ctx, ax, ax + aw); ctx.lineWidth = 4; ctx.stroke(p);
      const p2 = new Path2D(Gate.arch(ax + 16, ay + 26, aw - 32, ah - 26));
      ctx.setLineDash([0, 13]); ctx.lineCap = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = '#f3dc9a'; ctx.stroke(p2);
      ctx.restore();
      // finial on top of the arch
      ctx.save(); ctx.fillStyle = goldFill(ctx, CX - 14, CX + 14);
      ctx.beginPath(); ctx.moveTo(CX, ay - 8); ctx.bezierCurveTo(CX - 16, ay - 26, CX - 12, ay - 46, CX, ay - 66); ctx.bezierCurveTo(CX + 12, ay - 46, CX + 16, ay - 26, CX, ay - 8); ctx.fill();
      ctx.beginPath(); ctx.arc(CX, ay - 76, 7, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }

    // same header for every guest, so one card can be shared with everyone
    text(ctx, 'YOU ARE INVITED', 150, '500 38px "Cinzel"', 'gold', { spacing: 12, glow: 'rgba(201,162,74,.3)' });

    // content inside the arch
    text(ctx, 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ', 520, '56px "Amiri"', 'gold', { dir: 'rtl' });
    rule(ctx, 566);
    text(ctx, v.hosts.toUpperCase(), 640, '500 31px "Cinzel"', '#f6ecd6', { spacing: 4 });
    text(ctx, 'request the honour of your presence', 698, 'italic 400 40px "Cormorant Garamond"', '#d9ccb0');
    text(ctx, 'at the Barat of their beloved daughter', 746, 'italic 400 40px "Cormorant Garamond"', '#d9ccb0');
    text(ctx, v.bride.toUpperCase(), 870, '400 112px "Cinzel Decorative"', 'gold', { spacing: 6, glow: 'rgba(201,162,74,.35)' });
    text(ctx, 'with', 952, '72px "Pinyon Script"', '#f6ecd6');
    text(ctx, v.groom.toUpperCase(), 1062, '400 112px "Cinzel Decorative"', 'gold', { spacing: 6, glow: 'rgba(201,162,74,.35)' });
    if (v.groomParentLine) {
      text(ctx, v.groomRelation, 1122, '46px "Pinyon Script"', '#f6ecd6');
      text(ctx, v.groomParentLine.toUpperCase(), 1170, '500 30px "Cinzel"', '#f3dc9a', { spacing: 5 });
    }
    rule(ctx, 1210, 220);

    // date row: WEEKDAY | 01 | MONTH YEAR
    text(ctx, v.weekday.toUpperCase(), 1318, '500 34px "Cinzel"', '#f6ecd6', { spacing: 6, x: CX - 205 });
    text(ctx, v.day, 1337, '600 112px "Cinzel"', 'gold');
    const [month, year] = v.monthYear.split(' ');
    text(ctx, month.toUpperCase(), 1302, '500 34px "Cinzel"', '#f6ecd6', { spacing: 6, x: CX + 205 });
    text(ctx, year, 1346, '500 30px "Cinzel"', '#d9ccb0', { spacing: 6, x: CX + 205 });
    ctx.fillStyle = 'rgba(201,162,74,.8)';
    ctx.fillRect(CX - 92, 1240, 1.6, 116); ctx.fillRect(CX + 92, 1240, 1.6, 116);

    text(ctx, v.time.toUpperCase(), 1428, '500 38px "Cinzel"', '#f3dc9a', { spacing: 7 });
    text(ctx, v.venueName, 1502, '600 58px "Cormorant Garamond"', '#f6ecd6');
    text(ctx, v.venueCity, 1552, 'italic 400 40px "Cormorant Garamond"', '#d9ccb0');
    if (v.contacts && v.contacts.length) {
      text(ctx, v.contacts.join('  ·  '), 1602, '500 30px "Cinzel"', '#f3dc9a', { spacing: 4 });
    }
    text(ctx, 'شادی مبارک', 1674, '500 40px "Noto Nastaliq Urdu"', '#c9a24a', { dir: 'rtl' });

    return cv;
  }

  async function download(values, filename) {
    const cv = await draw(values);
    const blob = await new Promise((r) => cv.toBlob(r, 'image/jpeg', .92));
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return blob;
  }

  window.InviteCard = { draw, download };
})();
