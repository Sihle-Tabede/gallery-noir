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
    delete process.env.BREVO_API_KEY; // these tests cover Resend; process.env is restored afterwards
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

const { orderConfirmationEmail, orderNotificationEmail, orderStatusEmail } = require('../services/orderEmail');

const order = {
    reference: 'GN-2026-ABCD1234',
    total_amount: 4860,
    created_at: '2026-12-22T10:00:00Z',
    notes: 'Please call <b>first</b>',
    shipping_address: {
        full_name: 'Thandi <img src=x>',
        phone: '0821234567',
        street: '1 Gallery Lane',
        city: 'Durban',
        province: 'KwaZulu-Natal',
        postal_code: '4001',
        country: 'South Africa'
    },
    items: [
        { id: 1, artwork_id: 3, product_id: null, quantity: 1, price: 3900, item_name: 'Love Speaks', item_image: '/media/artworks/portraits/love-speaks.webp' },
        { id: 2, artwork_id: null, product_id: 2, quantity: 2, price: 480, size: 'M', color: 'Ochre', item_name: 'Portrait Colour Range Tee', item_image: '/media/merch/products/portrait-tee-colour-range.webp' }
    ]
};
const urls = { siteUrl: 'https://gallery.example', mediaBase: 'https://api.example/api' };

test('the order email shows every piece with its picture, options and price', () => {
    const email = orderNotificationEmail(order, { full_name: 'Thandi Collector', email: 'collector@example.com' }, urls);
    assert.match(email.subject, /^New order GN-2026-ABCD1234 · R 4,860\.00 — Thandi Collector$/);
    assert.match(email.html, /src="https:\/\/api\.example\/api\/media\/artworks\/portraits\/love-speaks\.webp"/);
    assert.match(email.html, /src="https:\/\/api\.example\/api\/media\/merch\/products\/portrait-tee-colour-range\.webp"/);
    assert.match(email.html, /Love Speaks/);
    assert.match(email.html, /Original · 1 of 1/);
    assert.match(email.html, /Merch · Ochre · Size M/);
    assert.match(email.html, /Qty 2 × R 480\.00/);
    assert.match(email.html, /R 960\.00/);
    assert.match(email.html, /src="https:\/\/gallery\.example\/apple-touch-icon\.png"/);
    assert.match(email.html, /href="https:\/\/gallery\.example\/admin\?section=orders"/);
    assert.match(email.text, /Portrait Colour Range Tee \(Merch · Ochre · Size M\) × 2 — R 960\.00/);
});

test('the order email escapes customer-supplied text', () => {
    const email = orderNotificationEmail(order, { full_name: 'Thandi <script>x</script>', email: 'collector@example.com' }, urls);
    assert.equal(email.html.includes('<script>'), false);
    assert.equal(email.html.includes('<img src=x>'), false);
    assert.equal(email.html.includes('<b>first</b>'), false);
    assert.match(email.html, /&lt;b&gt;first&lt;\/b&gt;/);
});

test('an order email goes to STUDIO_EMAIL with the customer as reply-to', async () => {
    await withProvider({}, async (requests) => {
        const sent = await mail.notifyStudioOfOrder(order, { full_name: 'Thandi', email: 'collector@example.com' }, urls);
        assert.equal(sent, true);
        assert.deepEqual(requests[0].body.to, ['studio@example.com']);
        assert.equal(requests[0].body.reply_to, 'collector@example.com');
        assert.match(requests[0].body.subject, /^New order GN-2026-ABCD1234/);
    });
});

test('the customer confirmation shows their pieces, the reference and next steps', () => {
    const email = orderConfirmationEmail(order, { full_name: 'Thandi Collector', email: 'collector@example.com' }, urls);
    assert.equal(email.subject, 'Your Gallery Noir order GN-2026-ABCD1234 is reserved');
    assert.match(email.html, /Thank you, Thandi\./);
    assert.match(email.html, /love-speaks\.webp/);
    assert.match(email.html, /Merch · Ochre · Size M/);
    assert.match(email.html, /Paid today/);
    assert.match(email.html, /WHAT HAPPENS NEXT/);
    assert.match(email.html, /href="https:\/\/gallery\.example\/account\?section=orders"/);
    assert.equal(email.html.includes('/admin'), false);
    assert.equal(email.html.includes('<img src=x>'), false);
    assert.match(email.text, /No payment has been taken/);
});

