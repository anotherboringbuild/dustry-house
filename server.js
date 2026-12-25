// Serves the static site in ./public. No packages needed.
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const ROOT = path.join(__dirname, 'public'), PORT = process.env.PORT || 3000;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.pdf': 'application/pdf' };
const zipped = new Map();

http.createServer((req, res) => {
  const fail = (code, text) => { res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end(text); };
  if (req.method !== 'GET' && req.method !== 'HEAD') return fail(405, 'Method not allowed');
  let p;
  try { p = decodeURIComponent(req.url.split('?')[0]); } catch { return fail(400, 'Bad address'); }
  if (p === '/model') { res.writeHead(301, { Location: '/model/' }); return res.end(); }
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT + path.sep) || p.includes('\0')) return fail(404, 'Page not found');
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return fail(404, 'Page not found');
    const ext = path.extname(file), tag = `"${st.size.toString(36)}-${st.mtimeMs.toString(36)}"`;
    const head = { 'Content-Type': TYPES[ext] || 'application/octet-stream', ETag: tag, 'Cache-Control': ext === '.jpg' ? 'public, max-age=86400' : 'no-cache', 'X-Content-Type-Options': 'nosniff' };
    if (req.headers['if-none-match'] === tag) { res.writeHead(304, head); return res.end(); }
    const text = ext in TYPES && ext !== '.jpg' && ext !== '.pdf';
    if (text) head.Vary = 'Accept-Encoding';
    if (text && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
      const send = buf => { res.writeHead(200, { ...head, 'Content-Encoding': 'gzip', 'Content-Length': buf.length }); res.end(req.method === 'HEAD' ? undefined : buf); };
      const hit = zipped.get(file);
      if (hit && hit.tag === tag) return send(hit.buf);
      return fs.readFile(file, (e, raw) => e ? fail(500, 'Could not read the file') : zlib.gzip(raw, (e2, buf) => { if (e2) return fail(500, 'Could not send the file'); zipped.set(file, { tag, buf }); send(buf); }));
    }
    res.writeHead(200, { ...head, 'Content-Length': st.size });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
  });
}).listen(PORT, '0.0.0.0', () => console.log(`Dustry house is on port ${PORT}`));
