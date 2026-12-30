const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { fixture } = require('./stability.test.cjs');
const { createSiteServer } = require('./site-test-server.cjs');

test('workspace layout loads from static CSS under the Pages subdirectory without third-party network access', async () => {
  const base = '/Image-Design/';
  const html = fs.readFileSync(path.join(__dirname, '../index.html'));
  const server = createSiteServer((req, res) => {
    if (req.url !== base) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const errors = [], tailwindRequests = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('https://**/*', route => {
      if (new URL(route.request().url()).hostname === 'cdn.tailwindcss.com') tailwindRequests.push(route.request().url());
      return route.abort();
    });
    const url = 'http://127.0.0.1:' + server.address().port + base;
    const [style] = await Promise.all([
      page.waitForResponse(response => new URL(response.url()).pathname === base + 'workspace.css'),
      page.goto(url, { waitUntil: 'load' })
    ]);
    assert.equal(style.status(), 200);
    assert.match(style.headers()['content-type'], /^text\/css/);
    await page.locator('#login-email').waitFor();
    await page.locator('#boot-loader').waitFor({ state: 'hidden' });
    assert.equal(await page.locator('#dashboard-section').isVisible(), false);
    assert.equal(await page.locator('#login-email').evaluate(input => getComputedStyle(input).paddingLeft), '16px');
    await page.locator('#login-email').focus();
    const fusion = 'rgb(29, 29, 31)';
    assert.equal(await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(245, 245, 247)');
    for (const selector of ['.topbar-status .fusion-lockup', '.fusion-poster .fusion-art']) {
      assert.ok(await page.locator(selector).evaluate(img => img.complete && img.naturalWidth > 0), selector);
    }
    const poster = page.locator('.fusion-poster .fusion-art');
    assert.equal(await poster.getAttribute('src'), './assets/fusion/FUSION_KeyVisual.svg');
    assert.equal(await poster.evaluate(img => getComputedStyle(img).filter), 'grayscale(1)');
    assert.equal(await poster.evaluate(img => getComputedStyle(img).objectFit), 'cover');
    await page.waitForFunction(color => getComputedStyle(document.getElementById('login-email')).borderColor === color, fusion);
    assert.equal(await page.locator('#btn-login-submit').evaluate(el => getComputedStyle(el).backgroundColor), fusion);
    const frame = page.locator('.fusion-poster');
    assert.equal(await frame.locator(':scope > *').count(), 1);
    assert.equal((await frame.textContent()).trim(), '');
    assert.equal(await frame.evaluate(el => getComputedStyle(el).overflow), 'hidden');
    for (const width of [1440, 876, 875, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await frame.evaluate(el => Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished)));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      // Measure in the same frame: resizing around the breakpoint can scroll the focused field.
      const [panel, art, content, footer] = await page.evaluate(() =>
        ['.fusion-poster', '.fusion-poster .fusion-art', '#auth-section > div', '#auth-section > footer']
          .map(selector => document.querySelector(selector).getBoundingClientRect().toJSON()));
      assert.ok(art.y < panel.y && art.y + art.height > panel.y + panel.height);
      assert.ok(art.x < panel.x && art.x + art.width > panel.x + panel.width);
      assert.equal(panel.x, 0);
      assert.ok(footer.y >= content.y + content.height);
      if (width > 875) {
        assert.ok(panel.width > width / 2 && panel.width <= content.x);
        assert.ok(panel.y + panel.height >= footer.y + footer.height - 1);
      } else {
        assert.equal(panel.width, width);
        assert.ok(panel.height >= 112 && content.y >= panel.y + panel.height);
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.mouse.move(180, 250);
    assert.equal(await frame.evaluate(el => el.getAnimations({ subtree: true }).length), 0);
    assert.equal(await poster.evaluate(img => getComputedStyle(img).translate), 'none');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.waitForFunction(() => matchMedia('(prefers-reduced-motion: no-preference)').matches);
    await page.mouse.move(230, 260);
    await page.waitForFunction(() => !!document.querySelector('.fusion-poster').style.getPropertyValue('--drift-x'), null, { timeout: 2000 });
    await page.mouse.move(1100, 260);
    await frame.evaluate(el => Promise.allSettled(el.getAnimations({ subtree: true }).map(a => a.finished)));
    assert.equal(await poster.evaluate(img => getComputedStyle(img).clipPath), 'none');
    assert.equal(await frame.evaluate(el => getComputedStyle(el, '::after').content), 'none');
    assert.equal(await frame.locator('[data-part]').count(), 22);
    await page.emulateMedia({ reducedMotion: 'reduce' });

    await page.evaluate(seed => {
      authEpoch++;
      state = seed;
      normalizeStateSchema();
      currentUser = state.Users[0];
      activeWorkspace = 'admin';
      activeTab = 'design-service';
      gasConnectionStatus = 'remote';
      renderAll();
    }, fixture());
    const settings = page.getByRole('button', { name: '接案設定' });
    await settings.waitFor();
    assert.equal(await page.locator('#auth-section').isVisible(), false);
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await settings.click();
      const dialog = page.locator('#design-service-settings-modal');
      const save = dialog.getByRole('button', { name: '儲存設定' });
      assert.equal(await save.evaluate(button => getComputedStyle(button).backgroundColor), fusion);
      assert.equal(await dialog.evaluate(el => getComputedStyle(el).backdropFilter), 'blur(4px)');
      const bounds = await dialog.locator(':scope > div').boundingBox();
      assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width);
      await dialog.getByRole('button', { name: '取消' }).click();
    }
    assert.deepEqual(tailwindRequests, []);
    assert.deepEqual(errors, []);
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});
