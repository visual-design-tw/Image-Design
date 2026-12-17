const { test } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const zlib = require('node:zlib');
const { fixture } = require('./stability.test.cjs');

const candidate = path.join(__dirname, '../gas/Code.gs');
const clone = value => JSON.parse(JSON.stringify(value));
const token = 'isolated-session';
const digest = text => crypto.createHash('sha256').update(text).digest('base64url') + '=';
const bytes = value => Buffer.byteLength(JSON.stringify(value));

// Exercise the real GAS table, authentication and cache code, not stubbed loadState_.
function workbook(source = candidate) {
  const stats = { ranges: [], batches: [], properties: 0, writes: [] };
  const props = { SPREADSHEET_ID: 'local', DRIVE_ROOT_FOLDER_ID: 'local-folder' };
  const cache = new Map();
  const blob = data => ({ getBytes: () => Buffer.from(data), getDataAsString: () => Buffer.from(data).toString() });
  const c = vm.createContext({
    Logger: { log() {} },
    Utilities: {
      getUuid: crypto.randomUUID, newBlob: blob,
      gzip: b => blob(zlib.gzipSync(b.getBytes())), ungzip: b => blob(zlib.gunzipSync(b.getBytes())),
      base64Encode: b => Buffer.from(b).toString('base64'), base64Decode: b => Buffer.from(b, 'base64'),
      base64EncodeWebSafe: b => Buffer.from(b).toString('base64').replaceAll('+', '-').replaceAll('/', '_'),
      DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
      computeDigest: (algorithm, text) => crypto.createHash(algorithm).update(text).digest(),
      formatDate: (d, zone, pattern) => ({ yyyy: '2026', M: '12', Z: '+0800' })[pattern] || '2026-12-18 09:00'
    },
    PropertiesService: { getScriptProperties: () => ({
      getProperties() { stats.properties++; return { ...props }; },
      getProperty(key) { stats.properties++; return props[key] || null; }
    }) },
    CacheService: { getScriptCache: () => ({
      get: key => cache.get(key), put: (key, text) => cache.set(key, text), remove: key => cache.delete(key)
    }) },
    ScriptApp: { getOAuthToken: () => 'isolated' },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) }
  });
  vm.runInContext(fs.readFileSync(source, 'utf8'), c);
  const seed = fixture();
  seed.Users[0].Password = 'not-for-cache';
  seed.Auth_Sessions = [{ User_ID: 'U01', Session_ID: 'test', Token_Hash: digest(token), Expires_At_Millis: Date.now() + 60000 }];
  seed.Meta = Object.entries(seed.Meta).map(([Key, Value]) => ({ Key, Value }));
  const names = Object.keys(c.TABLE_SCHEMAS);
  const rows = {};
  function set(name, records) {
    const { headers, types } = c.TABLE_SCHEMAS[name];
    rows[name] = [clone(headers), ...records.map(record =>
      Array.from(headers, h => c.serializeValue_(record[h], types[h] || 'string')))];
  }
  names.forEach(name => set(name, seed[name] || []));
  const sheet = {
    getId: () => props.SPREADSHEET_ID,
    getSheetByName: name => rows[name] && ({
      getSheetId: () => names.indexOf(name), getLastRow: () => rows[name].length,
      getLastColumn: () => rows[name][0].length, getMaxRows: () => 10000, getMaxColumns: () => 100,
      getRange: (r, col, height, width) => ({ getValues() {
        stats.ranges.push(name);
        return Array.from({ length: height }, (_, i) => Array.from({ length: width }, (_, j) =>
          rows[name][r - 1 + i]?.[col - 1 + j] ?? ''));
      } })
    })
  };
  c.SpreadsheetApp = { openById: () => sheet, flush() {} };
  c.UrlFetchApp = { fetch(url, options) {
    if (url.includes('/values:batchGet?')) {
      const requested = new URL(url).searchParams.getAll('ranges').map(range => range.split("'")[1]);
      stats.batches.push(requested);
      const valueRanges = requested.map(name => ({ values: rows[name] }));
      if (stats.partial) valueRanges.pop();
      return { getResponseCode: () => stats.status || 200, getContentText: () => JSON.stringify({ valueRanges }) };
    }
    assert.ok(url.endsWith(':batchUpdate'));
    const requests = JSON.parse(options.payload).requests;
    stats.writes.push(requests);
    if (!stats.failWrite) for (const { updateCells: update } of requests) {
      const { startRowIndex, endRowIndex, sheetId } = update.range;
      const table = rows[names[sheetId]];
      for (let i = startRowIndex; i < endRowIndex; i++) {
        table[i] = (update.rows[i - startRowIndex]?.values || []).map(cell => Object.values(cell.userEnteredValue || {})[0] ?? '');
      }
      while (table.at(-1).every(value => value === '')) table.pop();
    }
    return { getResponseCode: () => stats.failWrite ? 503 : 200, getContentText: () => '{}' };
  } };
  function open(options = {}) {
    c.executionConfig_ = null;
    return c.handleBootstrap_({ sessionToken: token, includeHeatmap: false, ...options });
  }
  return { c, cache, sheet, stats, open, rows, seed, set };
}

