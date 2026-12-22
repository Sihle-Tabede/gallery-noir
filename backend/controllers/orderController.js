const Order = require('../models/orderModel');
const { AppError, badRequest, notFound } = require('../utils/errors');
const validation = require('../utils/validation');
const securityEvent = require('../utils/securityLog');
const mail = require('../services/email');
const env = require('../config/env');
const User = require('../models/userModel');

const statuses = ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'];

// Unpaid orders reserve stock and mark originals sold, so one account may hold only a few at once.
const MAX_PENDING_ORDERS = 3;

const parseItems = (items) => {
    if (!Array.isArray(items) || items.length === 0 || items.length > 20) {
        throw badRequest('Order must contain between 1 and 20 items');
    }

    return items.map((item, index) => {
        if (!item || typeof item !== 'object' || Array.isArray(item)) {
            throw badRequest('Order item ' + (index + 1) + ' is invalid');
        }

        const hasProduct = item.product_id !== undefined && item.product_id !== null;
        const hasArtwork = item.artwork_id !== undefined && item.artwork_id !== null;

        if (hasProduct === hasArtwork) {
            throw badRequest('Each order item must reference either one product or one artwork');
        }

        return {
            product_id: hasProduct
                ? validation.integer(item.product_id, 'Product ID', { min: 1 })
                : null,
            artwork_id: hasArtwork
                ? validation.integer(item.artwork_id, 'Artwork ID', { min: 1 })
                : null,
            quantity: validation.integer(item.quantity || 1, 'Quantity', { min: 1, max: 99 }),
            // Merch options; checked against the product's own sizes and colours in the model.
            size: hasProduct ? validation.optionalString(item.size, 'Size', { max: 40 }) : null,
            color: hasProduct ? validation.optionalString(item.color, 'Colour', { max: 60 }) : null
        };
    });
};

const parseShippingAddress = (value) => {
    if (typeof value === 'string') {
        return {
            address: validation.requiredString(value, 'Shipping address', { min: 5, max: 1000 })
        };
    }

    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        throw badRequest('Shipping address is required');
    }

    const serialized = JSON.stringify(value);
    if (serialized.length > 3000) throw badRequest('Shipping address is too long');
    return value;
};

/**
 * Links used in order emails: the site, and this API, which serves the item pictures. Both come
 * from configuration: a request's Host header is chosen by the sender, so trusting it would let
 * anyone place their own server's images in the studio's emails. Only local development falls
 * back to the request.
 */
const emailUrls = (req) => {
    const apiOrigin = env.publicApiUrl || (env.isProduction ? '' : req.protocol + '://' + req.get('host'));
    return {
        siteUrl: env.corsOrigins[0].replace(/\/+$/, ''),
        mediaBase: apiOrigin ? apiOrigin + '/api' : ''
    };
};

exports.createOrder = async (req, res) => {
    if (await Order.countPending(req.user.id) >= MAX_PENDING_ORDERS) {
        securityEvent('order_pending_limit', req, { user_id: req.user.id });
        throw new AppError(429, 'You already have ' + MAX_PENDING_ORDERS
            + ' orders awaiting confirmation. The studio will be in touch about those first.');
    }

    const orderId = await Order.createOrder({
        user_id: req.user.id,
        shipping_address: parseShippingAddress(req.body.shipping_address),
        notes: validation.optionalString(req.body.notes, 'Order note', { max: 1000 }),
        items: parseItems(req.body.items)
    });

    const order = await Order.getById(orderId);
    const urls = emailUrls(req);
    // Neither email throws; the order stands even if delivery fails.
    await Promise.all([
        mail.notifyStudioOfOrder(order, req.user, urls),
        mail.sendOrderConfirmation(order, req.user, urls)
    ]);

    res.status(201).json(order);
};

exports.getMyOrders = async (req, res) => {
    res.json(await Order.getByUser(req.user.id));
};

exports.getById = async (req, res) => {
    const order = await Order.getById(validation.integer(req.params.id, 'Order ID', { min: 1 }));
    // Same answer for missing and foreign orders, so IDs cannot be probed.
    const allowed = order && (req.user.role === 'admin' || Number(order.user_id) === Number(req.user.id));
    if (order && !allowed) securityEvent('order_access_denied', req, { user_id: req.user.id });
    if (!allowed) throw notFound('Order not found');

    res.json(order);
};

exports.getAll = async (_req, res) => {
    res.json(await Order.getAll());
};

exports.updateStatus = async (req, res) => {
    const id = validation.integer(req.params.id, 'Order ID', { min: 1 });
    const status = validation.oneOf(req.body.status, 'Status', statuses);
    const result = await Order.updateStatus(id, status);
    if (!result) throw notFound('Order not found');

    const order = await Order.getById(id);
    if (result === 'changed') {
        // Tell the customer, with the tracker. The change already stands, so a failure here is
        // logged and never turns a successful update into an error.
        try {
            const customer = await User.findById(order.user_id);
            if (customer) await mail.sendOrderStatusUpdate(order, customer, emailUrls(req));
        } catch (_error) {
            console.error(JSON.stringify({ event: 'order_status_email_failed', request_id: req.id }));
        }
    }
    res.json(order);
};
