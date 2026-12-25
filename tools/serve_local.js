#!/usr/bin/env node
/* Fast, non-blocking, dual-stack (IPv4 127.0.0.1 + IPv6 ::1) local preview server for Cakebread Science.
   Zero dependencies, Cache-Control: no-store so F5 always shows edits immediately. */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.argv[2]) || 8765;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8'
};

function handler(req, res) {
  const rawUrl = req.url || '/';
  const qIdx = rawUrl.indexOf('?');
  const rawPath = qIdx >= 0 ? rawUrl.slice(0, qIdx) : rawUrl;
  const query = qIdx >= 0 ? rawUrl.slice(qIdx) : '';
  let reqPath = '/';
  try { reqPath = decodeURIComponent(rawPath); }
  catch (e) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end('400 Bad Request');
  }
  reqPath = '/' + reqPath.replace(/^\/+/, '');
  let full = path.resolve(ROOT, '.' + reqPath);
  if (full !== ROOT && !full.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end('Forbidden'); }

  fs.stat(full, (err, st) => {
    if (!err && st.isDirectory()) {
      if (!reqPath.endsWith('/')) {
        res.writeHead(301, { Location: reqPath + '/' + query });
        return res.end();
      }
      full = path.join(full, 'index.html');
    }
    fs.stat(full, (err2, st2) => {
      if (err2 || !st2.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
        return res.end('404 Not Found: ' + reqPath);
      }
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Content-Length': st2.size,
        'Cache-Control': 'no-store'
      });
      if (req.method === 'HEAD') return res.end();
      const s = fs.createReadStream(full);
      s.on('error', () => { try { res.end(); } catch (e) {} });
      s.pipe(res);
    });
  });
}

let listening = 0;
function startOn(host) {
  const srv = http.createServer(handler);
  srv.on('error', (e) => {
    if (e.code === 'EADDRINUSE' && host === '127.0.0.1') {
      console.error(`Port ${PORT} is already in use on ${host}.`);
      process.exit(1);
    }
    // Ignore IPv6-disabled machines for ::1
  });
  srv.listen(PORT, host, () => {
    listening++;
    if (listening === 1) console.log(`Cakebread Science local preview listening at http://localhost:${PORT}/ (IPv4 + IPv6)`);
  });
}

startOn('127.0.0.1');
startOn('::1');
