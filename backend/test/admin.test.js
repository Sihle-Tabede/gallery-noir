const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

const WEBP = Buffer.concat([Buffer.from('RIFF'), Buffer.from([4, 0, 0, 0]), Buffer.from('WEBPVP8 ')]);

test('studio administration', async (t) => {
    process.env.NODE_ENV = 'test';
    process.env.BCRYPT_ROUNDS = '10';
    process.env.JWT_SECRET = 'test-only-gallery-noir-jwt-secret-1234567890';
    delete process.env.TURNSTILE_SECRET_KEY;

    const { PGlite } = await import('@electric-sql/pglite');
    const database = new PGlite();
    await database.exec(await fs.readFile(path.join(__dirname, '../database/schema.sql'), 'utf8'));
    // PGlite reports affectedRows where pg reports rowCount.
    const query = async (...args) => {
        const result = await database.query(...args);
        return { ...result, rowCount: result.affectedRows || result.rows.length };
    };
    const db = {
        query,
        ping: () => database.query('SELECT 1'),
        withTransaction: async (run) => {
            await database.exec('BEGIN');
            try {
                const result = await run({ query });
                await database.exec('COMMIT');
                return result;
            } catch (error) {
                await database.exec('ROLLBACK');
                throw error;
            }
        }
    };
    const dbPath = require.resolve('../config/db');
    require.cache[dbPath] = { id: dbPath, filename: dbPath, loaded: true, exports: db };

    const mail = require('../services/email');
    const codes = [];
    const alerts = [];
    mail.sendCode = async (email, code) => { codes.push(code); };
    mail.sendSecurityAlert = async (email, kind) => { alerts.push({ email, kind }); };
    mail.notifyStudio = async () => true;
    const breached = require('../services/breachedPasswords');
    breached.isBreached = async (password) => password === 'correct horse battery staple';
    const { authLimiter, submissionLimiter } = require('../middleware/rateLimiters');
    const { syncAdmins } = require('../scripts/syncAdmins');
    const { seedCatalogue, seedJournal } = require('../scripts/seedCatalogue');

    const server = require('../app').listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    const saved = { warn: console.warn, error: console.error, log: console.log, fetch: global.fetch };
    const logs = [];
    console.warn = (line) => logs.push(String(line));
    console.error = () => {};
    console.log = () => {};
    t.after(async () => {
        Object.assign(console, { warn: saved.warn, error: saved.error, log: saved.log });
        global.fetch = saved.fetch;
        delete process.env.ADMIN_EMAILS;
        delete process.env.TURNSTILE_SECRET_KEY;
        await new Promise((resolve) => server.close(resolve));
        await database.close();
    });

    const base = 'http://127.0.0.1:' + server.address().port + '/api';
    const call = async (route, { method = 'GET', body, token, type = 'application/json' } = {}) => {
        authLimiter.resetKey('127.0.0.1');
        submissionLimiter.resetKey('127.0.0.1');
        const response = await saved.fetch(base + route, {
            method,
            headers: { ...(body === undefined ? {} : { 'content-type': type }), ...(token ? { authorization: 'Bearer ' + token } : {}) },
            ...(body === undefined ? {} : { body: Buffer.isBuffer(body) ? body : JSON.stringify(body) })
        });
        const raw = Buffer.from(await response.arrayBuffer());
        let parsed = null;
        try { parsed = JSON.parse(raw.toString()); } catch { /* an image or an empty body */ }
        return { status: response.status, headers: response.headers, body: parsed, raw };
    };
    const password = 'orchid river bronze constellation';
    const register = async (email) => {
        const start = await call('/auth/register', { method: 'POST', body: { email, password, full_name: 'Test Person', phone: '0821234567', role: 'admin' } });
        assert.equal(start.status, 202);
        return (await call('/auth/verify', { method: 'POST', body: { challenge_id: start.body.challenge_id, code: codes.at(-1) } })).body;
    };

    let admin;
    let customer;
    await t.test('only an address in ADMIN_EMAILS becomes an admin, once it is verified', async () => {
        process.env.ADMIN_EMAILS = ' Artist@Example.com , second@example.com';
        admin = await register('artist@example.com');
        customer = await register('collector@example.com');
        assert.equal(admin.user.role, 'admin');
        assert.equal(customer.user.role, 'customer');
    });

    await t.test('removing an address withdraws access immediately on the next start', async () => {
        process.env.ADMIN_EMAILS = 'second@example.com';
        await syncAdmins(db);
        assert.equal((await call('/contacts', { token: admin.token })).status, 403);
        process.env.ADMIN_EMAILS = 'artist@example.com';
        await syncAdmins(db);
        assert.equal((await call('/contacts', { token: admin.token })).status, 200);
        delete process.env.ADMIN_EMAILS;
        await syncAdmins(db);
        assert.equal((await call('/contacts', { token: admin.token })).status, 200, 'unset leaves roles alone');
        process.env.ADMIN_EMAILS = 'artist@example.com';
    });

    await t.test('the bundled catalogue is imported once and never undoes studio changes', async () => {
        assert.equal(await seedCatalogue({ database: db }), true);
        const works = (await call('/artworks')).body;
        const editions = (await call('/products')).body;
        assert.ok(works.length > 20 && editions.length > 5);
        assert.equal(works[0].slug, 'fragmented-gaze');
        assert.equal(works[0].price, 4200);
        assert.equal(works.find((work) => work.slug === 'sunlit-witness').price, null);
        assert.ok(editions.every((edition) => edition.price > 0));

        assert.equal((await call('/artworks/' + works[0].id, { method: 'DELETE', token: admin.token })).status, 204);
        assert.equal(await seedCatalogue({ database: db }), false);
        assert.equal((await call('/artworks')).body.length, works.length - 1);
    });

    await t.test('uploads are admin only, checked by content and removed when unused', async () => {
        const upload = (token, body = WEBP, type = 'image/webp') => call('/media', { method: 'POST', token, body, type });
        assert.equal((await upload()).status, 401);
        assert.equal((await upload(customer.token)).status, 403);
        assert.equal((await upload(admin.token, Buffer.from('<svg onload="alert(1)"></svg>'))).status, 400);
        assert.equal((await upload(admin.token, Buffer.from('{"a":1}'), 'application/json')).status, 400);
        assert.equal((await upload(admin.token, Buffer.alloc(5 * 1024 * 1024))).status, 413);

        const image = await upload(admin.token);
        assert.equal(image.status, 201);
        assert.match(image.body.image_url, /^\/media\/uploads\/[0-9a-f-]{36}\.webp$/);
        const served = await call(image.body.image_url);
        assert.equal(served.headers.get('content-type'), 'image/webp');
        assert.deepEqual(served.raw, WEBP);

        const work = await call('/artworks', { method: 'POST', token: admin.token, body: { title: 'New Work', image_url: image.body.image_url } });
        assert.equal(work.status, 201);
        const replacement = (await upload(admin.token)).body.image_url;
        await call('/artworks/' + work.body.id, { method: 'PATCH', token: admin.token, body: { image_url: replacement } });
        assert.equal((await call(image.body.image_url)).status, 404);
        assert.equal((await call(replacement)).status, 200);
        await call('/artworks/' + work.body.id, { method: 'DELETE', token: admin.token });
        assert.equal((await call(replacement)).status, 404);
    });

    await t.test('works may share a title, and a numeric title stays reachable', async () => {
        const create = (title) => call('/artworks', { method: 'POST', token: admin.token, body: { title, image_url: '/media/x.webp' } });
        assert.deepEqual([(await create('Untitled')).body.slug, (await create('Untitled')).body.slug], ['untitled', 'untitled-2']);
        const numeric = await create('1994');
        assert.equal(numeric.body.slug, 'no-1994');
        assert.equal((await call('/artworks/no-1994')).body.id, numeric.body.id);
    });

    await t.test('the journal is imported once; drafts stay private until published', async () => {
        assert.equal(await seedJournal({ database: db }), true);
        assert.equal(await seedJournal({ database: db }), false);
        const imported = (await call('/blog')).body;
        assert.equal(imported.length, 3);
        assert.equal(imported[0].slug, 'community-exhibition-diary');
        assert.equal(imported[0].readTime, '5 min read');

        const inline = (await call('/media', { method: 'POST', token: admin.token, body: WEBP, type: 'image/webp' })).body.image_url;
        const draft = await call('/blog', {
            method: 'POST', token: admin.token,
            body: { title: 'Winter notes', status: 'draft', content: '<p>' + 'word '.repeat(600) + '</p><img src="' + inline + '" alt="">' }
        });
        assert.equal(draft.body.read_time_minutes, 3);
        for (const token of [undefined, customer.token]) {
            assert.equal((await call('/blog?include=drafts', { token })).body.length, 3);
            assert.equal((await call('/blog/winter-notes', { token })).status, 404);
        }
        assert.equal((await call('/blog?include=drafts', { token: admin.token })).body.length, 4);
        assert.equal((await call('/blog/winter-notes', { token: admin.token })).status, 200);

        const change = (body) => call('/blog/' + draft.body.id, { method: 'PATCH', token: admin.token, body });
        const published = (await change({ status: 'published' })).body.published_at;
        assert.ok(published);
        await change({ status: 'draft' });
        assert.equal((await change({ status: 'published' })).body.published_at, published);
        assert.equal((await call('/blog/winter-notes')).status, 200);

        assert.equal((await call(inline)).status, 200);
        await change({ content: '<p>Without the picture.</p>' });
        assert.equal((await call(inline)).status, 404, 'a picture removed from the text is deleted');
    });

    await t.test('contact messages can be tracked, and only by an admin', async () => {
        const message = { name: 'Thandi', email: 'thandi@example.com', topic: 'other', message: 'Hello studio' };
        const { id } = (await call('/contacts', { method: 'POST', body: message })).body;
        const route = '/contacts/' + id + '/status';
        assert.equal((await call(route, { method: 'PATCH', token: customer.token, body: { status: 'read' } })).status, 403);
        assert.equal((await call(route, { method: 'PATCH', token: admin.token, body: { status: 'nonsense' } })).status, 400);
        assert.equal((await call(route, { method: 'PATCH', token: admin.token, body: { status: 'replied' } })).body.status, 'replied');
    });

    await t.test('admin changes leave an audit trail', () => {
        assert.ok(logs.some((line) => line.includes('"event":"admin_action"') && line.includes('"method":"DELETE"')));
    });

    await t.test('the honeypot and Turnstile stop automated submissions', async () => {
        const message = { name: 'Bot', email: 'bot@example.com', topic: 'other', message: 'Buy now please' };
        const send = (extra) => call('/contacts', { method: 'POST', body: { ...message, ...extra } });
        const before = (await call('/contacts', { token: admin.token })).body.length;
        assert.equal((await send({ referral_code: 'x' })).status, 400);

        process.env.TURNSTILE_SECRET_KEY = 'test-secret';
        const checks = [];
        global.fetch = async (url, options) => {
            checks.push({ url: String(url), body: JSON.parse(options.body) });
            if (options.body.includes('outage')) throw new Error('down');
            return { ok: true, json: async () => ({ success: options.body.includes('good-token') }) };
        };
        assert.equal((await send()).status, 400);
        assert.equal(checks.length, 0, 'a missing token never reaches Cloudflare');
        assert.equal((await send({ turnstile_token: 'bad' })).status, 400);
        assert.equal((await send({ turnstile_token: 'outage' })).status, 503);
        assert.equal((await call('/contacts', { token: admin.token })).body.length, before);
        assert.equal((await send({ turnstile_token: 'good-token' })).status, 201);
        assert.deepEqual(checks.at(-1).body, { secret: 'test-secret', response: 'good-token' });
        global.fetch = saved.fetch;
        delete process.env.TURNSTILE_SECRET_KEY;
    });

    await t.test('breached passwords are refused and owners are told about changes', async () => {
        const change = (next, current = password) => call('/auth/change-password', { method: 'POST', token: customer.token, body: { current_password: current, new_password: next } });
        assert.match((await change('correct horse battery staple')).body.message, /data breach/);
        assert.equal(alerts.length, 0);
        const changed = await change('violet mountain paper lantern');
        assert.equal(changed.status, 200);
        assert.deepEqual(alerts, [{ email: 'collector@example.com', kind: 'password' }]);

        const start = await call('/auth/change-email', { method: 'POST', token: changed.body.token, body: { email: 'moved@example.com', current_password: 'violet mountain paper lantern' } });
        const moved = await call('/auth/verify', { method: 'POST', body: { challenge_id: start.body.challenge_id, code: codes.at(-1) } });
        assert.equal(moved.body.user.email, 'moved@example.com');
        assert.deepEqual(alerts.at(-1), { email: 'collector@example.com', kind: 'email' }, 'the old address is told');
    });
});

