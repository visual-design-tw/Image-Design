const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { createSiteServer } = require('./site-test-server.cjs');
const { fixture } = require('./stability.test.cjs');

function studioFixture() {
  const seed = fixture();
  seed.Users[0].Name = '測試組長';
  seed.Users[1].Name = '測試同學';
  seed.Users[3].Name = '測試組員';
  seed.Teams.forEach((team, index) => { team.Team_Name = ['形印籌備組', '設計一組', '設計二組'][index]; });
  seed.Config_Stages[0].Budget_Allocated = 60000;
  seed.Config_Stages[0].Stage_Name = '116級 畢業製作';
  Object.assign(seed.Assignments[0], { Title: '畢業製作海報繳交', Due_At: '2030-05-08 18:00' });
  seed.Work_Items = ['進行中', '已完成'].map((Status, i) => ({
    Work_Item_ID: 'W' + i, Title: i ? '已完成封面' : '專刊內頁校稿', Status,
    Stage_ID: 'S01', Assigned_To_User_ID: 'U01', Assigned_To_Name: '測試組長', Due_At: '2030-05-02 16:00'
  }));
  seed.Calendar_Events = ['排版會議', '印刷打樣', '展場勘查'].map((Title, i) => ({
    Event_ID: 'CE' + i, Title, Stage_ID: 'S01', Event_Type: 'meeting',
    Starts_At: '2030-05-03 1' + i + ':00', Ends_At: '2030-05-03 1' + i + ':30'
  }));
  seed.Notifications = [{ Notification_ID: 'demo', User_ID: 'U01', Title: '測試通知', Read: false }];
  return seed;
}

async function snapshot(page, name) {
  const dir = process.env.WORKSPACE_ARTIFACT_DIR;
  if (!dir) return;
  fs.mkdirSync(dir, { recursive: true });
  await page.screenshot({
    path: path.join(dir, name + '.png'), animations: 'disabled',
    style: '#toast-notif[data-type="connection"] { display: none; }'
  });
}

