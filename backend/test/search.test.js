import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createApp } from '../src/app.js';

const payments = [
  ['P0000001', 'A123', 100, '2026-12-28', '2026-12-28T09:00:00Z', 'CLEARING', 'FED', 'BOOK', 'INCOMING', 'USD', 'COMPLETE'],
  ['P0000002', 'A123', 250.5, '2026-12-30', '2026-12-29T10:00:00Z', 'FEEDER', 'BOOK', 'SEPA', 'OUTGOING', 'EUR', 'PENDING'],
  ['P0000003', 'A1234', 999.99, '2026-12-29', '2026-12-29T11:00:00Z', 'CLEARING', 'ACH', 'BOOK', 'INCOMING', 'USD', 'COMPLETE'],
  ['P0000004', 'B_77', 5000, '2026-12-31', '2026-12-30T12:00:00Z', 'FEEDER', 'BOOK', 'ACH', 'OUTGOING', 'USD', 'REJECTED'],
].map(([mid, accountId, amount, valueDate, createdAt, paymentSource, debitMop, creditMop, direction, currency, status]) => ({
  mid, accountId, amount, valueDate, createdAt, paymentSource, debitMop, creditMop, direction, currency, status,
}));

let server;
before(async () => {
  server = createApp(payments).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
});
after(() => server.close());

async function search(...pairs) {
  const url = `http://127.0.0.1:${server.address().port}/api/payments?${new URLSearchParams(pairs)}`;
  const response = await fetch(url);
  return { status: response.status, type: response.headers.get('content-type'), body: await response.json() };
}

// P0000003 becomes 3, to keep the expected results short.
const numbers = (body) => body.items.map((p) => Number(p.mid.slice(1)));

for (const [column, filter, expected] of [
  ['mid', 'eq:P0000003', [3]],
  ['mid', 'in:P0000001,P0000004', [1, 4]],
  ['accountId', 'eq:A123', [1, 2]],
  ['accountId', 'ne:A123', [3, 4]],
  ['accountId', 'contains:a12', [1, 2, 3]],
  ['accountId', 'in:A1234,B_77', [3, 4]],
  ['amount', 'eq:250.50', [2]],
  ['amount', 'gt:250.50', [3, 4]],
  ['amount', 'lte:250.50', [1, 2]],
  ['valueDate', 'lt:2026-12-30', [1, 3]],
  ['valueDate', 'lt:20261230', [1, 3]],
  ['valueDate', 'gte:2026-12-30', [2, 4]],
  ['createdAt', 'gte:2026-12-29T11:00:00Z', [3, 4]],
  ['createdAt', 'lt:2026-12-29T16:30:00+05:30', [1, 2]],
  ['paymentSource', 'eq:FEEDER', [2, 4]],
  ['debitMop', 'eq:BOOK', [2, 4]],
  ['creditMop', 'in:SEPA,ACH', [2, 4]],
  ['direction', 'eq:INCOMING', [1, 3]],
  ['direction', 'eq:outgoing', [2, 4]],
  ['currency', 'eq:EUR', [2]],
  ['status', 'eq:COMPLETE', [1, 3]],
]) {
  test(`filters ${column}=${filter}`, async () => {
    const { status, body } = await search([column, filter]);
    assert.equal(status, 200);
    assert.deepEqual(numbers(body).sort(), expected);
  });
}

test('returns an empty page, not an error, when no payment has the mid', async () => {
  const { status, body } = await search(['mid', 'eq:P9999999']);
  assert.equal(status, 200);
  assert.deepEqual(body, { items: [], page: 0, size: 20, totalItems: 0, totalPages: 0 });
});

test('combines filters with AND, including two on one column', async () => {
  const both = await search(['accountId', 'eq:A123'], ['valueDate', 'lt:20261230']);
  assert.deepEqual(numbers(both.body), [1]);
  const range = await search(['valueDate', 'gte:2026-12-29'], ['valueDate', 'lt:2026-12-31']);
  assert.deepEqual(numbers(range.body), [3, 2]);
});

test('returns every grid column', async () => {
  const { body } = await search(['accountId', 'eq:B_77']);
  assert.deepEqual(body.items, [payments[3]]);
});

test('sorts and pages', async () => {
  const { body } = await search(['sort', 'amount,desc'], ['size', '3'], ['page', '1']);
  assert.deepEqual(body, { items: [payments[0]], page: 1, size: 3, totalItems: 4, totalPages: 2 });
  const byDefault = await search();
  assert.deepEqual(numbers(byDefault.body), [4, 3, 2, 1]);
});

for (const [name, value, message] of [
  ['accountId', 'A123', /operator:value/],
  ['accountId', 'lt:A123', /unknown operator/],
  ['accountId', 'eq:', /operator:value/],
  ['amount', 'gt:lots', /not valid/],
  ['valueDate', 'lt:2026-02-30', /not valid/],
  ['createdAt', 'gt:2026-12-30', /not valid/],
  ['direction', 'eq:SIDEWAYS', /not valid/],
  ['colour', 'eq:red', /Unknown column/],
  ['constructor', 'eq:x', /Unknown column/],
  ['sort', 'amount,upwards', /sort must look like/],
  ['size', '5000', /size must be/],
  ['page', '-1', /page must be/],
]) {
  test(`rejects ${name}=${value}`, async () => {
    const { status, type, body } = await search([name, value]);
    assert.equal(status, 400);
    assert.match(type, /application\/problem\+json/);
    assert.match(body.detail, message);
  });
}
