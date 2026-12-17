const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createSiteServer } = require('./site-test-server.cjs');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { backend } = require('./stability.test.cjs');

const clone = value => JSON.parse(JSON.stringify(value));
const root = path.resolve(__dirname, '..');

function setup() {
  const c = backend();
  c.db.Work_Items.push({ Work_Item_ID: 'W1', Assigned_To_User_ID: 'U04' });
  c.auth = {
    Auth_Sessions: ['U01', 'U02', 'U04'].map(id => ({
      Session_ID: 'S_' + id, User_ID: id, Token_Hash: 'TOKEN_' + id, Expires_At_Millis: Date.now() + 60000
    })),
    Password_Reset_Tokens: [{ Reset_ID: 'RESET_1', User_ID: 'U04' }, { Reset_ID: 'RESET_2', User_ID: 'U02' }]
  };
  c.hashSessionToken_ = token => token;
  c.loadAuthSessions_ = () => clone(c.auth.Auth_Sessions);
  c.requireSessionUser_ = (state, payload, roles) => c.requireSessionContext_(state, payload, roles).user;
  c.Logger = { log() {} };
  c.SpreadsheetApp = { openById: () => ({}) };
  c.locked = false; c.commits = 0;
  c.withLock_ = fn => {
    assert.equal(c.locked, false);
    c.locked = true;
    try { return fn(); } finally { c.locked = false; }
  };
  c.loadState_ = options => {
    assert.equal(options?.fresh, true);
    assert.equal(c.locked, true);
    return clone(c.db);
  };
  c.readFreshWorkspaceTables_ = (_, names) => {
    assert.equal(c.locked, true);
    return Object.fromEntries(names.map(name => [name, clone(c.auth[name])]));
  };
  c.writeStateTables_ = (_, next, previous, additional) => {
    assert.equal(c.locked, true);
    assert.deepEqual(clone(previous), clone(c.db));
    assert.deepEqual(Object.keys(additional).sort(), ['Auth_Sessions', 'Password_Reset_Tokens']);
    c.commits++;
    c.db = clone(next);
    Object.assign(c.auth, clone(additional));
  };
  c.appendActivityLogEntries_ = entries => c.activityLogs.push(...clone(entries));
  c.jsonResponse_ = (ok, data, error) => ({ ok, data, error: error ? { message: error.message } : null });
  const send = payload => c.doPost({ postData: { contents: JSON.stringify(payload) } });
  const remove = (userId = 'U04', sessionToken = 'TOKEN_U01') => send({ action: 'removeUserAccount', userId, sessionToken });
  return { c, remove, send };
}

test('account removal atomically removes credentials, preserves project records and accepts a confirmation retry', () => {
  const { c, remove } = setup();
  const prev = clone(c.db);
  const result = remove();
  assert.equal(result.ok, true, JSON.stringify(result));
  assert.equal(result.data.removedUserId, 'U04');
  assert.equal(result.data.state.Users.some(user => user.User_ID === 'U04'), false);
  for (const name of Object.keys(prev).filter(key => !['Users', 'Meta'].includes(key))) {
    assert.deepEqual(c.db[name], prev[name], name);
  }
  assert.equal(c.db.Meta.State_Revision, prev.Meta.State_Revision + 1);
  assert.ok(c.activityLogs.some(log => log.Target_ID === 'U04'));
  assert.deepEqual(c.auth.Auth_Sessions.map(row => row.User_ID), ['U01', 'U02']);
  assert.deepEqual(c.auth.Password_Reset_Tokens.map(row => row.User_ID), ['U02']);
  assert.throws(() => c.requireSessionContext_(c.db, { sessionToken: 'TOKEN_U04' }), /AUTH_EXPIRED/);
  assert.equal(remove().ok, true);
  assert.equal(c.commits, 1);
});

test('self removal, expired credentials and non-manager accounts cannot write', () => {
  const { c, remove } = setup();
  assert.match(remove('U01').error.message, /目前登入/);
  for (const token of ['TOKEN_U02', 'TOKEN_U04']) assert.match(remove('U03', token).error.message, /FORBIDDEN/);
  assert.match(remove('U04', 'EXPIRED').error.message, /AUTH_EXPIRED/);
  assert.equal(c.commits, 0);
});

