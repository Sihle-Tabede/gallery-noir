// Branded order emails, showing every piece ordered:
// - orderNotificationEmail: to the studio when an order request arrives;
// - orderConfirmationEmail: to the customer, confirming what they ordered and what happens next;
// - orderStatusEmail: to the customer whenever the studio moves the order on, with the tracker.
// Every customer-supplied value is escaped for HTML and flattened for the subject line.

const PALETTE = {
    page: '#272923',      // olive charcoal, the site background
    card: '#1b1d19',      // deep
    raised: '#22241f',
    line: '#3a3c35',
    text: '#eee8dc',      // warm cream
    muted: '#c6beaf',
    subtle: '#aea798',
    gold: '#d0a45f',
    goldStrong: '#e2bd7b',
    stop: '#d9826f'       // cancelled: muted terracotta, readable on the deep card
};

const SERIF = "Georgia,'Times New Roman',serif";
const SANS = 'Arial,Helvetica,sans-serif';

// The studio's stated reply time, as shown on the site (frontend config: site.responseTime).
const RESPONSE_TIME = '2–3 business days';
const PAYMENT_METHODS = 'card, Instant EFT or bank transfer';

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]));

const oneLine = (value, max = 120) => {
    const flat = String(value ?? '').replace(/\s+/g, ' ').trim();
    return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
};

