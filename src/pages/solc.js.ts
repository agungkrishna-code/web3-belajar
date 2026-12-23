import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

// In a browser soljson defines Module, but only its Node branch exports it.
export async function GET() {
  const path = createRequire(import.meta.url).resolve('solc/soljson.js');
  const source = await readFile(path, 'utf8');
  return new Response(`${source}\nexport default Module;\n`, {
    headers: { 'Content-Type': 'text/javascript; charset=utf-8' },
  });
}