function measure(source) {
  const { c, stats, open, sheet, set } = workbook(source);
  const first = open();
  const result = { rangeReads: stats.ranges.length, batches: stats.batches.length, propertyReads: stats.properties };
  const next = open({ knownUserId: 'U01', knownRevision: first.stateRevision, knownDigest: digest(JSON.stringify(first.state)) });
  const logs = Array.from({ length: 1000 }, (_, i) => ({ Log_ID: 'row-' + i, Summary: 'entry' }));
  set('Activity_Logs', logs);
  logs[550].Summary = 'edited';
  c.commitTablesAtomically_(sheet, { Activity_Logs: logs });
  return { ...result, repeatBytes: bytes(next), changedRows: stats.writes[0][0].updateCells.rows.length };
}

test('cold bootstrap, repeat payload and one edit in 1000 records', () => {
  const result = measure(candidate);
  console.log('candidate', JSON.stringify(result));
  assert.equal(result.rangeReads, 0);
  assert.equal(result.batches, 1);
  assert.equal(result.changedRows, 1);
  assert.equal(result.propertyReads, 2);
  if (process.env.GAS_BASELINE) {
    const baseline = measure(process.env.GAS_BASELINE);
    console.log('baseline', JSON.stringify(baseline));
    assert.ok(result.repeatBytes < baseline.repeatBytes);
    assert.ok(result.changedRows < baseline.changedRows);
    assert.ok(result.rangeReads + result.batches < baseline.rangeReads + baseline.batches);
  }
});

test('warm reads authenticate from current tables, never cache credentials or trust a version alone', () => {
  const { c, cache, open, stats, seed, set } = workbook();
  const first = open();
  assert.equal(stats.batches[0].length, 17);
  assert.equal(first.state.Users[0].Password, '');
  assert.ok(!first.state.Auth_Sessions);
  const cached = cache.get(c.getStateCacheKey_());
  assert.doesNotMatch(cached, /not-for-cache|Auth_Sessions|"Users"|"Meta"/);
  const known = { knownUserId: 'U01', knownRevision: 1, knownDigest: digest(JSON.stringify(first.state)) };
  const match = open(known);
  assert.deepEqual(stats.batches[1], ['Users', 'Meta', 'Auth_Sessions']);
  assert.equal(match.unchangedDigest, known.knownDigest);
  assert.ok(!match.state);
  assert.ok(open({ ...known, knownUserId: 'U04' }).state);
  assert.ok(open({ ...known, fresh: true }).state);
  assert.equal(stats.batches.at(-1).length, 17);
  seed.Users[0].Role = 'Member';
  set('Users', seed.Users);
  assert.equal(open(known).state.Users.length, 1);
  seed.Users[0].Status = 'Pending';
  set('Users', seed.Users);
  assert.throws(() => open(known), /AUTH_EXPIRED/);
  seed.Users[0].Status = 'Active';
  set('Users', seed.Users);
  set('Auth_Sessions', []);
  assert.throws(() => open(known), /AUTH_EXPIRED/);
});

test('manual sync replaces cached data even after an unversioned spreadsheet edit', () => {
  const { seed, set, open } = workbook();
  const previous = open();
  seed.Assignments[0].Title = 'changed in Sheets';
  set('Assignments', seed.Assignments);
  const sync = open({ fresh: true });
  assert.equal(sync.stateRevision, previous.stateRevision);
  assert.equal(sync.state.Assignments[0].Title, 'changed in Sheets');
  assert.equal(open().state.Assignments[0].Title, 'changed in Sheets');
});

