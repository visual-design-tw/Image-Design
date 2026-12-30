const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { fixture } = require('./stability.test.cjs');
const { createSiteServer } = require('./site-test-server.cjs');

async function open(t) {
  const html = fs.readFileSync(path.resolve(__dirname, '../index.html'));
  const server = createSiteServer((req, res) => res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  t.after(async () => {
    await browser.close();
    assert.deepEqual(errors, []);
  });
  page.setDefaultTimeout(6500);
  const origin = 'http://127.0.0.1:' + server.address().port;
  await page.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
  await page.goto(origin);
  await page.locator('#boot-loader').waitFor({ state: 'hidden' });
  return page;
}

test('FUSION exhibit preserves the login draft, keyboard focus and reduced-motion controls', async t => {
  const page = await open(t);
  assert.equal(await page.locator('#auth-title > span').count(), 5);
  const gear = page.locator('.fusion-machine [data-part=gear]');
  await gear.evaluate(node => Promise.all(node.firstElementChild.getAnimations().map(a => a.finished)));
  const box = await gear.boundingBox();
  await page.mouse.move(box.x + box.width / 2 + 20, box.y + box.height / 2);
  await page.waitForSelector('.fusion-poster.gear-engaged');
  assert.notEqual(await gear.evaluate(node => node.style.getPropertyValue('--pull-x')), '');
  await page.fill('#login-email', 'draft@example.invalid');
  await page.click('#fusion-launch');
  const exhibit = page.locator('#fusion-exhibit');
  assert.equal(await exhibit.locator('[data-part]').count(), 22);
  assert.equal(await exhibit.locator('svg [id]').count(), 0);
  await page.locator('#exhibit-amount').press('End');
  assert.equal(await exhibit.locator('output').textContent(), '100%');
  await page.mouse.wheel(0, -80);
  await page.waitForFunction(() => document.getElementById('exhibit-amount').valueAsNumber < 100);
  await exhibit.locator('.exhibit-stage').click();
  assert.equal(await exhibit.locator('output').textContent(), '0%');
  await page.keyboard.press('Escape');
  await exhibit.locator('.exhibit-print svg').waitFor({ state: 'detached' });
  await page.waitForFunction(() => document.activeElement.id === 'fusion-launch');
  assert.equal(await exhibit.locator('[data-part]').count(), 0);
  assert.equal(await page.inputValue('#login-email'), 'draft@example.invalid');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 375, height: 667 });
  await page.click('#fusion-launch');
  assert.equal(await exhibit.locator('output').textContent(), '0%');
  await exhibit.locator('[data-amount="100"]').click();
  assert.equal(await exhibit.locator('output').textContent(), '100%');
  assert.equal(await exhibit.evaluate(node => node.getAnimations({ subtree: true }).length), 0);
  assert.ok(await exhibit.evaluate(node => node.scrollWidth <= node.clientWidth && node.scrollHeight <= node.clientHeight));
  await exhibit.locator('[data-exit]').click();
  assert.equal(await page.inputValue('#login-email'), 'draft@example.invalid');
});

test('FUSION counts confirmed changes only and keeps the other panels intact', async t => {
  const page = await open(t);
  await page.evaluate(seed => {
    state = seed;
    normalizeStateSchema();
    currentUser = state.Users[0];
    activeWorkspace = 'admin';
    activeTab = 'overview';
    const item = { id: 'i', title: '測試', dueAt: '2040-04-01T12:00:00Z' };
    window.mockBoard = statuses => {
      const rows = statuses.map((status, i) => ({
        id: 'r' + i, status, item, versions: [], linkStatus: 'active', reviewerAvailable: true,
        reviewerName: '測試', group: { id: 'g' + i, number: '0' + i, leaderName: '同學', advisor: '老師' }
      }));
      return { manager: true, rows, groups: rows.map(row => row.group), items: [item] };
    };
    window.reads = [];
    requestGas = async action => {
      window.reads.push(action);
      return { data: window.mockBoard(window.statuses) };
    };
    const inbox = catalogWorkspaceForUser();
    inbox.board = window.mockBoard(['approved', 'waiting']);
    competitionFundForUser().board = { plan: { goal: 10000, collected: 2500 } };
    renderAll();
    window.original = document.querySelector('[data-studio-finance] .studio-dial');
  }, fixture());
  await page.waitForFunction(() => document.querySelector('[data-studio-inbox] .studio-dial').textContent === '50%' &&
    document.querySelector('[data-count-up-key=studio-competition-fund-pct]')?.textContent === '25%');
  const update = statuses => page.evaluate(async next => {
    window.statuses = next;
    await refreshCatalogWorkspace();
  }, statuses);
  await update(['approved', 'pending']);
  assert.equal(await page.locator('.fusion-receipt .sr-only').textContent(), '全部收件已收齊');
  assert.ok(await page.evaluate(() => window.original.isConnected));
  await page.locator('#navigation-list [aria-label="專刊收件"]').click();
  assert.equal(await page.locator('#navigation-list .sliding-selection').count(), 1);
  await update(['approved', 'approved']);
  assert.equal(await page.locator('[data-catalog-case="r1"] .fusion-check').count(), 1);
  assert.equal(await page.locator('.fusion-receipt .sr-only').textContent(), '全部收件已通過審核');
  await update(['approved', 'approved']);
  assert.equal(await page.locator('.fusion-receipt').count(), 0);
  await update(['approved', 'returned']);
  await update(['approved']);
  assert.equal(await page.locator('.fusion-receipt').count(), 0);
  assert.deepEqual(await page.evaluate(() => window.reads), Array(5).fill('catalogBoard'));
});
