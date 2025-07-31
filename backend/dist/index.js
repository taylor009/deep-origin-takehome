"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const urls_1 = require("./routes/urls");
const database_1 = require("./database");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3001;
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)());
app.use((0, morgan_1.default)('combined'));
app.use(express_1.default.json());
(0, database_1.initDatabase)();
app.use('/api', urls_1.urlRouter);
app.get('/:slug', async (req, res) => {
    const { slug } = req.params;
    try {
        const db = require('./database').getDatabase();
        const url = await new Promise((resolve, reject) => {
            db.get('SELECT original_url FROM urls WHERE slug = ?', [slug], (err, row) => {
                if (err)
                    reject(err);
                else
                    resolve(row);
            });
        });
        if (url) {
            const updateQuery = 'UPDATE urls SET visits = visits + 1, last_visited = CURRENT_TIMESTAMP WHERE slug = ?';
            db.run(updateQuery, [slug]);
            res.redirect(url.original_url);
        }
        else {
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
    }
    catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
//# sourceMappingURL=index.js.map