test('successful login reads only live credentials in one batch; dashboard reads do not load unrelated tables', () => {
  const { c, stats, seed, set } = workbook();
  seed.Users[0].Password = c.hashPassword_('fixture-password');
  set('Users', seed.Users);
  const login = c.withLock_(() => c.handleLogin_({ email: seed.Users[0].Email, password: 'fixture-password' }));
  assert.ok(login.sessionToken);
  assert.equal(login.currentUser.Password, '');
  assert.deepEqual(stats.batches, [['Users', 'Auth_Sessions']]);
  assert.deepEqual(stats.ranges, []);
  const payload = { sessionToken: login.sessionToken };
  c.handleGetActivityLogs_(payload);
  assert.deepEqual(stats.ranges, ['Activity_Logs']);
  c.handleCatalogBoard_(payload);
  assert.deepEqual(stats.batches.at(-2), ['Users', 'Auth_Sessions']);
  assert.ok(!stats.batches.at(-1).includes('Files'));
  assert.ok(!stats.batches.at(-1).includes('Auth_Sessions'));
  set('Auth_Sessions', []);
  assert.throws(() => c.handleCatalogBoard_(payload), /AUTH_EXPIRED/);
});

test('compressed cache, version races, partial data, bad headers and quota failures', () => {
  const { c, cache, open, stats, seed, set, rows } = workbook();
  seed.Assignments = Array.from({ length: 40 }, (_, i) => ({ ...seed.Assignments[0], Assignment_ID: 'A' + i, Body: '字'.repeat(2000) }));
  set('Assignments', seed.Assignments);
  const first = open();
  const key = c.getStateCacheKey_();
  assert.match(cache.get(key), /^gz:/);
  assert.equal(open().state.Assignments[0].Body, first.state.Assignments[0].Body);
  assert.equal(stats.batches.at(-1).length, 3);
  cache.set(key, 'gz:broken');
  assert.equal(open().state.Assignments.length, 40);
  seed.Meta[0].Value = 2;
  set('Meta', seed.Meta);
  set('Assignments', []);
  assert.equal(open().state.Assignments.length, 0);
  assert.equal(stats.batches.at(-1).length, 17);
  stats.status = 429;
  assert.throws(() => open(), /SYNC_NOT_CONFIRMED/);
  stats.status = 200;
  stats.partial = true;
  assert.throws(() => open({ fresh: true }), /SYNC_NOT_CONFIRMED/);
  stats.partial = false;
  rows.Users[0][0] = 'invalid';
  assert.throws(() => open(), /SYNC_NOT_CONFIRMED/);
  assert.equal(stats.writes.length, 0);
});

test('locked snapshots are isolated, fresh read-back bypasses them, failures never confirm a write', () => {
  const { c, sheet, stats, open, rows, seed, set } = workbook();
  open();
  seed.Assignments[0].Title = 'updated outside cache';
  set('Assignments', seed.Assignments);
  c.withLock_(() => {
    const initial = c.loadState_();
    assert.equal(initial.Assignments[0].Title, 'updated outside cache');
    initial.Assignments[0].Title = 'local mutation';
    assert.equal(c.loadState_().Assignments[0].Title, 'updated outside cache');
    assert.equal(stats.batches.length, 2);
    c.loadState_({ fresh: true });
    assert.equal(stats.batches.length, 3);
    const before = clone(rows);
    stats.failWrite = true;
    assert.throws(() => c.commitTablesAtomically_(sheet, { Assignments: [] }), /SAVE_NOT_CONFIRMED/);
    assert.deepEqual(rows, before);
    assert.equal(stats.ranges.length, 0);
    assert.equal(c.loadState_().Assignments.length, 1);
    assert.equal(stats.batches.length, 4);
    stats.failWrite = false;
    c.commitTablesAtomically_(sheet, { Assignments: [] });
    assert.equal(rows.Assignments.length, 1);
    assert.equal(c.loadState_().Assignments.length, 0);
  });
  assert.equal(c.lockedWorkspace_, null);
});

test('session and log appends preserve earlier rows and evict only the oldest entry at capacity', () => {
  const { c, stats, seed, set, open, cache } = workbook();
  open();
  c.withLock_(() => c.issueSession_(seed.Users[0]));
  assert.equal(stats.writes[0][0].updateCells.range.startRowIndex, 2);
  c.ACTIVITY_LOG_MAX_RECORDS = 3;
  set('Activity_Logs', ['02', '01', '03'].map(day => ({ Log_ID: day, Created_At: '2026-12-' + day, Action: 'test' })));
  c.withLock_(() => c.appendActivityLogEntries_([{ Action: 'test', Summary: 'new', Created_At: '2026-12-04' }]));
  assert.equal(stats.writes[1][0].updateCells.range.startRowIndex, 2);
  assert.equal(stats.writes[1][0].updateCells.rows.length, 1);
  assert.deepEqual(Array.from(c.loadActivityLogs_(), row => row.Created_At), ['2026-12-04', '2026-12-03', '2026-12-02']);
  assert.ok(cache.has(c.getStateCacheKey_()));
});
