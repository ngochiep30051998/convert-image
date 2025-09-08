// Load environment variables from .env
require('dotenv').config();
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');
const archiver = require('archiver');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// Multer setup (store uploads in memory)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Supported output formats mapping for sharp
const SUPPORTED_FORMATS = ['png', 'jpeg', 'jpg', 'webp', 'gif', 'bmp'];

// POST /convert - handle multiple files and format param
app.post('/convert', upload.array('images'), async (req, res) => {
  try {
    const files = req.files || [];
    const outputFormat = (req.body.format || '').toLowerCase();

    if (!files.length) return res.status(400).json({ error: 'No files uploaded' });
    if (!SUPPORTED_FORMATS.includes(outputFormat)) return res.status(400).json({ error: 'Unsupported output format' });

    // If only one file and client requested single file download, send single file buffer
    if (files.length === 1) {
      const file = files[0];
      const convertedBuffer = await convertBuffer(file.buffer, outputFormat);
      const ext = outputFormat === 'jpg' ? 'jpeg' : outputFormat;
      res.setHeader('Content-Disposition', `attachment; filename="${path.parse(file.originalname).name}.${ext}"`);
      res.setHeader('Content-Type', `image/${ext}`);
      return res.send(convertedBuffer);
    }

    // Multiple files: create a zip archive and stream back
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="converted-images.zip"');

    const archive = archiver('zip');
    archive.on('error', err => { throw err; });
    archive.pipe(res);

    for (const file of files) {
      const converted = await convertBuffer(file.buffer, outputFormat);
      const ext = outputFormat === 'jpg' ? 'jpeg' : outputFormat;
      const entryName = `${path.parse(file.originalname).name}.${ext}`;
      archive.append(converted, { name: entryName });
    }

    await archive.finalize();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Conversion failed' });
  }
});

async function convertBuffer(buffer, format) {
  const fmt = format === 'jpg' ? 'jpeg' : format;
  const pipeline = sharp(buffer);

  // For gif input sharp may not support animated gifs properly; we'll simply convert frames as static image.
  if (fmt === 'jpeg') return pipeline.jpeg({ quality: 90 }).toBuffer();
  if (fmt === 'png') return pipeline.png().toBuffer();
  if (fmt === 'webp') return pipeline.webp({ quality: 80 }).toBuffer();
  if (fmt === 'gif') return pipeline.gif().toBuffer();
  if (fmt === 'bmp') return pipeline.bmp().toBuffer();

  // default
  return pipeline.toBuffer();
}

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
