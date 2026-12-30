import express from 'express';
import { InvalidSearch, searchPayments } from './search.js';

export function createApp(payments) {
  const app = express();

  app.get('/api/payments', (req, res) => {
    res.json(searchPayments(payments, req.query));
  });

  app.use((err, req, res, next) => {
    if (!(err instanceof InvalidSearch)) return next(err);
    res
      .status(400)
      .type('application/problem+json')
      .send(JSON.stringify({ title: 'Bad Request', status: 400, detail: err.message }));
  });

  return app;
}