const rand = (amount) => 'R ' + Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Absolute URL for an item image; media paths are served by the API (`/api/media/...`). */
const imageUrl = (path, mediaBase) => {
    const value = String(path || '');
    if (/^https:\/\//.test(value)) return value;
    if (value.startsWith('/media/') && mediaBase) return mediaBase + value;
    return '';
};

/** Address as postal lines: street, suburb, "city, province postcode", country. */
const addressLines = (shipping = {}) => {
    const lines = [
        shipping.street || shipping.address,
        shipping.suburb,
        [[shipping.city, shipping.province].filter(Boolean).join(', '), shipping.postal_code].filter(Boolean).join(' '),
        shipping.country
    ].filter(Boolean);
    if (lines.length) return lines;
    const skip = new Set(['full_name', 'phone']);
    return Object.entries(shipping).filter(([key, value]) => !skip.has(key) && typeof value === 'string' && value).map(([, value]) => value);
};

const describeItem = (item) => [
    item.artwork_id ? 'Original · 1 of 1' : 'Merch',
    item.color,
    item.size && item.size !== 'One size' ? `Size ${item.size}` : null
].filter(Boolean).join(' · ');

const firstName = (name) => oneLine(name).split(' ')[0] || 'there';

/** Values both emails need, derived once from the order. */
const prepare = (order, customer) => {
    const shipping = order.shipping_address || {};
    return {
        recipient: shipping.full_name || customer.full_name,
        phone: shipping.phone || '',
        address: addressLines(shipping),
        when: new Date(order.created_at || Date.now()).toLocaleString('en-ZA', {
            timeZone: 'Africa/Johannesburg', dateStyle: 'long', timeStyle: 'short'
        }),
        count: order.items.reduce((total, item) => total + item.quantity, 0)
    };
};

const itemTextLines = (order) => order.items.map(
    (item) => `- ${oneLine(item.item_name)} (${describeItem(item)}) × ${item.quantity} — ${rand(item.price * item.quantity)}`
);

/* ------------------------------------------------------------------ HTML parts */

const factRow = (label, value) => `<tr>
<td valign="top" style="padding:6px 16px 6px 0;font-family:${SANS};font-size:12px;line-height:20px;color:${PALETTE.subtle};white-space:nowrap;">${label}</td>
<td valign="top" style="padding:6px 0;font-family:${SANS};font-size:14px;line-height:21px;color:${PALETTE.text};">${value}</td>
</tr>`;

const itemRows = (order, mediaBase) => order.items.map((item) => {
    const src = imageUrl(item.item_image, mediaBase);
    const image = src
        ? `<img src="${escapeHtml(src)}" width="96" alt="${escapeHtml(oneLine(item.item_name, 80))}" style="display:block;width:96px;height:auto;border:0;border-radius:2px;background-color:${PALETTE.raised};">`
        : `<div style="width:96px;height:120px;background-color:${PALETTE.raised};border-radius:2px;"></div>`;
    return `<tr>
<td width="112" valign="top" style="padding:16px 16px 16px 0;border-bottom:1px solid ${PALETTE.line};">${image}</td>
<td valign="top" style="padding:16px 12px 16px 0;border-bottom:1px solid ${PALETTE.line};font-family:${SANS};">
<div style="font-size:10px;line-height:16px;letter-spacing:2px;font-weight:bold;color:${PALETTE.gold};text-transform:uppercase;">${escapeHtml(describeItem(item))}</div>
<div style="font-family:${SERIF};font-size:20px;line-height:26px;color:${PALETTE.text};padding-top:2px;">${escapeHtml(oneLine(item.item_name, 120))}</div>
<div style="font-size:13px;line-height:20px;color:${PALETTE.subtle};padding-top:4px;">Qty ${item.quantity} × ${rand(item.price)}</div>
</td>
<td valign="top" align="right" style="padding:16px 0;border-bottom:1px solid ${PALETTE.line};font-family:${SANS};font-size:14px;line-height:22px;color:${PALETTE.text};white-space:nowrap;">${rand(item.price * item.quantity)}</td>
</tr>`;
}).join('');

/* ------------------------------------------------------------------ Tracker (email-safe) */

const TRACKER_STEPS = [
    ['pending', 'Awaiting confirmation'],
    ['paid', 'Paid'],
    ['processing', 'Being processed'],
    ['shipped', 'Shipped'],
    ['delivered', 'Delivered']
];

/** Furthest normal step an order reached, from its history (a cancelled order stops there). */
const reachedIndex = (history = []) => Math.max(0, ...history.map(({ status }) => TRACKER_STEPS.findIndex(([key]) => key === status)));

/**
 * The site's order tracker rebuilt for email: tables, borders and solid colours only (no images,
 * SVG or gradients), so it renders in Gmail, Apple Mail and Outlook alike. A cancelled order shows
 * the steps it reached, then a stop marked "Cancelled".
 */
const trackerHtml = (status, history = []) => {
    const cancelled = status === 'cancelled';
    const steps = cancelled
        ? [...TRACKER_STEPS.slice(0, reachedIndex(history) + 1), ['cancelled', 'Cancelled']]
        : TRACKER_STEPS;
    const current = cancelled ? steps.length - 1 : Math.max(0, steps.findIndex(([key]) => key === status));
    const accent = cancelled ? PALETTE.stop : PALETTE.gold;
    const width = Math.floor(100 / steps.length) + '%';
    const line = (on, colour = PALETTE.gold) => `border-top:2px solid ${on ? colour : PALETTE.line};`;
    const cells = steps.map(([key, label], index) => {
        const done = index < current;
        const active = index === current;
        const stop = key === 'cancelled';
        const circle = active
            ? `background-color:${accent};border:2px solid ${accent};color:${PALETTE.card};`
            : done
                ? `background-color:${PALETTE.raised};border:2px solid ${PALETTE.gold};color:${PALETTE.gold};`
                : `background-color:${PALETTE.card};border:2px solid ${PALETTE.line};color:${PALETTE.subtle};`;
        const mark = stop ? '&#10005;' : done ? '&#10003;' : String(index + 1);
        const leftOn = index > 0 && index <= current;
        const rightOn = index < current;
        return `<td width="${width}" align="center" valign="top" style="padding:0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td width="50%" valign="middle" style="font-size:0;line-height:0;">${index === 0 ? '' : `<div style="height:0;${line(leftOn, stop ? PALETTE.stop : PALETTE.gold)}"></div>`}</td>
<td style="padding:0;"><div style="width:30px;height:30px;line-height:30px;border-radius:50%;text-align:center;font-family:${SANS};font-size:13px;font-weight:bold;${circle}">${mark}</div></td>
<td width="50%" valign="middle" style="font-size:0;line-height:0;">${index === steps.length - 1 ? '' : `<div style="height:0;${line(rightOn, index === current - 1 && cancelled ? PALETTE.stop : PALETTE.gold)}"></div>`}</td>
</tr></table>
<div style="padding:8px 2px 0;font-family:${SANS};font-size:11px;line-height:15px;font-weight:bold;color:${active ? (cancelled ? PALETTE.stop : PALETTE.goldStrong) : done ? PALETTE.text : PALETTE.subtle};">${label}</div>
<div style="font-family:${SANS};font-size:10px;line-height:14px;color:${PALETTE.subtle};">${active ? (cancelled ? 'Stopped' : 'Now') : done ? 'Done' : ''}</div>
</td>`;
    }).join('');
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${PALETTE.raised};" bgcolor="${PALETTE.raised}"><tr><td style="padding:18px 10px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${cells}</tr></table>
</td></tr></table>`;
};

/** The shared branded frame: header, intro, pieces, totals, a details panel, a message and a button. */
const layout = ({ label, reference, heading, intro, preheader, order, mediaBase, siteUrl, tracker = '', totalsExtra = '', facts, message, button, footer }) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="dark light"><title>${escapeHtml(label)} ${escapeHtml(reference)}</title></head>
<body style="margin:0;padding:0;background-color:${PALETTE.page};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${PALETTE.page}"><tr><td align="center" style="padding:32px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:${PALETTE.card};border:1px solid ${PALETTE.line};" bgcolor="${PALETTE.card}">

<tr><td style="padding:22px 28px;border-bottom:1px solid ${PALETTE.line};">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
<td width="44" valign="middle"><img src="${escapeHtml(siteUrl)}/apple-touch-icon.png" width="36" height="36" alt="" style="display:block;border:0;border-radius:6px;"></td>
<td valign="middle" style="font-family:${SERIF};font-size:22px;color:${PALETTE.text};">Gallery Noir</td>
<td valign="middle" align="right" style="font-family:${SANS};font-size:10px;letter-spacing:2px;font-weight:bold;color:${PALETTE.gold};">${escapeHtml(label.toUpperCase())}</td>
</tr></table>
</td></tr>

<tr><td style="padding:32px 28px 8px;font-family:${SANS};">
<p style="margin:0 0 10px;font-size:11px;letter-spacing:2px;font-weight:bold;color:${PALETTE.gold};">${escapeHtml(reference)}</p>
<h1 style="margin:0 0 10px;font-family:${SERIF};font-size:32px;line-height:38px;font-weight:normal;color:${PALETTE.text};">${heading}</h1>
<p style="margin:0;font-size:15px;line-height:24px;color:${PALETTE.muted};">${intro}</p>
</td></tr>
${tracker ? `<tr><td style="padding:20px 28px 4px;">${tracker}</td></tr>` : ''}

<tr><td style="padding:16px 28px 0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${PALETTE.line};">${itemRows(order, mediaBase)}</table>
</td></tr>

<tr><td style="padding:16px 28px 8px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td style="font-family:${SANS};font-size:13px;line-height:20px;color:${PALETTE.subtle};padding:4px 0;">Delivery</td><td align="right" style="font-family:${SANS};font-size:13px;color:${PALETTE.subtle};padding:4px 0;">To be quoted</td></tr>
${totalsExtra}
<tr><td style="font-family:${SANS};font-size:14px;color:${PALETTE.text};padding:10px 0 0;border-top:1px solid ${PALETTE.line};">Order total</td><td align="right" style="font-family:${SERIF};font-size:26px;line-height:32px;color:${PALETTE.goldStrong};padding:10px 0 0;border-top:1px solid ${PALETTE.line};">${rand(order.total_amount)}</td></tr>
</table>
</td></tr>

<tr><td style="padding:20px 28px 4px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${PALETTE.raised};" bgcolor="${PALETTE.raised}"><tr><td style="padding:16px 18px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0">${facts}</table>
</td></tr></table>
</td></tr>

<tr><td style="padding:24px 28px 8px;font-family:${SANS};font-size:14px;line-height:22px;color:${PALETTE.muted};">${message}</td></tr>

<tr><td style="padding:12px 28px 32px;">
<a href="${escapeHtml(button.url)}" style="display:inline-block;padding:13px 24px;background-color:${PALETTE.gold};color:${PALETTE.card};font-family:${SANS};font-size:14px;font-weight:bold;text-decoration:none;border-radius:999px;">${escapeHtml(button.label)}</a>
</td></tr>

<tr><td style="padding:18px 28px;border-top:1px solid ${PALETTE.line};font-family:${SANS};font-size:11px;line-height:18px;color:${PALETTE.subtle};">
Gallery Noir · ${escapeHtml(new URL(siteUrl).host)} · ${footer}
</td></tr>

</table></td></tr></table></body></html>`;

const deliveryFact = ({ recipient, phone, address }) => factRow(
    'Deliver to',
    [escapeHtml(oneLine(recipient)), phone ? escapeHtml(oneLine(phone, 20)) : '', ...address.map((line) => escapeHtml(oneLine(line)))].filter(Boolean).join('<br>')
);

const noteFact = (order) => (order.notes ? factRow('Note', `<span style="white-space:pre-wrap;">${escapeHtml(order.notes)}</span>`) : '');

/* ------------------------------------------------------------------ To the studio */

/**
 * @param {object} order     The order as Order.getById returns it (with items).
 * @param {object} customer  { full_name, email } of the signed-in customer.
 * @param {object} urls      { siteUrl, mediaBase } (no trailing slashes).
 */
exports.orderNotificationEmail = (order, customer, { siteUrl, mediaBase }) => {
    const info = prepare(order, customer);
    const adminUrl = `${siteUrl}/admin?section=orders`;

    const text = [
        'GALLERY NOIR — ORDER REQUEST',
        '',
        `${order.reference} · ${rand(order.total_amount)} · ${info.when}`,
        `From: ${oneLine(customer.full_name)} <${customer.email}>`,
        '',
        ...itemTextLines(order),
        '',
        `Total (excl. delivery): ${rand(order.total_amount)}`,
        '',
        `Deliver to: ${oneLine(info.recipient)}${info.phone ? `, ${oneLine(info.phone, 20)}` : ''}`,
        ...info.address.map((line) => `  ${oneLine(line)}`),
        order.notes ? `\nNote: ${String(order.notes)}` : '',
        '',
        'No payment has been taken. Confirm availability and delivery, then send payment details',
        '(EFT or a payment link). Reply to this email to write to the customer.',
        `Manage the order: ${adminUrl}`
    ].join('\n');

    const html = layout({
        label: 'Order request',
        reference: order.reference,
        heading: 'A new order is waiting.',
        intro: `${escapeHtml(oneLine(customer.full_name))} requested ${info.count} ${info.count === 1 ? 'piece' : 'pieces'} on ${escapeHtml(info.when)}. They are reserved until you confirm or cancel.`,
        preheader: oneLine(`${info.count} ${info.count === 1 ? 'piece' : 'pieces'} · ${rand(order.total_amount)} from ${customer.full_name}`, 140),
        order,
        mediaBase,
        siteUrl,
        facts: [
            factRow('Customer', `${escapeHtml(oneLine(customer.full_name))}<br><a href="mailto:${escapeHtml(customer.email)}" style="color:${PALETTE.goldStrong};text-decoration:none;">${escapeHtml(customer.email)}</a>`),
            deliveryFact(info),
            noteFact(order)
        ].join(''),
        message: `<strong style="color:${PALETTE.text};">No payment has been taken.</strong> Confirm availability and delivery, then send payment details (EFT or a payment link). Reply to this email to write to the customer directly.`,
        button: { url: adminUrl, label: 'Manage this order' },
        footer: `Sent to the studio for order ${escapeHtml(order.reference)}`
    });

    return {
        subject: `New order ${order.reference} · ${rand(order.total_amount)} — ${oneLine(customer.full_name, 60)}`,
        text,
        html
    };
};

/* ------------------------------------------------------------------ To the customer */

const NEXT_STEPS = [
    ['The studio confirms', `Availability and a delivery quote, within ${RESPONSE_TIME}.`],
    ['You pay', `Payment details arrive by email (${PAYMENT_METHODS}). Nothing is charged before then.`],
    ['Your order ships', 'Originals travel signed, with a certificate of authenticity. Follow progress in your account.']
];

/** Same arguments as orderNotificationEmail. */
exports.orderConfirmationEmail = (order, customer, { siteUrl, mediaBase }) => {
    const info = prepare(order, customer);
    const ordersUrl = `${siteUrl}/account?section=orders`;
    const name = firstName(customer.full_name);

    const text = [
        'GALLERY NOIR — ORDER RECEIVED',
        '',
        `Thank you, ${name}.`,
        '',
        `We have received your order request ${order.reference} (${info.when}).`,
        'Your pieces are reserved for you. No payment has been taken.',
        '',
        ...itemTextLines(order),
        '',
        `Order total: ${rand(order.total_amount)} (delivery to be quoted)`,
        '',
        `Delivering to: ${oneLine(info.recipient)}`,
        ...info.address.map((line) => `  ${oneLine(line)}`),
        '',
        'What happens next',
        ...NEXT_STEPS.map(([title, detail], index) => `${index + 1}. ${title}: ${detail}`),
        '',
        `View your order: ${ordersUrl}`,
        'Questions? Reply to this email to reach the studio.',
        '',
        'Gallery Noir will never ask for card details by email.'
    ].join('\n');

    const steps = NEXT_STEPS.map(([title, detail], index) => `<tr>
<td width="34" valign="top" style="padding:8px 0;font-family:${SERIF};font-size:20px;line-height:22px;color:${PALETTE.gold};">${index + 1}</td>
<td valign="top" style="padding:8px 0;font-family:${SANS};font-size:14px;line-height:21px;color:${PALETTE.muted};"><strong style="color:${PALETTE.text};">${title}.</strong> ${detail}</td>
</tr>`).join('');

    const html = layout({
        label: 'Order received',
        reference: order.reference,
        heading: `Thank you, ${escapeHtml(name)}.`,
        intro: `We have received your order request, and your ${info.count === 1 ? 'piece is' : 'pieces are'} now reserved for you. <strong style="color:${PALETTE.text};">No payment has been taken</strong>: the studio will confirm and send payment details first.`,
        preheader: oneLine(`Order ${order.reference} is reserved for you · ${rand(order.total_amount)}`, 140),
        tracker: trackerHtml(order.status, order.history),
        order,
        mediaBase,
        siteUrl,
        totalsExtra: `<tr><td style="font-family:${SANS};font-size:13px;line-height:20px;color:${PALETTE.subtle};padding:4px 0;">Paid today</td><td align="right" style="font-family:${SANS};font-size:13px;color:${PALETTE.subtle};padding:4px 0;">R 0.00</td></tr>`,
        facts: [deliveryFact(info), noteFact(order), factRow('Placed', escapeHtml(info.when))].join(''),
        message: `<p style="margin:0 0 10px;font-size:11px;letter-spacing:2px;font-weight:bold;color:${PALETTE.gold};">WHAT HAPPENS NEXT</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">${steps}</table>
<p style="margin:16px 0 0;">Questions about your order? Simply reply to this email to reach the studio.</p>`,
        button: { url: ordersUrl, label: 'View my order' },
        footer: 'Gallery Noir will never ask for card details by email.'
    });

    return {
        subject: `Your Gallery Noir order ${order.reference} is reserved`,
        text,
        html
    };
};

/* ------------------------------------------------------------------ Status updates */

const STATUS_UPDATES = {
    paid: {
        label: 'Payment received',
        subject: 'is paid and confirmed',
        heading: 'Payment received, thank you.',
        intro: () => 'Your payment has been received and your order is confirmed. The studio will now prepare your pieces.'
    },
    processing: {
        label: 'Being processed',
        subject: 'is being prepared',
        heading: 'Your order is being prepared.',
        intro: () => 'The studio is preparing your pieces for the journey. Originals are signed, wrapped and packed with a certificate of authenticity.'
    },
    shipped: {
        label: 'Shipped',
        subject: 'has shipped',
        heading: 'Your order is on its way.',
        intro: () => 'Your pieces have left the studio. Reply to this email if you would like the courier details.'
    },
    delivered: {
        label: 'Delivered',
        subject: 'has been delivered',
        heading: 'Your order has arrived.',
        intro: () => 'Your order is marked as delivered. We hope it brings you joy. If anything is not as expected, reply to this email.'
    },
    cancelled: {
        label: 'Order cancelled',
        subject: 'has been cancelled',
        heading: 'Your order has been cancelled.',
        intro: ({ paid }) => (paid
            ? 'Your order has been cancelled. <strong style="color:' + PALETTE.text + ';">Any payment you made will be refunded</strong>; the studio will confirm the details with you.'
            : 'Your order has been cancelled. <strong style="color:' + PALETTE.text + ';">Nothing was charged.</strong>')
            + ' If this is unexpected, simply reply to this email.'
    },
    pending: {
        label: 'Awaiting confirmation',
        subject: 'is awaiting confirmation',
        heading: 'Your order is awaiting confirmation.',
        intro: () => `The studio will confirm availability and delivery within ${RESPONSE_TIME}.`
    }
};

/** The customer's email when the studio moves an order on. Same arguments as orderConfirmationEmail. */
exports.orderStatusEmail = (order, customer, { siteUrl, mediaBase }) => {
    const info = prepare(order, customer);
    const update = STATUS_UPDATES[order.status] || STATUS_UPDATES.pending;
    const ordersUrl = `${siteUrl}/account?section=orders`;
    const name = firstName(customer.full_name);
    const paid = (order.history || []).some(({ status }) => status === 'paid');
    const latest = (order.history || []).at(-1);
    const updated = new Date(latest?.created_at || Date.now()).toLocaleString('en-ZA', {
        timeZone: 'Africa/Johannesburg', dateStyle: 'long', timeStyle: 'short'
    });
    const intro = update.intro({ paid });
    const plain = intro.replace(/<[^>]+>/g, '');

    const text = [
        `GALLERY NOIR — ${update.label.toUpperCase()}`,
        '',
        `Hello ${name},`,
        '',
        `Order ${order.reference}: ${update.heading}`,
        plain,
        '',
        ...itemTextLines(order),
        '',
        `Order total: ${rand(order.total_amount)}`,
        `Updated: ${updated}`,
        '',
        `Track your order: ${ordersUrl}`,
        'Questions? Reply to this email to reach the studio.',
        '',
        'Gallery Noir will never ask for card details by email.'
    ].join('\n');

    const html = layout({
        label: update.label,
        reference: order.reference,
        heading: escapeHtml(update.heading),
        intro: `Hello ${escapeHtml(name)}. ${intro}`,
        preheader: oneLine(`Order ${order.reference} ${update.subject} · ${rand(order.total_amount)}`, 140),
        tracker: trackerHtml(order.status, order.history),
        order,
        mediaBase,
        siteUrl,
        facts: [deliveryFact(info), factRow('Updated', escapeHtml(updated)), factRow('Placed', escapeHtml(info.when))].join(''),
        message: 'Questions about your order? Simply reply to this email to reach the studio.',
        button: { url: ordersUrl, label: 'Track my order' },
        footer: 'Gallery Noir will never ask for card details by email.'
    });

    return {
        subject: `Your Gallery Noir order ${order.reference} ${update.subject}`,
        text,
        html
    };
};
