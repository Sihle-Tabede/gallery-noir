const Order = require('../models/orderModel');
const { AppError, badRequest, notFound } = require('../utils/errors');
const validation = require('../utils/validation');
const securityEvent = require('../utils/securityLog');
const mail = require('../services/email');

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

const describeOrder = (order, customer) => {
    const lines = order.items.map((item) => {
        const options = [item.size, item.color].filter(Boolean).join(', ');
        return '- ' + item.item_name + (options ? ' (' + options + ')' : '')
            + ' × ' + item.quantity + ' — R ' + (item.price * item.quantity).toFixed(2);
    });
    const address = Object.values(order.shipping_address || {}).filter(Boolean).join(', ');
    return [
        'Order request ' + order.reference + ' — total R ' + order.total_amount.toFixed(2),
        '',
        ...lines,
        '',
        'Deliver to: ' + address,
        order.notes ? 'Note: ' + order.notes : '',
        '',
        'Payment is not taken online yet: confirm availability and send ' + customer.full_name
            + ' payment details (EFT or a payment link).'
    ].filter((line, index, all) => line !== '' || all[index - 1] !== '').join('\n');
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
    await mail.notifyStudio({
        kind: 'order',
        id: order.reference,
        name: req.user.full_name,
        email: req.user.email,
        subject: 'Order ' + order.reference + ' · R ' + order.total_amount.toFixed(2),
        message: describeOrder(order, req.user)
    });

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
    if (!(await Order.updateStatus(id, status))) throw notFound('Order not found');
    res.json(await Order.getById(id));
};
