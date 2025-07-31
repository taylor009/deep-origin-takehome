import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { urlRouter } from './routes/urls';
import { initDatabase } from './database';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

initDatabase();

app.use('/api', urlRouter);

app.get('/:slug', async (req, res) => {
  const { slug } = req.params;
  
  try {
    const db = require('./database').getDatabase();
    const url = await new Promise((resolve, reject) => {
      db.get('SELECT original_url FROM urls WHERE slug = ?', [slug], (err: any, row: any) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
    
    if (url) {
      const updateQuery = 'UPDATE urls SET visits = visits + 1, last_visited = CURRENT_TIMESTAMP WHERE slug = ?';
      db.run(updateQuery, [slug]);
      res.redirect((url as any).original_url);
    } else {
      res.status(404).send(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>404 - URL Not Found</title>
            <style>
              body { 
                font-family: Arial, sans-serif; 
                text-align: center; 
                padding: 50px; 
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                min-height: 100vh;
                margin: 0;
                display: flex;
                align-items: center;
                justify-content: center;
              }
              .container {
                background: white;
                color: #333;
                padding: 2rem;
                border-radius: 16px;
                box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                max-width: 500px;
              }
              h1 { font-size: 3rem; margin: 0; color: #c62828; }
              p { font-size: 1.2rem; margin: 1rem 0; }
              a { 
                color: #667eea; 
                text-decoration: none;
                font-weight: 600;
              }
              a:hover { text-decoration: underline; }
              .emoji { font-size: 4rem; margin-bottom: 1rem; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="emoji">🔗💔</div>
              <h1>404</h1>
              <h2>URL Not Found</h2>
              <p>The short URL you're looking for doesn't exist or has been removed.</p>
              <p>Double-check the URL and try again.</p>
              <a href="/">← Go back to URL Shortener</a>
            </div>
          </body>
        </html>
      `);
    }
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});