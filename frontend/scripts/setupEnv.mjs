import fs from 'node:fs';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
const destination = fileURLToPath(new URL('../.env.development.local', import.meta.url));
if (process.env.NODE_ENV !== 'production' && process.env.RENDER !== 'true') {
  try {
    fs.writeFileSync(destination, '# Local Vite only; excluded from production builds.\nVITE_API_URL=http://localhost:5000/api\n', { flag: 'wx' });
    console.log('Created .env.development.local: frontend connects to http://localhost:5000/api.');
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    console.log('Existing frontend local environment preserved.');
  }
}
