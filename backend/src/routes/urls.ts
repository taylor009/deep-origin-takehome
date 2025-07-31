import express from 'express';
import { getDatabase, Url } from '../database';
import crypto from 'crypto';

export const urlRouter = express.Router();

const generateSlug = (): string => {
  return crypto.randomBytes(4).toString('hex');
};

const isUniqueSlug = (slug: string): Promise<boolean> => {
  return new Promise((resolve, reject) => {
    const db = getDatabase();
    db.get('SELECT slug FROM urls WHERE slug = ?', [slug], (err, row) => {
      if (err) reject(err);
      else resolve(!row);
    });
  });
};

const generateUniqueSlug = async (): Promise<string> => {
  let slug: string;
  let isUnique = false;
  
  do {
    slug = generateSlug();
    isUnique = await isUniqueSlug(slug);
  } while (!isUnique);
  
  return slug;
};

urlRouter.post('/urls', async (req, res) => {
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
    const db = getDatabase();
    
    const result = await new Promise<number>((resolve, reject) => {
      db.run(
        'INSERT INTO urls (original_url, slug) VALUES (?, ?)',
        [url, slug],
        function(this: any, err: any) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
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
    
  } catch (error) {
    console.error('Error creating short URL:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

urlRouter.get('/urls', async (req, res) => {
  try {
    const db = getDatabase();
    
    const urls = await new Promise<Url[]>((resolve, reject) => {
      db.all('SELECT * FROM urls ORDER BY created_at DESC', (err, rows) => {
        if (err) reject(err);
        else resolve(rows as Url[]);
      });
    });
    
    const urlsWithShortUrl = urls.map(url => ({
      ...url,
      short_url: `${req.protocol}://${req.get('host')}/${url.slug}`
    }));
    
    res.json(urlsWithShortUrl);
    
  } catch (error) {
    console.error('Error fetching URLs:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

urlRouter.get('/urls/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const db = getDatabase();
    
    const url = await new Promise<Url | null>((resolve, reject) => {
      db.get('SELECT * FROM urls WHERE slug = ?', [slug], (err, row) => {
        if (err) reject(err);
        else resolve(row as Url || null);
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
    
  } catch (error) {
    console.error('Error fetching URL:', error);
    res.status(500).json({ error: 'Server error' });
  }
});