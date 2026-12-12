require('dotenv').config();
const { lookup } = require('node:dns/promises');
const { readFileSync, renameSync, writeFileSync } = require('node:fs');
const { resolve } = require('node:path');
const express = require('express');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;
const storagePath = resolve(process.env.URL_STORE_PATH || __dirname + '/short-urls.json');
let urls = [];

try {
  urls = JSON.parse(readFileSync(storagePath, 'utf8'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const ids = new Map(urls.map((url, index) => [url, index + 1]));

app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.use('/public', express.static(__dirname + '/public'));
app.get('/', function(req, res) {
  res.sendFile(__dirname + '/views/index.html');
});

app.post('/api/shorturl', async function(req, res, next) {
  const input = req.body?.url;
  if (typeof input !== 'string') {
    return res.json({ error: 'invalid url' });
  }

  const originalUrl = input.trim();
  if (!/^https?:\/\/[^/\\\s]/i.test(originalUrl)) {
    return res.json({ error: 'invalid url' });
  }

  try {
    const { hostname } = new URL(originalUrl);
    await lookup(hostname.replace(/^\[|\]$/g, ''));
  } catch {
    return res.json({ error: 'invalid url' });
  }

  let id = ids.get(originalUrl);
  if (id === undefined) {
    const updatedUrls = [...urls, originalUrl];
    const temporaryPath = storagePath + '.' + process.pid + '.tmp';
    try {
      writeFileSync(temporaryPath, JSON.stringify(updatedUrls));
      renameSync(temporaryPath, storagePath);
    } catch (error) {
      return next(error);
    }
    urls = updatedUrls;
    id = urls.length;
    ids.set(originalUrl, id);
  }

  res.json({ original_url: originalUrl, short_url: id });
});

app.get('/api/shorturl/:id', function(req, res) {
  const id = req.params.id;
  const originalUrl = /^[1-9]\d*$/.test(id) ? urls[Number(id) - 1] : undefined;
  if (!originalUrl) {
    return res.status(404).json({ error: 'short url not found' });
  }
  res.redirect(originalUrl);
});

const server = app.listen(port, function() {
  console.log('Listening on port ' + server.address().port);
});
