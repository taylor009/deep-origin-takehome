import sqlite3 from 'sqlite3';
import path from 'path';

let db: sqlite3.Database;

export const initDatabase = () => {
  const dbPath = path.join(__dirname, '../database.sqlite');
  db = new sqlite3.Database(dbPath);
  
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS urls (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        original_url TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        visits INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        last_visited DATETIME
      )
    `);
  });
  
  console.log('Database initialized');
};

export const getDatabase = () => {
  return db;
};

export interface Url {
  id: number;
  original_url: string;
  slug: string;
  visits: number;
  created_at: string;
  last_visited?: string;
}