test('工作台 2.0：跨頁操作、讀取範圍與自適應版面', async t => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'));
  const server = createSiteServer((req, res) => res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  });
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 1440, height: 960 }, reducedMotion: 'reduce', timezoneId: 'Asia/Taipei'
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const origin = 'http://127.0.0.1:' + server.address().port;
  await page.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
  await page.clock.setFixedTime(new Date('2030-05-01T02:00:00Z'));
  await page.goto(origin);
  await page.locator('#login-email').waitFor();
  await page.locator('#boot-loader').waitFor({ state: 'hidden' });
  await page.evaluate(seed => {
    authEpoch++;
    authSessionToken = 'demo';
    state = seed;
    normalizeStateSchema();
    workspaceHydrationInFlight = false;
    remoteStateRevision = 1;
    gasConnectionStatus = 'remote';
    currentUser = state.Users[0];
    activeWorkspace = 'admin';
    activeTab = 'overview';
    calendarViewCursor = new Date(2030, 4, 1);
    const item = { id: 'i', title: '專刊作品圖文', dueAt: '2030-05-30T16:00:00Z' };
    const rows = ['approved', 'approved', 'approved', 'returned', 'pending', 'waiting', 'waiting', 'waiting'].map((status, i) => ({
      id: 'r' + i, item, status, versions: [], canShare: true, canReview: status === 'pending',
      reviewerAvailable: true, reviewerName: '測試組長', linkStatus: i === 5 ? 'none' : 'active',
      group: { id: 'g' + i, number: '0' + (i + 1), leaderName: '測試同學', advisor: '測試老師' }
    }));
    const boards = {
      catalogBoard: { manager: true, rows, groups: rows.map(row => row.group), items: [item] },
      competitionFundBoard: {
        canConfigure: true, canConfirm: true, candidates: [], rows: [], periods: [],
        plan: { goal: 20000, collected: 8000, amount: 1000 }
      }
    };
    window.boardReads = [];
    requestGas = async action => {
      window.boardReads.push(action);
      if (!boards[action]) throw new Error('Unexpected request ' + action);
      return { ok: true, data: boards[action] };
    };
    renderAll();
  }, studioFixture());

  const side = label => page.locator('#navigation-list').getByRole('button', { name: label, exact: true });
  const dock = label => page.locator('#workspace-dock').getByRole('button', { name: label, exact: true });
  const noOverflow = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.locator('[data-studio-finance]').getByText(/8,000/).waitFor();
  assert.equal(await page.locator('[data-studio-finance] .studio-dial').last().textContent(), '40%');
  assert.equal(await page.locator('[data-studio-inbox] .studio-dial').textContent(), '38%');
  await noOverflow();
  assert.equal(await page.locator('#workspace-dock').isVisible(), false);
  assert.equal(await page.locator('#studio-panels').getByText(/已完成封面/).count(), 0);
  assert.equal(await side('通知中心').locator('b').textContent(), '1');
  await snapshot(page, 'desktop');
  await page.locator('[data-studio-actions]').getByText('建立上傳連結').click();
  assert.deepEqual(await page.locator('[data-catalog-case]').evaluateAll(nodes => nodes.map(n => n.dataset.catalogCase)), ['r5']);
  const progress = page.getByRole('progressbar', { name: '收件通過率' });
  assert.equal(await progress.getAttribute('aria-valuenow'), '38');
  await page.locator('[data-catalog-filter="all"]').click();
  await snapshot(page, 'catalog');
  await page.locator('#catalog-search').fill('第 01 組');
  assert.equal(await progress.getAttribute('aria-valuenow'), '100');
  await page.locator('#catalog-search').fill('沒有符合的小組');
  assert.equal(await progress.count(), 0);
  await page.locator('#catalog-search').fill('');
  await side('專案總覽').click();
  await page.locator('[data-step="pending"]').click();
  assert.equal(await page.locator('[data-catalog-case]').getAttribute('data-catalog-case'), 'r4');
  await side('專案總覽').click();
  await page.locator('[data-studio-actions]').getByText('我的工作').click();
  assert.equal(await page.locator('[data-work-filter="mine"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('[data-work-item-card-id]').count(), 1);
  await page.locator('[data-work-filter="all"]').click();
  assert.equal(await page.locator('[data-work-item-card-id]').count(), 2);

  await side('繳交專區').click();
  await page.locator('#studio-comparison summary').click();
  const search = page.locator('#studio-file-search');
  await search.focus();
  for (const char of '製作海報') await page.keyboard.insertText(char);
  assert.equal(await search.inputValue(), '製作海報');
  assert.equal(await page.locator('#studio-comparison[open]').count(), 1);
  await side('發包管理').click();
  await page.locator('#purchase-form-price').fill('150');
  await page.locator('#purchase-form-qty').fill('20');
  assert.match(await page.locator('#studio-subtotal').textContent(), /3,000/);
  await side('工作行事曆').click();
  await page.locator('.studio-day-cell').getByText('+ 1 項', { exact: true }).click();
  assert.match(await page.locator('#studio-day').textContent(), /展場勘查/);
  assert.equal(await page.locator('#calendar-event-modal').isVisible(), false);
  await side('專案總覽').click();
  await page.setViewportSize({ width: 390, height: 844 });
  await dock('首頁').waitFor();
  await noOverflow();
  assert.equal(await page.locator('#navigation-list').isVisible(), false);
  await snapshot(page, 'mobile');
  await dock('更多').click();
  assert.equal(await page.locator('#studio-menu button:focus').count(), 1);
  await page.keyboard.press('Escape');
  assert.equal(await dock('更多').getAttribute('aria-expanded'), 'false');
  await dock('更多').click();
  await page.locator('#studio-menu').getByText('工作行事曆', { exact: true }).click();
  await page.locator('[aria-label^="2030-05-03"]').click();
  assert.match(await page.locator('#studio-day h3').textContent(), /3 項/);
  await noOverflow();
  await dock('首頁').click();
  await page.setViewportSize({ width: 320, height: 700 });
  await noOverflow();
  await page.evaluate(() => {
    currentUser = state.Users[3];
    authEpoch++;
    renderAll();
  });
  await dock('更多').click();
  await page.locator('#topbar-mobile-workspace').getByRole('button', { name: '我的小組' }).click();
  assert.equal(await page.locator('#studio-panels').count(), 0);
  assert.equal(await dock('收件').count(), 0);
  await page.evaluate(() => {
    currentUser = state.Users[1];
    authEpoch++;
    state.Assignment_Submissions.push({
      Assignment_ID: 'A01', Submission_ID: 'sub1', Team_ID: 'T01', Submitted_At: '2030-05-01 09:00', Status: '已繳交'
    });
    renderAll();
    scheduleStudioBoards(true);
  });
  assert.equal(await page.locator('#studio-panels, #navigation-list [aria-label="發包管理"]').count(), 0);
  assert.equal(await page.locator('.studio-deadlines .studio-row').count(), 0);
  await page.evaluate(() => {
    state.Assignment_Submissions[0].Status = '退回修正';
    renderAll();
  });
  assert.equal(await page.locator('.studio-deadlines .studio-row').count(), 1);
  await dock('繳交').click();
  await noOverflow();
  assert.equal(await page.locator('#main-view-container').getAttribute('data-view'), 'files');
  assert.deepEqual(await page.evaluate(() => window.boardReads), ['catalogBoard', 'competitionFundBoard']);
  assert.deepEqual(errors, []);
});
