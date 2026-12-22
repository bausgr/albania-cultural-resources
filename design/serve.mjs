// Local preview server for the mockups. Listens on 127.0.0.1 only.
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const review = fileURLToPath(new URL('../data/review.html', import.meta.url));
const port = Number(process.env.PORT ?? 4173);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.png': 'image/png',
};

createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    // The data review page lives outside this folder. It must be served over HTTP,
    // because OpenStreetMap refuses tile requests from pages opened as files.
    const file =
      path === '/data/review.html'
        ? review
        : resolve(join(root, path === '/' ? 'index.html' : path.replace(/^\/design\//, '/')));
    const type = types[extname(file).toLowerCase()];
    if ((file !== review && !file.startsWith(root.endsWith(sep) ? root : root + sep)) || !type) throw new Error('not allowed');
    if (!(await stat(file)).isFile()) throw new Error('not a file');
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    createReadStream(file).pipe(res);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/`));
