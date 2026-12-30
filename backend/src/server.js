import { readFileSync } from 'node:fs';
import { createApp } from './app.js';

const payments = JSON.parse(readFileSync(new URL('../data/payments.json', import.meta.url), 'utf8'));
const port = process.env.PORT ?? 8080;

createApp(payments).listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log(`Payments API: http://localhost:${port}/api/payments`);
});