test('generic snapshot updates cannot remove or reintroduce accounts', () => {
  const { c, remove } = setup();
  const previous = clone(c.db);
  const withoutTarget = clone(previous);
  withoutTarget.Users.pop();
  assert.throws(() => c.mergeClientStateForActor_(previous, withoutTarget, previous.Users[0]), /ACCOUNT_ROSTER_CHANGED/);
  assert.equal(remove().ok, true);
  assert.throws(() => c.mergeClientStateForActor_(c.db, previous, c.db.Users[0]), /ACCOUNT_ROSTER_CHANGED/);
  const roleEdit = clone(c.db);
  roleEdit.Users[1].Role = 'Admin';
  assert.equal(c.mergeClientStateForActor_(c.db, roleEdit, c.db.Users[0]).Users[1].Role, 'Admin');
});

test('failed writes and failed read-backs do not report success; audit failure does not undo a confirmed removal', () => {
  const failedWrite = setup();
  failedWrite.c.writeStateTables_ = () => { throw new Error('Unable to write'); };
  assert.equal(failedWrite.remove().ok, false);
  assert.equal(failedWrite.c.db.Users.some(user => user.User_ID === 'U04'), true);
  const failedRead = setup();
  const load = failedRead.c.loadState_;
  let dropReadback = true;
  failedRead.c.loadState_ = options => {
    if (failedRead.c.commits && dropReadback) {
      dropReadback = false;
      throw new Error('Unable to confirm');
    }
    return load(options);
  };
  assert.equal(failedRead.remove().ok, false);
  assert.equal(failedRead.remove().ok, true);
  assert.equal(failedRead.c.commits, 1);
  const failedLog = setup();
  failedLog.c.appendActivityLogEntries_ = () => { throw new Error('Unable to log'); };
  assert.equal(failedLog.remove().ok, true);
});

test('roster prompts before removal and keeps the account visible until cloud confirmation', async () => {
  const { c, send } = setup();
  const html = fs.readFileSync(path.join(root, 'index.html'));
  const server = createSiteServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
    const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    let removeCalls = 0;
    await page.route(/https:\/\/script\.(google|googleusercontent)\.com\//, async route => {
      const payload = route.request().postDataJSON();
      if (payload?.action === 'removeUserAccount') {
        removeCalls++;
        const result = send(payload);
        await new Promise(resolve => setTimeout(resolve, 300));
        if (removeCalls === 1) return route.abort();
        return route.fulfill({ json: result });
      }
      return route.fulfill({ json: { ok: true, data: { invites: [], entries: [] } } });
    });
    await page.goto('http://127.0.0.1:' + server.address().port, { waitUntil: 'load' });
    await page.evaluate(seed => {
      authEpoch++;
      state = seed;
      normalizeStateSchema();
      currentUser = state.Users[0]; authSessionToken = 'TOKEN_U01';
      activeWorkspace = 'admin'; activeTab = 'teams';
      workspaceHydrationInFlight = false; gasConnectionStatus = 'connecting';
      remoteStateRevision = 1; setSaveFeedback('idle', '');
      renderAll();
    }, c.db);

    const manager = page.getByRole('row').filter({ hasText: 'Audit manager' });
    assert.equal(await manager.getByText('目前登入').count(), 1);
    assert.equal(await manager.getByRole('button', { name: '移除帳號' }).count(), 0);
    const row = page.getByRole('row').filter({ hasText: 'Audit dual role' });
    const open = row.getByRole('button', { name: '移除帳號' });
    const dialog = page.getByRole('alertdialog', { name: '移除帳號？' });
    await open.click();
    await dialog.getByText('Audit dual role · dual@example.invalid').waitFor();
    await dialog.getByRole('button', { name: '取消' }).click();
    assert.equal(removeCalls, 0);

    await open.click();
    await page.evaluate(() => { pendingRemoteSave = true; });
    await dialog.getByRole('button', { name: '確認移除' }).click();
    await dialog.getByRole('status').filter({ hasText: '其他修改尚未儲存' }).waitFor();
    assert.equal(removeCalls, 0);
    await page.evaluate(() => { pendingRemoteSave = false; });

    await dialog.getByRole('button', { name: '確認移除' }).click();
    const busy = dialog.getByRole('button', { name: '移除中…' });
    await busy.waitFor();
    assert.equal(await busy.isDisabled(), true);
    await dialog.getByRole('status').filter({ hasText: '尚未能確認雲端移除結果' }).waitFor();
    assert.equal(await row.count(), 1);
    assert.equal(c.commits, 1);
    await dialog.getByRole('button', { name: '重試確認' }).click();
    await dialog.waitFor({ state: 'hidden' });
    await row.waitFor({ state: 'detached' });
    assert.equal(removeCalls, 2);
    assert.equal(c.commits, 1);
    assert.deepEqual(errors, []);
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});
