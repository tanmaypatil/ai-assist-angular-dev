// Payment search: turns URL query parameters into filters, sorting and paging.
// A filter is written column=operator:value, for example valueDate=lt:2026-12-30.

export class InvalidSearch extends Error {}

const OPERATORS = {
  eq: (cell, [value]) => cell === value,
  ne: (cell, [value]) => cell !== value,
  lt: (cell, [value]) => cell < value,
  lte: (cell, [value]) => cell <= value,
  gt: (cell, [value]) => cell > value,
  gte: (cell, [value]) => cell >= value,
  in: (cell, values) => values.includes(cell),
  contains: (cell, [value]) => cell.toLowerCase().includes(value.toLowerCase()),
};

// Each column type has its operators and a parser. A parser returns undefined for a bad value.
// The same parser reads the filter and the stored cell, so the two always compare like with like.
const TEXT = {
  operators: ['eq', 'ne', 'contains', 'in'],
  expected: 'text',
  parse: (text) => text,
};
const NUMBER = {
  operators: ['eq', 'ne', 'lt', 'lte', 'gt', 'gte'],
  expected: 'a number such as 1500.50',
  parse: (text) => (/^-?\d+(\.\d+)?$/.test(text) ? Number(text) : undefined),
};
const DATE = {
  operators: NUMBER.operators,
  expected: 'a date such as 2026-12-30 or 20261230',
  parse: parseDate,
};
const DATE_TIME = {
  operators: NUMBER.operators,
  expected: 'an ISO date-time with zone such as 2026-12-30T10:15:00Z',
  parse: parseDateTime,
};
const DIRECTION = {
  operators: ['eq', 'ne', 'in'],
  expected: 'INCOMING or OUTGOING',
  parse: (text) => ['INCOMING', 'OUTGOING'].find((d) => d === text.toUpperCase()),
};

const COLUMNS = {
  mid: TEXT,
  accountId: TEXT,
  amount: NUMBER,
  currency: TEXT,
  valueDate: DATE,
  createdAt: DATE_TIME,
  paymentSource: TEXT,
  debitMop: TEXT,
  creditMop: TEXT,
  direction: DIRECTION,
  status: TEXT,
};

const MAX_SIZE = 200;

export function searchPayments(payments, query) {
  const { page = '0', size = '20', sort = 'createdAt,desc', ...columnFilters } = query;
  const pageNumber = parseWholeNumber('page', page, 0, Number.MAX_SAFE_INTEGER);
  const pageSize = parseWholeNumber('size', size, 1, MAX_SIZE);
  const compare = parseSort(sort);

  // A parameter sent twice arrives as an array, which is how a range such as gte + lt is built.
  const filters = Object.entries(columnFilters).flatMap(([name, texts]) =>
    [texts].flat().map((text) => parseFilter(name, text)),
  );

  const matches = payments
    .filter((payment) => filters.every((passes) => passes(payment)))
    .sort(compare);
  const start = pageNumber * pageSize;
  return {
    items: matches.slice(start, start + pageSize),
    page: pageNumber,
    size: pageSize,
    totalItems: matches.length,
    totalPages: Math.ceil(matches.length / pageSize),
  };
}

function parseFilter(name, text) {
  const column = findColumn(name);
  const colon = text.indexOf(':');
  const operator = text.slice(0, colon);
  const value = text.slice(colon + 1).trim();
  const operators = column.operators.join(', ');
  if (colon < 1 || value === '') {
    throw new InvalidSearch(`${name}: '${text}' must look like operator:value. Operators: ${operators}`);
  }
  if (!column.operators.includes(operator)) {
    throw new InvalidSearch(`${name}: unknown operator '${operator}'. Use one of: ${operators}`);
  }
  const values = (operator === 'in' ? value.split(',') : [value]).map((part) => {
    const parsed = column.parse(part.trim());
    if (parsed === undefined || parsed === '') {
      throw new InvalidSearch(`${name}: '${part}' is not valid. Expected ${column.expected}`);
    }
    return parsed;
  });
  return (payment) => OPERATORS[operator](cell(payment, name), values);
}

function parseSort(sort) {
  const [name, direction = 'asc', ...rest] = String(sort).split(',');
  if (rest.length > 0 || !['asc', 'desc'].includes(direction)) {
    throw new InvalidSearch('sort must look like column,asc or column,desc');
  }
  findColumn(name);
  const sign = direction === 'asc' ? 1 : -1;
  return (a, b) => {
    const [x, y] = [cell(a, name), cell(b, name)];
    // The mid breaks ties, so rows keep the same order from page to page.
    if (x !== y) return x < y ? -sign : sign;
    return a.mid < b.mid ? -1 : 1;
  };
}

function findColumn(name) {
  if (!Object.hasOwn(COLUMNS, name)) throw new InvalidSearch(`Unknown column '${name}'`);
  return COLUMNS[name];
}

function cell(payment, name) {
  return COLUMNS[name].parse(String(payment[name]));
}

function parseWholeNumber(name, text, min, max) {
  const number = /^\d+$/.test(text) ? Number(text) : NaN;
  if (!(number >= min && number <= max)) {
    throw new InvalidSearch(`${name} must be a whole number from ${min} to ${max}`);
  }
  return number;
}

// Returns yyyy-mm-dd, which sorts correctly as plain text.
function parseDate(text) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text) ?? /^(\d{4})(\d{2})(\d{2})$/.exec(text);
  if (!match) return undefined;
  const iso = match.slice(1).join('-');
  const date = new Date(`${iso}T00:00:00Z`);
  // The round trip rejects days that do not exist, such as 30 February.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso) ? iso : undefined;
}

// Returns milliseconds since 1970, so times in different zones compare correctly.
function parseDateTime(text) {
  const match = /^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/.exec(text);
  if (!match || parseDate(match[1]) === undefined) return undefined;
  const time = Date.parse(text);
  return Number.isNaN(time) ? undefined : time;
}
