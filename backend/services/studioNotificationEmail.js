const env = require('../config/env');

// Email to the studio for a new contact message, collector inquiry or order request.
// Every visitor-supplied value is escaped for HTML and flattened for the subject line.

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]));

const oneLine = (value, max = 120) => {
    const flat = String(value).replace(/\s+/g, ' ').trim();
    return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
};

const TOPICS = {
    purchase: 'Buying a work',
    commission: 'Commission',
    merch: 'Studio editions',
    press: 'Press',
    other: 'General'
};

exports.studioNotificationEmail = ({ kind, id, name, email, topic, subject, message }) => {
    const isOrder = kind === 'order';
    const isInquiry = kind === 'inquiry' || isOrder;
    const about = isInquiry ? subject : (TOPICS[topic] || 'General');
    const label = isOrder ? 'Order request' : isInquiry ? 'Collector inquiry' : 'Contact message';
    const reference = isOrder ? String(id) : `${isInquiry ? 'Inquiry' : 'Message'} #${id}`;

    const text = [
        `${label}: ${oneLine(about, 200)}`,
        '',
        `From: ${oneLine(name)} <${email}>`,
        `Reference: ${reference}`,
        '',
        String(message),
        '',
        '— Reply to this email to answer them directly.',
        'Gallery Noir · ' + new URL(env.corsOrigins[0]).host
    ].join('\n');

    const rows = [['From', `${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;`], [isInquiry ? 'Regarding' : 'Topic', escapeHtml(about)], ['Reference', escapeHtml(reference)]]
        .map(([key, value]) => `<tr><td style="padding:4px 16px 4px 0;color:#585a64;font-size:13px;white-space:nowrap;vertical-align:top;">${key}</td><td style="padding:4px 0;color:#15161c;font-size:14px;">${value}</td></tr>`)
        .join('');

    const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(label)}</title></head>
<body style="margin:0;padding:0;background-color:#f4f2ed;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f4f2ed"><tr><td align="center" style="padding:32px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:#fbfaf7;border:1px solid #dcd9d1;" bgcolor="#fbfaf7">
<tr><td style="padding:22px 28px;background-color:#1b1d19;" bgcolor="#1b1d19">
<span style="font-family:Georgia,'Times New Roman',serif;font-size:22px;color:#f3f1ec;">Gallery Noir</span>
<span style="font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:2px;color:#d0a45f;padding-left:10px;">${escapeHtml(label.toUpperCase())}</span>
</td></tr>
<tr><td style="padding:28px 28px 8px;font-family:Arial,Helvetica,sans-serif;">
<h1 style="margin:0 0 18px;font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:32px;font-weight:normal;color:#15161c;">${escapeHtml(oneLine(about, 200))}</h1>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;">${rows}</table>
</td></tr>
<tr><td style="padding:16px 28px 8px;">
<div style="border-left:3px solid #b08540;padding:4px 0 4px 16px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:24px;color:#15161c;white-space:pre-wrap;">${escapeHtml(message)}</div>
</td></tr>
<tr><td style="padding:20px 28px 28px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:20px;color:#585a64;">
Reply to this email to answer ${escapeHtml(oneLine(name, 60))} directly.
</td></tr>
</table></td></tr></table></body></html>`;

    return {
        subject: `${label}: ${oneLine(about, 90)} — ${oneLine(name, 60)}`,
        text,
        html
    };
};
