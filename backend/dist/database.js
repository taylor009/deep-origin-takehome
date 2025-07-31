"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDatabase = exports.initDatabase = void 0;
const sqlite3_1 = __importDefault(require("sqlite3"));
const path_1 = __importDefault(require("path"));
let db;
const initDatabase = () => {
    const dbPath = path_1.default.join(__dirname, '../database.sqlite');
    db = new sqlite3_1.default.Database(dbPath);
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
exports.initDatabase = initDatabase;
const getDatabase = () => {
    return db;
};
exports.getDatabase = getDatabase;
//# sourceMappingURL=database.js.map