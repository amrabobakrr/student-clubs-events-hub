import fs from 'node:fs';
import path from 'node:path';

const source = path.resolve('client/dist');
const destination = path.resolve('public');

if (!fs.existsSync(path.join(source, 'index.html'))) {
  throw new Error('Build the Vite client before preparing Vercel static assets.');
}

fs.rmSync(destination, { recursive: true, force: true });
fs.cpSync(source, destination, { recursive: true });
