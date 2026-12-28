// Máy chủ xem trước cục bộ cho TRYME (strict CSP giống DevOrbit).
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const PORT = Number(process.env.PORT || 4177);
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8'
};
const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; base-uri 'none'; object-src 'none'";

const server = createServer((req, res) => {
  const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  const reqPath = url.pathname === '/' ? '/demo/index.html' : url.pathname;
  const target = resolve(ROOT, reqPath.replace(/^\/+/, ''));
  if ((target !== ROOT && !target.startsWith(ROOT + sep)) || !existsSync(target) || !statSync(target).isFile()) {
    res.writeHead(404);
    return res.end('Not Found');
  }
  const ext = extname(target);
  const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' };
  if (ext === '.html') headers['Content-Security-Policy'] = CSP;
  res.writeHead(200, headers);
  res.end(readFileSync(target));
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`TRYME standalone preview running at http://127.0.0.1:${PORT}/`);
});