test('the customer confirmation goes to the customer with the studio as reply-to', async () => {
    await withProvider({}, async (requests) => {
        const sent = await mail.sendOrderConfirmation(order, { full_name: 'Thandi', email: 'collector@example.com' }, urls);
        assert.equal(sent, true);
        assert.deepEqual(requests[0].body.to, ['collector@example.com']);
        assert.equal(requests[0].body.reply_to, 'studio@example.com');
    });
    await withProvider({ status: 500 }, async () => {
        assert.equal(await mail.sendOrderConfirmation(order, { full_name: 'Thandi', email: 'collector@example.com' }, urls), false);
    });
});

test('the customer confirmation carries an email-safe order tracker; the studio copy does not', () => {
    const customer = { full_name: 'Thandi', email: 'collector@example.com' };
    const confirmation = orderConfirmationEmail({ ...order, status: 'pending' }, customer, urls).html;
    for (const label of ['Awaiting confirmation', 'Paid', 'Being processed', 'Shipped', 'Delivered']) {
        assert.match(confirmation, new RegExp(label));
    }
    assert.match(confirmation, />Now</);
    assert.equal(/gradient/i.test(confirmation), false);
    assert.equal(orderNotificationEmail(order, customer, urls).html.includes('Being processed'), false);
});

test('status updates name the new stage, carry the tracker and link to the order', () => {
    const customer = { full_name: 'Thandi Nkosi', email: 'collector@example.com' };
    const history = [{ status: 'pending' }, { status: 'paid' }, { status: 'processing' }, { status: 'shipped' }];
    const email = orderStatusEmail({ ...order, status: 'shipped', history }, customer, urls);
    assert.match(email.subject, /has shipped$/);
    assert.equal(/[\r\n]/.test(email.subject), false);
    assert.match(email.html, /Your order is on its way\./);
    assert.match(email.html, /Hello Thandi\./);
    assert.match(email.html, />Now</);
    assert.match(email.html, /Track my order/);
    assert.match(email.html, /href="https:\/\/gallery\.example\/account\?section=orders"/);
    assert.equal(/gradient/i.test(email.html), false);
    assert.equal(email.html.includes('<img src=x>'), false);
    assert.match(email.text, /Order .+: Your order is on its way\./);
});

