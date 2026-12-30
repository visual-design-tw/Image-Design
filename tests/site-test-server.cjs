const { createServer } = require('node:http');
const { createReadStream } = require('node:fs');
const path = require('node:path');

function createSiteServer(handler) {
  return createServer((req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const art = pathname.match(/\/(assets\/fusion\/(?:(?:FUSION_Lockup|FUSION_Evolution|FUSION_KeyVisual|mark)\.svg|(?:motion|workspace|transfer)\.js|transfer\.css))$/);
    if (!art && !pathname.endsWith('/workspace.css')) return handler(req, res);
    const stream = createReadStream(path.resolve(__dirname, '..', art ? art[1] : 'workspace.css'));
    stream.once('open', () => {
      const mime = pathname.endsWith('.js') ? 'text/javascript' : pathname.endsWith('.css') ? 'text/css' : 'image/svg+xml';
      res.writeHead(200, { 'Content-Type': art ? mime : 'text/css; charset=utf-8' });
      stream.pipe(res);
    });
    stream.once('error', () => res.writeHead(500).end(art ? 'Missing FUSION artwork' : 'Run npm run build:css'));
  });
}

module.exports = { createSiteServer };
