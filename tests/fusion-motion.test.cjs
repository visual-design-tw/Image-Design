const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { fixture } = require('./stability.test.cjs');
const { createSiteServer } = require('./site-test-server.cjs');

test('FUSION uses the original parts and only transfers artwork after authentication', async t => {
  const html = fs.readFileSync(path.resolve(__dirname, '../index.html'));
  const server = createSiteServer((req, res) => res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  t.after(() => browser.close());
  const errors = [];
  const url = 'http://127.0.0.1:' + server.address().port + '/Image-Design/';
  async function open(options) {
    const page = await browser.newPage(options);
    page.setDefaultTimeout(7000);
    page.on('pageerror', error => errors.push(error.message));
    await page.route('https://**/*', route => route.abort());
    await page.goto(url);
    await page.locator('#boot-loader').waitFor({ state: 'hidden' });
    await page.evaluate(seed => {
      window.actions = [];
      requestGas = async action => {
        window.actions.push(action);
        if (action === 'login') {
          if (window.failLogin) throw new Error('Rejected by test');
          return { ok: true, data: { currentUser: seed.Users[0], sessionToken: 'test-only' } };
        }
        if (action === 'bootstrap') await new Promise(resolve => { window.finishSync = resolve; });
        return { ok: true, data: { state: seed, currentUser: seed.Users[0], stateRevision: 1, entries: [] } };
      };
      // Hold the transition for assertions even on a slow test host.
      new MutationObserver(() => {
        const flight = document.querySelector('.fusion-flight');
        if (flight && !window.landing) {
          window.landing = flight.getAnimations().find(a => a.effect.target === flight);
          window.landing.pause();
        }
      }).observe(document.body, { childList: true });
    }, fixture());
    await page.fill('#login-email', 'manager@example.invalid');
    await page.fill('#login-password', 'test-only');
    return page;
  }

  const page = await open({ viewport: { width: 1440, height: 900 } });
  const parts = await page.evaluate(() => {
    window.art = document.querySelector('.fusion-machine');
    const layers = ['[data-part="gear"] > g', '[data-part="spring"] > g', '.sliding-jaw', '.screw-head'];
    return layers.map(selector => {
      const node = window.art.querySelector(selector);
      return node.getAnimations()[0]?.effect.getKeyframes()[0].transform;
    });
  });
  assert.match(parts[0], /rotate\(-54deg\)/);
  assert.match(parts[1], /scaleX/);
  assert.match(parts[2], /translate/);
  assert.match(parts[3], /rotate\(-450deg\)/);
  await page.waitForSelector('.fusion-machine:not(.is-measuring)');
  await page.mouse.move(45, 185);
  await page.waitForFunction(() => {
    const matrix = name => new DOMMatrix(getComputedStyle(document.querySelector('[data-part="' + name + '"]')).transform);
    return matrix('spring').e > matrix('gear').e && matrix('gear').e > 0 && matrix('plinth').e < 0 && matrix('gear').b !== 0;
  });
  await page.mouse.move(1180, 250);
  await page.waitForFunction(() => !document.querySelector('.fusion-poster').style.getPropertyValue('--drift-x'));
  await page.evaluate(() => { window.failLogin = true; });
  await page.click('#btn-login-submit');
  await page.waitForFunction(() => document.querySelector('#login-feedback').textContent.includes('Rejected'));
  assert.equal(await page.evaluate(() => window.art.parentElement.matches('#auth-section .fusion-poster') && !window.landing), true);
  await page.evaluate(() => { window.failLogin = false; });
  await page.click('#btn-login-submit');
  await page.waitForFunction(() => window.landing && window.finishSync);
  assert.equal(await page.evaluate(() => window.art.parentElement.matches('.fusion-flight') &&
    getComputedStyle(window.art.parentElement).pointerEvents === 'none'), true);
  assert.equal(await page.locator('.studio-sync .boot-loader__symbol path').evaluateAll(nodes =>
    new Set(nodes.map(node => getComputedStyle(node).animationName)).size), 2);
  assert.equal(await page.locator('.studio-welcome button').count(), 0);
  const target = await page.locator('.studio-welcome').boundingBox();
  await page.evaluate(() => window.landing.finish());
  await page.waitForSelector('.fusion-flight', { state: 'detached' });
  await page.evaluate(() => window.finishSync());
  await page.waitForSelector('.studio-welcome button');
  assert.deepEqual(await page.locator('.studio-welcome').boundingBox(), target);
  assert.deepEqual(await page.evaluate(() => window.actions.filter(a => ['login', 'bootstrap'].includes(a))), ['login', 'login', 'bootstrap']);
  await page.close();

  for (const reducedMotion of ['no-preference', 'reduce']) {
    const mobile = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion });
    assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    assert.equal(await mobile.locator('.fusion-machine').count(), reducedMotion === 'reduce' ? 0 : 1);
    await mobile.click('#btn-login-submit');
    await mobile.waitForFunction(() => !!window.finishSync);
    if (reducedMotion === 'no-preference') {
      await mobile.waitForFunction(() => !!window.landing);
      await mobile.emulateMedia({ reducedMotion: 'reduce' });
    } else {
      assert.equal(await mobile.evaluate(() => Boolean(window.landing)), false);
    }
    await mobile.locator('.fusion-flight').waitFor({ state: 'detached' });
    assert.equal(await mobile.locator('.studio-sync svg').evaluate(node => node.getAnimations({ subtree: true }).length), 0);
    await mobile.evaluate(() => window.finishSync());
    await mobile.waitForSelector('.studio-welcome button');
    assert.equal(await mobile.locator('.studio-welcome img').evaluate(img => getComputedStyle(img).opacity), '1');
    await mobile.close();
  }
  assert.deepEqual(errors, []);
});
