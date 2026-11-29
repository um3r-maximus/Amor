// Regenerates assets/img/barat-preview.jpg (the WhatsApp/social share preview).
// Usage: python3 -m http.server 8765 (from the repo root), then: node tools/make-og.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto('http://localhost:8765/tools/og.html');
  await p.waitForSelector('body[data-ready="1"]');
  await p.waitForTimeout(500);
  await p.screenshot({ path: 'assets/img/barat-preview.jpg', type: 'jpeg', quality: 86 });
  await b.close();
})();
