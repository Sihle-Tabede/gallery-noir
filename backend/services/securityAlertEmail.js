// Tells an account's owner about a sensitive change. Contains no visitor-supplied values.
const MESSAGES = {
    password: ['Your password was changed', 'The password of your Gallery Noir account was just changed, and every other session was signed out.'],
    email: ['Your email address was changed', 'Your Gallery Noir account now uses a different email address. This address can no longer sign in to it.']
};

exports.securityAlertEmail = (kind, siteUrl) => {
    const [heading, body] = MESSAGES[kind];
    const when = new Date().toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg', dateStyle: 'long', timeStyle: 'short' });
    const resetUrl = siteUrl + '/forgot-password';
    const contactUrl = siteUrl + '/contact';
    const [advice, label, url] = kind === 'password'
        ? ['If this was not you, reset your password now and tell the studio.', 'Reset my password', resetUrl]
        : ['If this was not you, contact the studio straight away.', 'Contact the studio', contactUrl];

    const text = `GALLERY NOIR\n\n${heading}\n\n${body}\nWhen: ${when} (South African time)\n\nIf this was you, there is nothing to do.\n${advice}\n${url}\n\nGallery Noir will never ask for your password or a code by email.`;
    const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${heading}</title></head>
<body style="margin:0;padding:0;background-color:#262820;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#262820"><tr><td align="center" style="padding:32px 12px;">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;border:1px solid #505044;background-color:#181914;" bgcolor="#181914">
<tr><td style="padding:24px;border-bottom:1px solid #414236;font-family:Georgia,'Times New Roman',serif;font-size:24px;color:#ebe7dc;">Gallery Noir</td></tr>
<tr><td style="padding:32px 24px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:25px;color:#c8c4b6;">
<p style="margin:0 0 14px;color:#dcb677;font-size:11px;font-weight:bold;letter-spacing:2px;">ACCOUNT SECURITY</p>
<h1 style="margin:0 0 18px;font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:36px;font-weight:normal;color:#ebe7dc;">${heading}</h1>
<p style="margin:0 0 14px;">${body}</p>
<p style="margin:0 0 14px;">When: ${when} (South African time)</p>
<p style="margin:0 0 24px;">If this was you, there is nothing to do. <strong style="color:#ebe7dc;">${advice}</strong></p>
<a href="${url}" style="display:inline-block;padding:13px 22px;background-color:#dcb677;color:#181914;font-weight:bold;text-decoration:none;">${label}</a>
<p style="margin:26px 0 0;font-size:12px;line-height:20px;color:#bcb8a9;">Gallery Noir will never ask for your password or a code by email.</p>
</td></tr></table></td></tr></table></body></html>`;
    return { subject: `${heading} — Gallery Noir`, text, html };
};
