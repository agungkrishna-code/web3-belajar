import { once } from 'node:events';
import http from 'node:http';
import sirv from 'sirv';

export async function startPreview() {
  const root = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');
  if (!/^\/(?:[\w-]+\/)*$/.test(root)) throw new Error(`BASE_PATH tidak valid: ${root}`);
  const assets = sirv('dist', { brotli: true, etag: true });
  const server = http.createServer((request, response) => {
    if (!request.url.startsWith(root)) {
      response.writeHead(404).end();
      return;
    }
    request.url = '/' + request.url.slice(root.length);
    response.setHeader('Cache-Control', 'no-cache');
    assets(request, response);
  });
  server.listen(Number(process.env.PORT || 4334), '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}${root}`;
  console.log(base);
  return { server, base };
}

if (import.meta.main) await startPreview();
