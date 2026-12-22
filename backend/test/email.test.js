const test = require('node:test');
const assert = require('node:assert/strict');

const mail = require('../services/email');

const withProviderStatus = async (status, run) => {
    const original = { fetch: global.fetch, key: process.env.RESEND_API_KEY, brevo: process.env.BREVO_API_KEY, from: process.env.EMAIL_FROM, error: console.error };
    delete process.env.BREVO_API_KEY; // these tests cover Resend
    global.fetch = async () => ({ ok: status < 400, status });
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.EMAIL_FROM = 'Gallery Noir <onboarding@resend.dev>';
    console.error = () => {};
    try {
        await run();
    } finally {
        global.fetch = original.fetch;
        console.error = original.error;
        if (original.key === undefined) delete process.env.RESEND_API_KEY; else process.env.RESEND_API_KEY = original.key;
        if (original.brevo !== undefined) process.env.BREVO_API_KEY = original.brevo;
        if (original.from === undefined) delete process.env.EMAIL_FROM; else process.env.EMAIL_FROM = original.from;
    }
};

test('a recipient the provider will not accept yet gets the accounts-opening-soon notice', async () => {
    await withProviderStatus(403, async () => {
        await assert.rejects(mail.sendCode('visitor@example.com', '123456', 'register'), (error) => {
            assert.equal(error.statusCode, 503);
            assert.equal(error.message, mail.ACCOUNTS_OPENING_SOON);
            assert.deepEqual(error.details, { reason: 'accounts_opening_soon' });
            return true;
        });
    });
});

test('studio configuration problems keep the studio-facing message', async () => {
    for (const status of [401, 422]) {
        await withProviderStatus(status, async () => {
            await assert.rejects(mail.sendCode('visitor@example.com', '123456', 'register'), (error) => {
                assert.match(error.message, /sending API key/);
                assert.equal(error.details, undefined);
                return true;
            });
        });
    }
});

test('accepted deliveries resolve', async () => {
    await withProviderStatus(200, () => mail.sendCode('owner@example.com', '123456', 'register'));
});

// Runs `run` with Brevo configured and fetch captured.
const withBrevo = async (status, run) => {
    const saved = { fetch: global.fetch, env: { ...process.env }, error: console.error };
    const requests = [];
    global.fetch = async (url, options) => {
        requests.push({ url, headers: options.headers, body: JSON.parse(options.body) });
        return { ok: status < 400, status };
    };
    Object.assign(process.env, { BREVO_API_KEY: 'xkeysib-test', RESEND_API_KEY: 're_unused', EMAIL_FROM: 'Gallery Noir <studio@gmail.com>' });
    console.error = () => {};
    try {
        await run(requests);
    } finally {
        global.fetch = saved.fetch;
        process.env = saved.env;
        console.error = saved.error;
    }
};

test('with a Brevo key, codes are sent through Brevo from the verified sender', async () => {
    await withBrevo(201, async (requests) => {
        await mail.sendCode('visitor@example.com', '123456', 'register');
        assert.equal(requests[0].url, 'https://api.brevo.com/v3/smtp/email');
        assert.equal(requests[0].headers['api-key'], 'xkeysib-test');
        assert.deepEqual(requests[0].body.sender, { name: 'Gallery Noir', email: 'studio@gmail.com' });
        assert.deepEqual(requests[0].body.to, [{ email: 'visitor@example.com' }]);
        assert.match(requests[0].body.textContent, /123456/);
        assert.match(requests[0].body.htmlContent, /123456/);
    });
});

test('Brevo carries reply-to, and its 403 is a studio problem, not "opening soon"', async () => {
    await withBrevo(201, async (requests) => {
        process.env.STUDIO_EMAIL = 'studio@gmail.com';
        await mail.notifyStudio({ kind: 'contact', id: 1, name: 'A', email: 'visitor@example.com', topic: 'other', message: 'Hello' });
        assert.deepEqual(requests[0].body.replyTo, { email: 'visitor@example.com' });
    });
    await withBrevo(403, async () => {
        await assert.rejects(mail.sendCode('visitor@example.com', '123456', 'register'), (error) => {
            assert.notEqual(error.message, mail.ACCOUNTS_OPENING_SOON);
            assert.match(error.message, /sending API key/);
            return true;
        });
    });
});

test('accepted emails are logged with provider and message id, never the address or code', async () => {
    const logs = [];
    const saved = { log: console.log, warn: console.warn };
    console.log = (line) => logs.push(line);
    console.warn = (line) => logs.push(line);
    try {
        await withBrevo(201, async () => {
            global.fetch = async () => ({ ok: true, status: 201, clone: () => ({ json: async () => ({ messageId: '<abc@smtp-relay.brevo.com>' }) }) });
            await mail.sendCode('visitor@example.com', '654321', 'register');
            process.env.EMAIL_FROM = 'Gallery Noir <onboarding@resend.dev>';
            await mail.sendCode('visitor@example.com', '654321', 'register');
        });
    } finally {
        console.log = saved.log;
        console.warn = saved.warn;
    }
    const accepted = logs.map((line) => JSON.parse(line)).filter((entry) => entry.event === 'email_accepted');
    assert.deepEqual(accepted[0], { event: 'email_accepted', kind: 'code_register', provider: 'brevo', message_id: '<abc@smtp-relay.brevo.com>' });
    assert.equal(logs.some((line) => JSON.parse(line).event === 'email_sender_mismatch'), true);
    assert.equal(logs.join('\n').includes('visitor@example.com'), false);
    assert.equal(logs.join('\n').includes('654321'), false);
});
