import test from 'node:test';
import assert from 'node:assert/strict';
import pkg from '../server.js';
import pkg_db from '../database/database.js'

const { addPantryItem, deletePantryItem, getPantryItems } = pkg;
const { setDb } = pkg_db

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('adds a pantry item for an existing user', async () => {
  setDb ({
    async execute({ sql }) {
      if (sql.includes('FROM users')) {
        return { rows: [{ id: 1 }] };
      }
      if (sql.includes('FROM products')) {
        return { rows: [{ id: 10 }] };
      }
      if (sql.includes('INSERT INTO pantry_items')) {
        return { lastInsertRowid: 55 };
      }
      return { rows: [] };
    },
  });

  const req = {
    params: { username: 'dummy' },
    body: { name: 'Milk', addedOn: '2026-12-03', storage: 'fridge' },
  };
  const res = createMockRes();

  await addPantryItem(req, res);

  assert.equal(res.statusCode, 201);
  assert.deepEqual(res.body, {
    id: 55,
    productId: 10,
    name: 'Milk',
    storage: 'fridge',
    addedOn: '2026-12-03',
  });
});


test('gets pantry items with calculated daysElapsed and status', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-03T12:00:00Z') });

  setDb({
    async execute() {
      return {
        rows: [
          {
            id: '55',
            name: 'Milk',
            storage: 'fridge',
            added_on: '2026-11-30',
            product_name: 'Whole Milk',
            refrigerate_min: 3,
            refrigerate_max: 7,
            refrigerate_metric: 'days',
            refrigerate_tips: 'Keep chilled',
          },
        ],
      };
    },
  });

  const req = { params: { username: 'dummy' } };
  const res = createMockRes();

  await getPantryItems(req, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, {
    username: 'dummy',
    count: 1,
    items: [
      {
        id: 55,
        name: 'Milk',
        storage: 'fridge',
        addedOn: '2026-11-30',
        daysElapsed: 3,
        shelfLife: {
          minDays: 3,
          maxDays: 7,
          unit: 'days',
          tips: 'Keep chilled',
        },
        status: 'Use Soon',
      },
    ],
  });
});


test('removes a pantry item for an existing user', async () => {
  setDb({
    async execute({ sql }) {
      if (sql.includes('FROM users')) {
        return { rows: [{ id: 1 }] };
      }
      if (sql.includes('DELETE FROM pantry_items')) {
        return { rowsAffected: 1 };
      }
      return { rows: [] };
    },
  });

  const req = {
    params: { username: 'dummy', itemId: '55' },
  };
  const res = createMockRes();

  await deletePantryItem(req, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, {
    deleted: true,
    id: 55,
  });
});