test('the breach check sends only a hash prefix and allows passwords when the service is down', async () => {
    delete require.cache[require.resolve('../services/breachedPasswords')];
    const { isBreached } = require('../services/breachedPasswords');
    const saved = { fetch: global.fetch, warn: console.warn };
    const urls = [];
    console.warn = () => {};
    try {
        // SHA-1("password") = 5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8
        const respond = (text) => { global.fetch = async (url) => { urls.push(url); return { ok: true, text: async () => text }; }; };
        respond('0018A45C4D1DEF81644B54AB7F969B88D65:1\r\n1E4C9B93F3F0682250B6CF8331B7EE68FD8:99\r\n');
        assert.equal(await isBreached('password'), true);
        assert.deepEqual(urls, ['https://api.pwnedpasswords.com/range/5BAA6']);
        respond('1E4C9B93F3F0682250B6CF8331B7EE68FD8:0\r\n');
        assert.equal(await isBreached('password'), false, 'padding entries do not count');
        global.fetch = async () => { throw new Error('down'); };
        assert.equal(await isBreached('password'), false);
    } finally {
        global.fetch = saved.fetch;
        console.warn = saved.warn;
    }
});

test('security alerts carry the right advice and no account details', () => {
    const { securityAlertEmail } = require('../services/securityAlertEmail');
    const password = securityAlertEmail('password', 'https://gallery.example');
    assert.match(password.text, /https:\/\/gallery\.example\/forgot-password/);
    const email = securityAlertEmail('email', 'https://gallery.example');
    assert.match(email.html, /https:\/\/gallery\.example\/contact/);
    assert.equal(/@/.test(email.text), false);
});
