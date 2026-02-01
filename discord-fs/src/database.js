const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const storageDir = path.resolve(__dirname, '../storage');
if (!fs.existsSync(storageDir)) fs.mkdirSync(storageDir);

const db = new sqlite3.Database(path.join(storageDir, 'metadata.sqlite'));

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS files (
    id TEXT PRIMARY KEY,
    filename TEXT,
    mimetype TEXT,
    encryption_key TEXT, 
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS chunks (
    file_id TEXT,
    chunk_index INTEGER,
    message_id TEXT,
    iv TEXT,
    auth_tag TEXT,
    FOREIGN KEY(file_id) REFERENCES files(id)
  )`);
});

module.exports = {
  createFile: (id, filename, mimetype, key) => {
    return new Promise((resolve, reject) => {
      db.run('INSERT INTO files (id, filename, mimetype, encryption_key) VALUES (?, ?, ?, ?)', 
        [id, filename, mimetype, key], (err) => err ? reject(err) : resolve());
    });
  },
  addChunk: (fileId, index, msgId, iv, tag) => {
    return new Promise((resolve, reject) => {
      db.run('INSERT INTO chunks (file_id, chunk_index, message_id, iv, auth_tag) VALUES (?, ?, ?, ?, ?)',
        [fileId, index, msgId, iv, tag], (err) => err ? reject(err) : resolve());
    });
  },
  getFileManifest: (id) => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM files WHERE id = ?', [id], (err, file) => {
        if (err || !file) return resolve(null);
        db.all('SELECT * FROM chunks WHERE file_id = ? ORDER BY chunk_index ASC', [id], (err, chunks) => {
          if (err) return reject(err);
          file.chunks = chunks;
          resolve(file);
        });
      });
    });
  },
  getAllFiles: () => {
    return new Promise((resolve, reject) => {
      db.all('SELECT id, filename, mimetype, created_at FROM files ORDER BY created_at DESC', 
        [], (err, rows) => err ? reject(err) : resolve(rows));
    });
  }
};