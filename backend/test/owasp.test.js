const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

test('OWASP regressions', async (t) => {
    process.env.NODE_ENV = 'test';
    process.env.BCRYPT_ROUNDS = '10';
    process.env.JWT_SECRET = 'test-only-gallery-noir-jwt-secret-1234567890';
    process.env.ORDERS_ENABLED = 'false'; // explicit, so a developer's local .env cannot switch ordering on

    const { PGlite } = await import('@electric-sql/pglite');
    const database = new PGlite();
    await database.exec(await fs.readFile(path.join(__dirname, '../database/schema.sql'), 'utf8'));
    let inTransaction = false;
    const db = {
        query: (...args) => database.query(...args),
        ping: () => database.query('SELECT 1'),
        withTransaction: async (run) => {
            await database.exec('BEGIN');
            inTransaction = true;
            try {
                const result = await run(database);
                await database.exec('COMMIT');
                return result;
            } catch (error) {
                await database.exec('ROLLBACK');
                throw error;
            } finally { inTransaction = false; }
        }
    };
    const dbPath = require.resolve('../config/db');
    require.cache[dbPath] = { id: dbPath, filename: dbPath, loaded: true, exports: db };

    const mail = require('../services/email');
    const jwt = require('jsonwebtoken');
    const env = require('../config/env');
    const { authLimiter } = require('../middleware/rateLimiters');
    const server = require('../app').listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));

    const logs = [];
    const saved = { warn: console.warn, error: console.error };
    console.warn = (line) => logs.push(String(line));
    console.error = (line) => logs.push(String(line));
    t.after(async () => {
        Object.assign(console, saved);
        delete process.env.RENDER;
        await new Promise((resolve) => server.close(resolve));
        await database.close();
    });

    const base = 'http://127.0.0.1:' + server.address().port + '/api';
    const call = async (route, { method = 'GET', body, token, headers = {} } = {}) => {
        const response = await fetch(base + route, {
            method,
            headers: {
                ...(body === undefined ? {} : { 'content-type': 'application/json' }),
                ...(token ? { authorization: 'Bearer ' + token } : {}),
                ...headers
            },
            ...(body === undefined ? {} : { body: JSON.stringify(body) })
        });
        return { status: response.status, headers: response.headers, body: await response.json().catch(() => null) };
    };
    const addUser = async (email, role) => {
        const { rows } = await database.query(
            'INSERT INTO users(email,password_hash,full_name,phone,role,email_verified_at) '
            + "VALUES($1,'x','Test User','0821234567',$2,NOW()) RETURNING id,session_version", [email, role]
        );
        return {
            id: rows[0].id,
            token: jwt.sign({ id: rows[0].id, sv: rows[0].session_version }, env.jwt.secret,
                { algorithm: 'HS256', issuer: env.jwt.issuer, audience: env.jwt.audience })
        };
    };
    const admin = await addUser('admin@example.com', 'admin');
    const owner = await addUser('owner@example.com', 'customer');
    const other = await addUser('other@example.com', 'customer');

    await t.test('A01: private works are visible to admins only', async () => {
        const created = await call('/artworks', {
            method: 'POST', token: admin.token,
            body: { title: 'Hidden Work', image_url: '/media/hidden.webp', status: 'private', category: 'painting' }
        });
        assert.equal(created.status, 201);
        for (const token of [undefined, owner.token]) {
            assert.equal((await call('/artworks', { token })).body.length, 0);
            assert.equal((await call('/artworks?category=painting', { token })).body.length, 0);
            assert.equal((await call('/artworks/hidden-work', { token })).status, 404);
            assert.equal((await call('/artworks/' + created.body.id, { token })).status, 404);
        }
        assert.equal((await call('/artworks', { token: admin.token })).body.length, 0, 'the public list stays public');
        assert.equal((await call('/artworks?include=private', { token: owner.token })).body.length, 0);
        assert.equal((await call('/artworks?include=private', { token: admin.token })).body.length, 1);
        assert.equal((await call('/artworks/hidden-work', { token: admin.token })).status, 200);
    });

    await t.test('A01: foreign and missing orders are indistinguishable', async () => {
        const { rows } = await database.query(
            "INSERT INTO orders(reference,user_id,total_amount,shipping_address) VALUES('GN-TEST',$1,10,'{}') RETURNING id", [owner.id]
        );
        assert.equal((await call('/orders/' + rows[0].id, { token: owner.token })).status, 200);
        const foreign = await call('/orders/' + rows[0].id, { token: other.token });
        const missing = await call('/orders/999999', { token: other.token });
        assert.deepEqual([foreign.status, foreign.body.message], [missing.status, missing.body.message]);
        assert.equal(foreign.status, 404);
    });

    await t.test('A06: unpaid orders cannot reserve works while ordering is closed', async () => {
        const { rows } = await database.query("UPDATE artworks SET status='available', price=100 RETURNING id");
        const order = await call('/orders', {
            method: 'POST', token: other.token,
            body: { items: [{ artwork_id: rows[0].id }], shipping_address: '1 Example Street' }
        });
        assert.equal(order.status, 503);
        assert.equal((await database.query('SELECT status FROM artworks')).rows[0].status, 'available');
    });

    await t.test('A10: missing and non-object bodies are client errors, not crashes', async () => {
        for (const route of ['/auth/login', '/auth/register', '/auth/verify', '/auth/forgot-password', '/contacts', '/inquiries']) {
            assert.equal((await call(route, { method: 'POST' })).status, 400, route);
            assert.equal((await call(route, { method: 'POST', body: [] })).status, 400, route);
        }
    });

    await t.test('A07: limits follow the visitor on Render and ignore forged headers elsewhere', async () => {
        const attempt = (ip) => call('/auth/login', { method: 'POST', headers: { 'cf-connecting-ip': ip } });
        authLimiter.resetKey('127.0.0.1');
        process.env.RENDER = 'true';
        for (let i = 0; i < 20; i += 1) assert.equal((await attempt('203.0.113.5')).status, 400);
        assert.equal((await attempt('203.0.113.5')).status, 429);
        assert.equal((await attempt('203.0.113.6')).status, 400, 'another visitor is unaffected');

        delete process.env.RENDER;
        for (let i = 0; i < 20; i += 1) await attempt('203.0.113.' + (100 + i));
        assert.equal((await attempt('203.0.113.200')).status, 429, 'the header is ignored off Render');
        authLimiter.resetKey('127.0.0.1');
    });

    await t.test('A07: password recovery does not reveal accounts through email failures', async () => {
        const original = mail.sendCode;
        mail.sendCode = async () => { throw new Error('rejected'); };
        const known = await call('/auth/forgot-password', { method: 'POST', body: { email: 'owner@example.com' } });
        const unknown = await call('/auth/forgot-password', { method: 'POST', body: { email: 'nobody@example.com' } });
        mail.sendCode = original;
        assert.deepEqual([known.status, known.body.message], [unknown.status, unknown.body.message]);
        assert.equal(known.status, 202);
    });

    await t.test('A10: email is sent outside the database transaction', async () => {
        const original = mail.sendCode;
        let heldTransaction = null;
        mail.sendCode = async () => { heldTransaction = inTransaction; };
        await require('../services/otp').issue('slow@example.com', 'register', {});
        mail.sendCode = original;
        assert.equal(heldTransaction, false);
    });

    await t.test('A09: security events are logged without personal data', async () => {
        logs.length = 0;
        await call('/auth/login', { method: 'POST', body: { email: 'owner@example.com', password: 'wrong-secret-value' } });
        await call('/contacts', { token: other.token });
        const output = logs.join('\n');
        assert.match(output, /"event":"login_failed"/);
        assert.match(output, /"event":"admin_access_denied"/);
        assert.equal(/owner@example\.com|wrong-secret-value|127\.0\.0\.1/.test(output), false);
    });

    await t.test('A09: request IDs supplied by clients are validated', async () => {
        assert.equal((await call('/health', { headers: { 'x-request-id': 'trace-1' } })).headers.get('x-request-id'), 'trace-1');
        const replaced = (await call('/health', { headers: { 'x-request-id': 'x'.repeat(500) } })).headers.get('x-request-id');
        assert.match(replaced, /^[0-9a-f-]{36}$/);
    });
});

test('A06: studio notifications stop at a daily limit so spam cannot exhaust the email quota', async () => {
    const mailPath = require.resolve('../services/email');
    const cached = require.cache[mailPath];
    delete require.cache[mailPath];
    const mail = require('../services/email');
    const saved = { fetch: global.fetch, env: process.env, warn: console.warn };
    let sent = 0;
    global.fetch = async () => { sent += 1; return { ok: true, status: 200 }; };
    console.warn = () => {};
    process.env = { ...saved.env, RESEND_API_KEY: 're_test', EMAIL_FROM: 'a@example.com', STUDIO_EMAIL: 'studio@example.com' };
    delete process.env.BREVO_API_KEY;
    try {
        for (let i = 0; i < 60; i += 1) {
            await mail.notifyStudio({ kind: 'contact', id: i, name: 'A', email: 'b@example.com', topic: 'other', message: 'Hello there' });
        }
        assert.equal(sent, 50);
    } finally {
        global.fetch = saved.fetch;
        process.env = saved.env;
        console.warn = saved.warn;
        if (cached) require.cache[mailPath] = cached; else delete require.cache[mailPath];
    }
});
