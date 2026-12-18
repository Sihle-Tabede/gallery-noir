const test = require('node:test');
const assert = require('node:assert/strict');

const mail = require('../services/email');

const withProviderStatus = async (status, run) => {
    const original = { fetch: global.fetch, key: process.env.RESEND_API_KEY, from: process.env.EMAIL_FROM, error: console.error };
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
