const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'pool_cleaner.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        db.run('PRAGMA foreign_keys = ON;');
    }
});

// Helper for promises
const query = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
};

const get = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
};

const run = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function(err) {
            if (err) reject(err);
            else resolve({ id: this.lastID, changes: this.changes });
        });
    });
};

const exec = (sql) => {
    return new Promise((resolve, reject) => {
        db.exec(sql, (err) => {
            if (err) reject(err);
            else resolve();
        });
    });
};

// Initialize database tables
db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS setups (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            guild_id TEXT NOT NULL,
            setup_key TEXT NOT NULL,
            mode TEXT NOT NULL,
            delay INTEGER DEFAULT 0,
            enabled INTEGER DEFAULT 0,
            UNIQUE(guild_id, setup_key)
        );
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS setup_channels (
            setup_id INTEGER,
            channel_id TEXT NOT NULL,
            FOREIGN KEY(setup_id) REFERENCES setups(id) ON DELETE CASCADE
        );
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS setup_roles (
            setup_id INTEGER,
            role_id TEXT NOT NULL,
            FOREIGN KEY(setup_id) REFERENCES setups(id) ON DELETE CASCADE
        );
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS setup_types (
            setup_id INTEGER,
            type TEXT NOT NULL,
            FOREIGN KEY(setup_id) REFERENCES setups(id) ON DELETE CASCADE
        );
    `);
});

module.exports = { db, query, get, run, exec };
