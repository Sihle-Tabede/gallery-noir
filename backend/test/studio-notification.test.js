const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const mail = require('../services/email');
const { studioNotificationEmail } = require('../services/studioNotificationEmail');

const submission = {
    kind: 'contact',
    id: 7,
    name: 'Thandi <script>alert(1)</script>',
    email: 'collector@example.com',
    topic: 'purchase',
    message: 'I love "Sunlit Witness".\nIs it still available?'
};

// Runs `run` with Resend configured and fetch replaced; returns the captured requests.
const withProvider = async ({ status = 200, throws = false, studioEmail = 'studio@example.com' }, run) => {
    const saved = { fetch: global.fetch, env: { ...process.env }, warn: console.warn, error: console.error };
    const requests = [];
    global.fetch = async (url, options) => {
        requests.push({ url, body: JSON.parse(options.body) });
        if (throws) throw new Error('network down');
        return { ok: status < 400, status };
    };
    Object.assign(process.env, { RESEND_API_KEY: 're_test_key', EMAIL_FROM: 'Gallery Noir <onboarding@resend.dev>' });
    if (studioEmail === null) delete process.env.STUDIO_EMAIL; else process.env.STUDIO_EMAIL = studioEmail;
    console.warn = () => {};
    console.error = () => {};
    try {
        await run(requests);
    } finally {
        global.fetch = saved.fetch;
        process.env = saved.env;
        console.warn = saved.warn;
        console.error = saved.error;
    }
};

test('the studio email escapes visitor input and keeps the subject on one line', () => {
    const email = studioNotificationEmail({ ...submission, kind: 'inquiry', subject: 'Sunlit\nWitness' });
    assert.equal(email.subject.includes('\n'), false);
    assert.match(email.subject, /^Collector inquiry: Sunlit Witness — Thandi/);
    assert.equal(email.html.includes('<script>'), false);
    assert.match(email.html, /&lt;script&gt;/);
    assert.match(email.html, /&quot;Sunlit Witness&quot;/);
    assert.match(email.text, /Is it still available\?/);
});

test('a contact message is emailed to STUDIO_EMAIL with the visitor as reply-to', async () => {
    await withProvider({}, async (requests) => {
        assert.equal(await mail.notifyStudio(submission), true);
        assert.equal(requests.length, 1);
        const { body } = requests[0];
        assert.deepEqual(body.to, ['studio@example.com']);
        assert.equal(body.reply_to, 'collector@example.com');
        assert.equal(body.from, 'Gallery Noir <onboarding@resend.dev>');
        assert.match(body.subject, /^Contact message: Buying a work — Thandi/);
    });
});

test('nothing is sent while STUDIO_EMAIL is missing or invalid', async () => {
    for (const studioEmail of [null, '', 'not-an-email']) {
        await withProvider({ studioEmail }, async (requests) => {
            assert.equal(await mail.notifyStudio(submission), false);
            assert.equal(requests.length, 0);
        });
    }
});

test('provider rejections and network failures never throw', async () => {
    await withProvider({ status: 403 }, async () => assert.equal(await mail.notifyStudio(submission), false));
    await withProvider({ throws: true }, async () => assert.equal(await mail.notifyStudio(submission), false));
});

test('the contact endpoint saves the message and still answers 201 when the email fails', async () => {
    const modelPath = require.resolve(path.join('..', 'models', 'contactModel'));
    const controllerPath = require.resolve(path.join('..', 'controllers', 'contactController'));
    const savedModel = require.cache[modelPath];
    const saved = [];
    require.cache[modelPath] = { id: modelPath, filename: modelPath, loaded: true, exports: { create: async (row) => { saved.push(row); return 42; } } };
    delete require.cache[controllerPath];

    try {
        const controller = require(controllerPath);
        await withProvider({ throws: true }, async (requests) => {
            const res = { status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
            await controller.create({ body: { name: 'Thandi', email: 'collector@example.com', topic: 'commission', message: 'A portrait of my mother, please.' } }, res);
            assert.equal(res.code, 201);
            assert.equal(res.body.id, 42);
            assert.equal(saved.length, 1);
            assert.equal(requests.length, 1);
            assert.match(requests[0].body.subject, /Commission/);
        });
    } finally {
        if (savedModel) require.cache[modelPath] = savedModel; else delete require.cache[modelPath];
        delete require.cache[controllerPath];
    }
});