test('a cancelled order stops the tracker where it was and says whether money comes back', () => {
    const customer = { full_name: 'Thandi', email: 'collector@example.com' };
    const unpaid = orderStatusEmail({ ...order, status: 'cancelled', history: [{ status: 'pending' }, { status: 'cancelled' }] }, customer, urls);
    assert.match(unpaid.subject, /has been cancelled$/);
    assert.match(unpaid.html, /Nothing was charged/);
    assert.match(unpaid.html, /&#10005;/);
    assert.match(unpaid.html, />Stopped</);
    assert.equal(unpaid.html.includes('Being processed'), false);

    const paid = orderStatusEmail({ ...order, status: 'cancelled', history: [{ status: 'pending' }, { status: 'paid' }, { status: 'cancelled' }] }, customer, urls);
    assert.match(paid.html, /will be refunded/);
    assert.match(paid.text, /will be refunded/);
    assert.equal(paid.html.includes('Being processed'), false);
    assert.match(paid.html, />Paid</);
});

test('the customer is emailed only when the status actually changes', async () => {
    const paths = ['orderModel', 'userModel'].map((name) => require.resolve(path.join('..', 'models', name)));
    const controllerPath = require.resolve(path.join('..', 'controllers', 'orderController'));
    const saved = paths.map((modelPath) => require.cache[modelPath]);
    let result = 'changed';
    const stub = (modelPath, exports) => { require.cache[modelPath] = { id: modelPath, filename: modelPath, loaded: true, exports }; };
    stub(paths[0], { updateStatus: async () => result, getById: async () => ({ ...order, user_id: 7, status: 'paid', history: [{ status: 'pending' }, { status: 'paid' }] }) });
    stub(paths[1], { findById: async (id) => (id === 7 ? { full_name: 'Thandi', email: 'collector@example.com' } : undefined) });
    delete require.cache[controllerPath];

    try {
        const controller = require(controllerPath);
        const req = { params: { id: '5' }, body: { status: 'paid' }, protocol: 'https', get: () => 'api.example' };
        const res = { json(body) { this.body = body; } };
        await withProvider({}, async (requests) => {
            await controller.updateStatus(req, res);
            assert.equal(res.body.status, 'paid');
            assert.equal(requests.length, 1);
            assert.deepEqual(requests[0].body.to, ['collector@example.com']);
            assert.match(requests[0].body.subject, /is paid and confirmed$/);

            result = 'unchanged';
            await controller.updateStatus(req, res);
            assert.equal(requests.length, 1);
        });
    } finally {
        paths.forEach((modelPath, index) => {
            if (saved[index]) require.cache[modelPath] = saved[index]; else delete require.cache[modelPath];
        });
        delete require.cache[controllerPath];
    }
});

/** Load the order controller against stubbed models, optionally with a fresh env. */
const withOrderController = async ({ models, env = {} }, run) => {
    const names = Object.keys(models);
    const paths = names.map((name) => require.resolve(path.join('..', 'models', name)));
    const envPath = require.resolve(path.join('..', 'config', 'env'));
    const controllerPath = require.resolve(path.join('..', 'controllers', 'orderController'));
    const saved = { modules: paths.map((modelPath) => require.cache[modelPath]), env: require.cache[envPath], vars: { ...process.env } };
    paths.forEach((modelPath, index) => {
        require.cache[modelPath] = { id: modelPath, filename: modelPath, loaded: true, exports: models[names[index]] };
    });
    Object.assign(process.env, env);
    delete require.cache[envPath];
    delete require.cache[controllerPath];
    try {
        await run(require(controllerPath));
    } finally {
        paths.forEach((modelPath, index) => {
            if (saved.modules[index]) require.cache[modelPath] = saved.modules[index]; else delete require.cache[modelPath];
        });
        process.env = saved.vars;
        if (saved.env) require.cache[envPath] = saved.env; else delete require.cache[envPath];
        delete require.cache[controllerPath];
    }
};

const paidOrder = { ...order, id: 5, user_id: 7, status: 'paid', history: [{ status: 'pending' }, { status: 'paid' }] };
const statusRequest = (host) => ({ id: 'req-1', params: { id: '5' }, body: { status: 'paid' }, protocol: 'https', get: () => host });

test('A05: order email images come from configuration, never from the Host header', async () => {
    await withOrderController({
        models: {
            orderModel: { updateStatus: async () => 'changed', getById: async () => paidOrder },
            userModel: { findById: async () => ({ full_name: 'Thandi', email: 'collector@example.com' }) }
        },
        env: { PUBLIC_API_URL: 'https://api.gallery.example' }
    }, async (controller) => {
        await withProvider({}, async (requests) => {
            await controller.updateStatus(statusRequest('attacker.example'), { json() {} });
            assert.equal(requests.length, 1);
            assert.match(requests[0].body.html, /https:\/\/api\.gallery\.example\/api\/media\//);
            assert.equal(requests[0].body.html.includes('attacker.example'), false);
        });
    });
});

test('A10: a failed customer lookup never turns a saved status change into an error', async () => {
    await withOrderController({
        models: {
            orderModel: { updateStatus: async () => 'changed', getById: async () => paidOrder },
            userModel: { findById: async () => { throw new Error('database unavailable'); } }
        }
    }, async (controller) => {
        await withProvider({}, async () => {
            const res = { json(body) { this.body = body; } };
            await controller.updateStatus(statusRequest('api.example'), res);
            assert.equal(res.body.status, 'paid');
        });
    });
});

test('A06: order requests have a rate limit of their own', () => {
    const { orderLimiter } = require('../middleware/rateLimiters');
    const router = require('../routes/orderRoutes');
    const create = router.stack.find((layer) => layer.route?.path === '/' && layer.route.methods.post);
    assert.ok(create.route.stack.some((layer) => layer.handle === orderLimiter));
});
