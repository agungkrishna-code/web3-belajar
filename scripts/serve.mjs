import http from 'node:http';
import sirv from 'sirv';

const root = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');
const assets = sirv('dist', { brotli: true, etag: true });
const port = Number(process.env.PORT || 4334);
http
  .createServer((request, response) => {
    if (!request.url.startsWith(root)) {
      response.writeHead(404).end();
      return;
    }
    request.url = '/' + request.url.slice(root.length);
    response.setHeader('Cache-Control', 'no-cache');
    assets(request, response);
  })
  .listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port + root));
