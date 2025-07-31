import sqlite3 from 'sqlite3';
export declare const initDatabase: () => void;
export declare const getDatabase: () => sqlite3.Database;
export interface Url {
    id: number;
    original_url: string;
    slug: string;
    visits: number;
    created_at: string;
    last_visited?: string;
}
//# sourceMappingURL=database.d.ts.map