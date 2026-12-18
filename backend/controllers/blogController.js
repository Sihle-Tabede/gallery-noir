const Blog = require('../models/blogModel');
const { badRequest, notFound } = require('../utils/errors');
const toSlug = require('../utils/slug');
const validation = require('../utils/validation');
const Media = require('../models/mediaModel');
const { uniqueSlug } = require('../models/queryHelpers');

const statuses = ['draft', 'published'];

const seesDrafts = (req) => req.user?.role === 'admin';

// About 200 words a minute, ignoring HTML tags.
const readTime = (html) => {
    const words = html.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length;
    return Math.min(120, Math.max(1, Math.round(words / 200)));
};

// Every uploaded image an entry shows: its cover and those inside the text.
const uploadsIn = (post) => [
    post.image_url,
    ...(post.content.match(/\/media\/uploads\/[\w-]+\.\w+/g) || [])
].filter(Boolean);
const deleteUnusedUploads = async (post) => {
    for (const image of new Set(uploadsIn(post))) await Media.deleteUnusedUpload(image);
};

const parseBlogPost = (body, partial = false) => {
    const data = {};
    const has = (key) => Object.hasOwn(body, key);

    if (!partial || has('title')) {
        data.title = validation.requiredString(body.title, 'Title', { max: 220 });
    }
    if (!partial || has('slug')) {
        data.slug = validation.slug(body.slug || toSlug(data.title), 'Slug');
    }
    if (!partial || has('content')) {
        data.content = validation.requiredString(body.content, 'Content', { max: 100000 });
    }
    if (has('excerpt')) {
        data.excerpt = validation.optionalString(body.excerpt, 'Excerpt', { max: 600 });
    } else if (!partial) {
        data.excerpt = null;
    }
    if (has('category')) {
        data.category = validation.optionalString(body.category, 'Category', { max: 100 });
    } else if (!partial) {
        data.category = 'Studio update';
    }
    if (has('image_url') || has('image')) {
        data.image_url = validation.optionalString(body.image_url || body.image, 'Image URL', { max: 500 });
    } else if (!partial) {
        data.image_url = null;
    }
    if (has('read_time_minutes')) {
        data.read_time_minutes = validation.integer(body.read_time_minutes, 'Read time', {
            min: 1,
            max: 120
        });
    } else if (data.content) {
        data.read_time_minutes = readTime(data.content);
    }
    if (has('status')) {
        data.status = validation.oneOf(body.status, 'Status', statuses);
    } else if (!partial) {
        data.status = 'published';
    }

    return data;
};

exports.getAll = async (req, res) => {
    res.json(await Blog.getAll(req.query.include === 'drafts' && seesDrafts(req)));
};

exports.getById = async (req, res) => {
    const post = await Blog.getById(validation.identifier(req.params.id), seesDrafts(req));
    if (!post) throw notFound('Blog post not found');
    res.json(post);
};

exports.create = async (req, res) => {
    const data = parseBlogPost(req.body);
    if (!req.body.slug) data.slug = await uniqueSlug('blog_posts', data.slug);
    const id = await Blog.create({ ...data, author_id: req.user.id });
    res.status(201).json(await Blog.getById(id, true));
};

exports.update = async (req, res) => {
    const id = validation.identifier(req.params.id);
    const data = parseBlogPost(req.body, true);
    if (Object.keys(data).length === 0) throw badRequest('Provide at least one blog field to update');
    const previous = await Blog.getById(id, true);
    if (!(await Blog.update(id, data))) throw notFound('Blog post not found');
    await deleteUnusedUploads(previous);
    res.json(await Blog.getById(id, true));
};

exports.delete = async (req, res) => {
    const id = validation.identifier(req.params.id);
    const previous = await Blog.getById(id, true);
    if (!(await Blog.delete(id))) throw notFound('Blog post not found');
    await deleteUnusedUploads(previous);
    res.status(204).end();
};
