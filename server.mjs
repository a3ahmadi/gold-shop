import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, extname, sep } from 'node:path';
import { makeQuoteReader } from './quote.mjs';

const root = fileURLToPath(new URL('./public/', import.meta.url));
const port = Number(process.env.PORT || 3086);
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8','.webp':'image/webp','.woff2':'font/woff2',
  '.jpg':'image/jpeg','.svg':'image/svg+xml'};
const quote = makeQuoteReader();

http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (!['GET','HEAD'].includes(req.method)) return res.writeHead(405).end();
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (path === '/api/gold') {
      const rate = await quote();
      res.writeHead(rate ? 200 : 503, {'Content-Type':'application/json','Cache-Control':'no-store'});
      return res.end(JSON.stringify(rate ?? {error: 'unavailable'}));
    }
    const file = resolve(root, path === '/' ? 'index.html' : '.' + path);
    const type = types[extname(file)];
    if (!type || !file.startsWith(resolve(root)+sep)) return res.writeHead(404).end();
    const data = await readFile(file);
    res.writeHead(200, {'Content-Type':type, 'Cache-Control':/image|font/.test(type) ? 'public, max-age=86400' : 'no-cache'});
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
}).listen(port, process.env.HOST || '127.0.0.1', () => console.log('86 Gold → http://127.0.0.1:'+port));
