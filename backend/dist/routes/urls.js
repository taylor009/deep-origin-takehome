"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.urlRouter = void 0;
const express_1 = __importDefault(require("express"));
const database_1 = require("../database");
const crypto_1 = __importDefault(require("crypto"));
exports.urlRouter = express_1.default.Router();
const generateSlug = () => {
    return crypto_1.default.randomBytes(4).toString('hex');
};
const isUniqueSlug = (slug) => {
    return new Promise((resolve, reject) => {
        const db = (0, database_1.getDatabase)();
        db.get('SELECT slug FROM urls WHERE slug = ?', [slug], (err, row) => {
            if (err)
                reject(err);
            else
                resolve(!row);
        });
    });
};
const generateUniqueSlug = async () => {
    let slug;
    let isUnique = false;
    do {
        slug = generateSlug();
        isUnique = await isUniqueSlug(slug);
    } while (!isUnique);
    return slug;
};
exports.urlRouter.post('/urls', async (req, res) => {
    try {
        const { url } = req.body;
        if (!url) {
            return res.status(400).json({ error: 'URL is required' });
        }
        const urlPattern = /^https?:\/\/.+/;
        if (!urlPattern.test(url)) {
            return res.status(400).json({ error: 'Invalid URL format' });
        }
        const slug = await generateUniqueSlug();
        const db = (0, database_1.getDatabase)();
        const result = await new Promise((resolve, reject) => {
            db.run('INSERT INTO urls (original_url, slug) VALUES (?, ?)', [url, slug], function (err) {
                if (err)
                    reject(err);
                else
                    resolve(this.lastID);
            });
        });
        const shortUrl = `${req.protocol}://${req.get('host')}/${slug}`;
        res.status(201).json({
            id: result,
            original_url: url,
            short_url: shortUrl,
            slug,
            visits: 0,
            created_at: new Date().toISOString()
        });
    }
    catch (error) {
        console.error('Error creating short URL:', error);
        res.status(500).json({ error: 'Server error' });
    }
});
exports.urlRouter.get('/urls', async (req, res) => {
    try {
        const db = (0, database_1.getDatabase)();
        const urls = await new Promise((resolve, reject) => {
            db.all('SELECT * FROM urls ORDER BY created_at DESC', (err, rows) => {
                if (err)
                    reject(err);
                else
                    resolve(rows);
            });
        });
        const urlsWithShortUrl = urls.map(url => ({
            ...url,
            short_url: `${req.protocol}://${req.get('host')}/${url.slug}`
        }));
        res.json(urlsWithShortUrl);
    }
    catch (error) {
        console.error('Error fetching URLs:', error);
        res.status(500).json({ error: 'Server error' });
    }
});
exports.urlRouter.get('/urls/:slug', async (req, res) => {
    try {
        const { slug } = req.params;
        const db = (0, database_1.getDatabase)();
        const url = await new Promise((resolve, reject) => {
            db.get('SELECT * FROM urls WHERE slug = ?', [slug], (err, row) => {
                if (err)
                    reject(err);
                else
                    resolve(row || null);
            });
        });
        if (!url) {
            return res.status(404).json({ error: 'URL not found' });
        }
        const urlWithShortUrl = {
            ...url,
            short_url: `${req.protocol}://${req.get('host')}/${url.slug}`
        };
        res.json(urlWithShortUrl);
    }
    catch (error) {
        console.error('Error fetching URL:', error);
        res.status(500).json({ error: 'Server error' });
    }
});
//# sourceMappingURL=urls.js.map