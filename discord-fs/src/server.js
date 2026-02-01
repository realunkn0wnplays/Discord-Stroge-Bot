const express = require('express');
const Busboy = require('busboy');
const crypto = require('crypto');
const axios = require('axios');
const path = require('path');
const db = require('./database');
const config = require('./config');
const { encryptChunk, decryptChunk } = require('./crypto-util');

const app = express();

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/files', async (req, res) => {
  try {
    const files = await db.getAllFiles();
    res.json(files);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/upload', (req, res) => {
  const busboy = Busboy({ headers: req.headers });
  const fileId = crypto.randomUUID();
  const fileKey = crypto.randomBytes(32);
  
  let chunkIndex = 0;
  let bufferAccumulator = Buffer.alloc(0);
  let activeUploads = [];

  busboy.on('file', (fieldname, fileStream, info) => {
    db.createFile(fileId, info.filename, info.mimeType, fileKey.toString('base64'));

    fileStream.on('data', async (data) => {
      bufferAccumulator = Buffer.concat([bufferAccumulator, data]);

      if (bufferAccumulator.length >= config.chunkSize) {
        fileStream.pause();
        const chunk = bufferAccumulator.subarray(0, config.chunkSize);
        bufferAccumulator = bufferAccumulator.subarray(config.chunkSize);
        
        const uploadTask = processChunk(fileId, chunkIndex++, chunk, fileKey);
        activeUploads.push(uploadTask);
        await uploadTask;
        fileStream.resume();
      }
    });

    fileStream.on('end', async () => {
      if (bufferAccumulator.length > 0) {
        activeUploads.push(processChunk(fileId, chunkIndex++, bufferAccumulator, fileKey));
      }
      await Promise.all(activeUploads);
    });
  });

  busboy.on('finish', () => res.json({ success: true, fileId }));
  req.pipe(busboy);
});

async function processChunk(fileId, index, rawBuffer, key) {
  const { encryptedData, iv, authTag } = encryptChunk(rawBuffer, key);
  const botRes = await axios.post(`${config.botApiUrl}/upload`, encryptedData, {
    headers: { 'Content-Type': 'application/octet-stream' },
    maxBodyLength: Infinity
  });
  await db.addChunk(fileId, index, botRes.data.messageId, iv, authTag);
}

app.get('/files/:id', async (req, res) => {
  try {
    const file = await db.getFileManifest(req.params.id);
    if (!file) return res.status(404).send("Not Found");

    const key = Buffer.from(file.encryption_key, 'base64');
    res.setHeader('Content-Disposition', `attachment; filename="${file.filename}"`);
    res.setHeader('Content-Type', file.mimetype);

    for (const chunk of file.chunks) {
      const urlRes = await axios.get(`${config.botApiUrl}/url/${chunk.message_id}`);
      const response = await axios.get(urlRes.data.url, { responseType: 'arraybuffer' });
      const decrypted = decryptChunk(Buffer.from(response.data), key, chunk.iv, chunk.auth_tag);
      
      const ready = res.write(decrypted);
      if (!ready) await new Promise(r => res.once('drain', r));
    }
    res.end();
  } catch (err) {
    res.status(500).end();
  }
});

app.listen(config.port, () => console.log(`[Server] Web running on port ${config.port}`));