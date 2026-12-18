const crypto = require('node:crypto');

const Media = require('../models/mediaModel');
const { badRequest, notFound } = require('../utils/errors');
const imageType = require('../utils/imageType');

// The stored name is ours, so an uploaded file name can never reach a path or a page.
exports.upload = async (req, res) => {
    const type = imageType(req.body);
    if (!type) throw badRequest('Upload a JPEG, PNG or WebP image');

    const path = '/media/uploads/' + crypto.randomUUID() + '.' + type.extension;
    const sha256 = crypto.createHash('sha256').update(req.body).digest('hex');
    await Media.create({ path, mime: type.mime, content: req.body, sha256 });
    res.status(201).json({ image_url: path });
};

exports.getByPath = async (req, res) => {
    const relativePath = String(req.params[0] || '').replace(/^\/+/, '');

    if (!relativePath || relativePath.includes('..') || relativePath.includes('\\')) {
        throw badRequest('Invalid media path');
    }

    const asset = await Media.findByPath('/media/' + relativePath);
    if (!asset) throw notFound('Image not found');

    const etag = '"' + asset.sha256 + '"';
    if (req.get('if-none-match') === etag) {
        return res.status(304).end();
    }

    const content = Buffer.isBuffer(asset.content)
        ? asset.content
        : Buffer.from(asset.content);

    res.set({
        'Content-Type': asset.mime_type,
        'Content-Length': String(content.length),
        'Cache-Control': 'public, max-age=300, must-revalidate',
        ETag: etag,
        'X-Content-Type-Options': 'nosniff'
    });
    return res.send(content);
};
