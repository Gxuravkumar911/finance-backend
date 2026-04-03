const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');

process.env.JWT_SECRET = 'test-secret';
process.env.DB_PATH = ':memory:';

const app = require('../src/app');
const { createTestServer, request } = require('./helpers');

let server, baseUrl;
let adminToken, analystToken, viewerToken;

before(() => {
  ({ server, baseUrl } = createTestServer(app));
});

after(() => {
  server.close();
});

describe('Auth', () => {
  it('register + login flow', async () => {
    // register admin
    const reg = await request(baseUrl, 'POST', '/api/auth/register', {
      body: { name: 'Admin', email: 'admin@test.com', password: 'password123', role: 'admin' },
    });
    assert.strictEqual(reg.status, 201);
    assert.ok(reg.data.token);
    assert.strictEqual(reg.data.user.role, 'admin');
    adminToken = reg.data.token;

    // register analyst + viewer
    const a = await request(baseUrl, 'POST', '/api/auth/register', {
      body: { name: 'Analyst', email: 'analyst@test.com', password: 'password123', role: 'analyst' },
    });
    analystToken = a.data.token;

    const v = await request(baseUrl, 'POST', '/api/auth/register', {
      body: { name: 'Viewer', email: 'viewer@test.com', password: 'password123' },
    });
    assert.strictEqual(v.data.user.role, 'viewer');
    viewerToken = v.data.token;

    // login should work
    const login = await request(baseUrl, 'POST', '/api/auth/login', {
      body: { email: 'admin@test.com', password: 'password123' },
    });
    assert.strictEqual(login.status, 200);
    assert.ok(login.data.token);
  });

  it('rejects duplicate email', async () => {
    const res = await request(baseUrl, 'POST', '/api/auth/register', {
      body: { name: 'Dup', email: 'admin@test.com', password: 'password123' },
    });
    assert.strictEqual(res.status, 409);
  });

  it('rejects bad credentials', async () => {
    const res = await request(baseUrl, 'POST', '/api/auth/login', {
      body: { email: 'admin@test.com', password: 'wrong' },
    });
    assert.strictEqual(res.status, 401);
  });

  it('validates input', async () => {
    const res = await request(baseUrl, 'POST', '/api/auth/register', {
      body: { name: 'Bad', email: 'not-an-email', password: 'password123' },
    });
    assert.strictEqual(res.status, 400);
  });
});

describe('Users', () => {
  it('get profile + admin can list users', async () => {
    const me = await request(baseUrl, 'GET', '/api/users/me', { token: adminToken });
    assert.strictEqual(me.status, 200);
    assert.strictEqual(me.data.email, 'admin@test.com');

    const list = await request(baseUrl, 'GET', '/api/users', { token: adminToken });
    assert.ok(list.data.users.length >= 3);
  });

  it('viewer cant list users or update them', async () => {
    const list = await request(baseUrl, 'GET', '/api/users', { token: viewerToken });
    assert.strictEqual(list.status, 403);

    const update = await request(baseUrl, 'PATCH', '/api/users/3', {
      token: analystToken,
      body: { role: 'admin' },
    });
    assert.strictEqual(update.status, 403);
  });

  it('admin can update user role', async () => {
    const res = await request(baseUrl, 'PATCH', '/api/users/3', {
      token: adminToken,
      body: { role: 'analyst' },
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.role, 'analyst');
  });

  it('requires auth', async () => {
    const res = await request(baseUrl, 'GET', '/api/users/me');
    assert.strictEqual(res.status, 401);
  });
});

describe('Records', () => {
  let recordId;

  it('admin creates records', async () => {
    const res = await request(baseUrl, 'POST', '/api/records', {
      token: adminToken,
      body: { amount: 48500, type: 'income', category: 'salary', date: '2026-03-01', description: 'march sal' },
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.data.amount, 48500);
    recordId = res.data.id;

    // add a couple more
    await request(baseUrl, 'POST', '/api/records', {
      token: adminToken,
      body: { amount: 12750, type: 'expense', category: 'rent', date: '2026-03-01', description: 'rent + maintenance' },
    });
    await request(baseUrl, 'POST', '/api/records', {
      token: adminToken,
      body: { amount: 780, type: 'expense', category: 'groceries', date: '2026-03-10' },
    });
  });

  it('viewer can read but not create', async () => {
    // can list
    const list = await request(baseUrl, 'GET', '/api/records?page=1&limit=2', { token: viewerToken });
    assert.strictEqual(list.status, 200);
    assert.ok(list.data.records.length <= 2);
    assert.ok(list.data.pagination);

    // cant create
    const create = await request(baseUrl, 'POST', '/api/records', {
      token: viewerToken,
      body: { amount: 100, type: 'expense', category: 'other', date: '2026-03-01' },
    });
    assert.strictEqual(create.status, 403);
  });

  it('filters work', async () => {
    const byType = await request(baseUrl, 'GET', '/api/records?type=income', { token: viewerToken });
    byType.data.records.forEach(r => assert.strictEqual(r.type, 'income'));

    const byCat = await request(baseUrl, 'GET', '/api/records?category=rent', { token: viewerToken });
    byCat.data.records.forEach(r => assert.strictEqual(r.category, 'rent'));
  });

  it('update + delete (admin only)', async () => {
    const upd = await request(baseUrl, 'PUT', `/api/records/${recordId}`, {
      token: adminToken,
      body: { amount: 50000, description: 'updated' },
    });
    assert.strictEqual(upd.status, 200);
    assert.strictEqual(upd.data.amount, 50000);

    // analyst cant update
    const denied = await request(baseUrl, 'PUT', `/api/records/${recordId}`, {
      token: analystToken,
      body: { amount: 9999 },
    });
    assert.strictEqual(denied.status, 403);

    // soft delete
    const del = await request(baseUrl, 'DELETE', `/api/records/${recordId}`, { token: adminToken });
    assert.strictEqual(del.status, 200);
    const gone = await request(baseUrl, 'GET', `/api/records/${recordId}`, { token: adminToken });
    assert.strictEqual(gone.status, 404);
  });

  it('rejects bad input', async () => {
    const res = await request(baseUrl, 'POST', '/api/records', {
      token: adminToken,
      body: { amount: -10, type: 'invalid', category: 'fake', date: 'nope' },
    });
    assert.strictEqual(res.status, 400);
    assert.ok(res.data.details.length > 0);
  });
});

describe('Dashboard', () => {
  it('analyst can access dashboard', async () => {
    const summary = await request(baseUrl, 'GET', '/api/dashboard/summary', { token: analystToken });
    assert.strictEqual(summary.status, 200);
    assert.ok('total_income' in summary.data);
    assert.ok('net_balance' in summary.data);

    const cats = await request(baseUrl, 'GET', '/api/dashboard/categories', { token: adminToken });
    assert.ok(Array.isArray(cats.data));

    const trends = await request(baseUrl, 'GET', '/api/dashboard/trends/monthly', { token: analystToken });
    assert.ok(Array.isArray(trends.data));

    const recent = await request(baseUrl, 'GET', '/api/dashboard/recent', { token: adminToken });
    assert.ok(Array.isArray(recent.data));
  });

  it('viewer cant access dashboard', async () => {
    // need a fresh viewer since we promoted the original one earlier
    const reg = await request(baseUrl, 'POST', '/api/auth/register', {
      body: { name: 'Viewer2', email: 'viewer2@test.com', password: 'password123' },
    });
    const res = await request(baseUrl, 'GET', '/api/dashboard/summary', { token: reg.data.token });
    assert.strictEqual(res.status, 403);
  });

  // TODO: test weekly trends and custom date ranges
});
