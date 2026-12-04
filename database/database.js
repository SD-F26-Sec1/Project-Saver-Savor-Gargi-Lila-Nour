const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');
const { createClient } = require('@libsql/client');

let db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

function getValue(row, possibleNames) {
  for (const name of possibleNames) {
    const cleanName = name.toLowerCase().replace(/[\s_]/g, '');
    for (const key of Object.keys(row)) {
      const cleanKey = key.toLowerCase().replace(/[\s_]/g, '');
      if (cleanKey === cleanName) {
        const val = row[key];
        return val !== undefined && val !== '' ? val : null;
      }
    }
  }
  return null;
}

async function initializeDatabase(onReady) {
  try {
    // 1. Create Users table
    await db.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        email TEXT UNIQUE,
        password_hash TEXT,
        dietary_preferences TEXT DEFAULT '{}',
        favorites TEXT DEFAULT '[]'
      )
    `);

    // Add favorites column if migrating an older users table
    try {
      await db.execute(`ALTER TABLE users ADD COLUMN favorites TEXT DEFAULT '[]'`);
    } catch (err) {
      if (!err.message.includes('duplicate column name')) {
        console.error('Failed to add favorites column:', err.message);
      }
    }

    // 2. Create Products table first (pantry_items references products(id))
    await db.execute(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, name_subtitle TEXT, category_id INTEGER, category_name TEXT,
        subcategory_name TEXT, keywords TEXT, pantry_min INTEGER, pantry_max INTEGER, pantry_metric TEXT,
        pantry_tips TEXT, dop_pantry_min INTEGER, dop_pantry_max INTEGER, dop_pantry_metric TEXT,
        dop_pantry_tips TEXT, pantry_after_opening_min INTEGER, pantry_after_opening_max INTEGER,
        pantry_after_opening_metric TEXT, refrigerate_min INTEGER, refrigerate_max INTEGER,
        refrigerate_metric TEXT, refrigerate_tips TEXT, dop_refrigerate_min INTEGER, dop_refrigerate_max INTEGER,
        dop_refrigerate_metric TEXT, dop_refrigerate_tips TEXT, refrigerate_after_opening_min INTEGER,
        refrigerate_after_opening_max INTEGER, refrigerate_after_opening_metric TEXT, refrigerate_after_thawing_min INTEGER,
        refrigerate_after_thawing_max INTEGER, refrigerate_after_thawing_metric TEXT, freezer_min INTEGER,
        freezer_max INTEGER, freezer_metric TEXT, freezer_tips TEXT, dop_freezer_min INTEGER,
        dop_freezer_max INTEGER, dop_freezer_metric TEXT, dop_freezer_tips TEXT
      )
    `);

    // 3. Create Pantry Items table
    await db.execute(`
      CREATE TABLE IF NOT EXISTS pantry_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL REFERENCES users(id),
        product_id INTEGER REFERENCES products(id),
        name TEXT NOT NULL,
        storage TEXT NOT NULL DEFAULT 'fridge',
        added_on TEXT NOT NULL
      )
    `);

    // 4. Temporary demo user
    await db.execute(`
      INSERT OR IGNORE INTO users (username, password_hash, dietary_preferences)
      VALUES ('demo', 'fake_hash', '{}')
    `);

    // 5. Check and seed products from CSV
    await checkAndImportCSV();

    if (onReady) onReady();
  } catch (err) {
    console.error('Database initialization error:', err);
    throw err;
  }
}

async function checkAndImportCSV() {
  const res = await db.execute('SELECT COUNT(*) as count FROM products');
  const count = Number(res.rows[0]?.count ?? 0);

  if (count > 0) {
    console.log(`Products already imported (${count} items found).`);
    return;
  }

  console.log('Importing foodkeeper_products.csv into Turso...');

  const csvPath = path.join(__dirname, '..', 'foodkeeper_products.csv');
  // Fallback if database.js is in the same root directory as foodkeeper_products.csv
  const resolvedCsvPath = fs.existsSync(csvPath)
    ? csvPath
    : path.join(__dirname, 'foodkeeper_products.csv');

  const insertSql = `INSERT INTO products (
    id, name, name_subtitle, category_id, category_name, subcategory_name, keywords,
    pantry_min, pantry_max, pantry_metric, pantry_tips,
    dop_pantry_min, dop_pantry_max, dop_pantry_metric, dop_pantry_tips,
    pantry_after_opening_min, pantry_after_opening_max, pantry_after_opening_metric,
    refrigerate_min, refrigerate_max, refrigerate_metric, refrigerate_tips,
    dop_refrigerate_min, dop_refrigerate_max, dop_refrigerate_metric, dop_refrigerate_tips,
    refrigerate_after_opening_min, refrigerate_after_opening_max, refrigerate_after_opening_metric,
    refrigerate_after_thawing_min, refrigerate_after_thawing_max, refrigerate_after_thawing_metric,
    freezer_min, freezer_max, freezer_metric, freezer_tips,
    dop_freezer_min, dop_freezer_max, dop_freezer_metric, dop_freezer_tips
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  const statements = await new Promise((resolve, reject) => {
    const batch = [];
    fs.createReadStream(resolvedCsvPath)
      .pipe(csv())
      .on('data', (row) => {
        batch.push({
          sql: insertSql,
          args: [
            getValue(row, ['ID', 'id']),
            getValue(row, ['Name', 'name']),
            getValue(row, ['Name_subtitle', 'name subtitle', 'subtitle']),
            getValue(row, ['Category_ID', 'category id']),
            getValue(row, ['Category_Name', 'category name']),
            getValue(row, ['Subcategory_Name', 'subcategory name']),
            getValue(row, ['Keywords', 'keywords']),
            getValue(row, ['Pantry_Min', 'pantry min']),
            getValue(row, ['Pantry_Max', 'pantry max']),
            getValue(row, ['Pantry_Metric', 'pantry metric']),
            getValue(row, ['Pantry_tips', 'pantry tips']),
            getValue(row, ['DOP_Pantry_Min', 'dop pantry min']),
            getValue(row, ['DOP_Pantry_Max', 'dop pantry max']),
            getValue(row, ['DOP_Pantry_Metric', 'dop pantry metric']),
            getValue(row, ['DOP_Pantry_tips', 'dop pantry tips']),
            getValue(row, ['Pantry_After_Opening_Min', 'pantry after opening min']),
            getValue(row, ['Pantry_After_Opening_Max', 'pantry after opening max']),
            getValue(row, ['Pantry_After_Opening_Metric', 'pantry after opening metric']),
            getValue(row, ['Refrigerate_Min', 'refrigerate min']),
            getValue(row, ['Refrigerate_Max', 'refrigerate max']),
            getValue(row, ['Refrigerate_Metric', 'refrigerate metric']),
            getValue(row, ['Refrigerate_tips', 'refrigerate tips']),
            getValue(row, ['DOP_Refrigerate_Min', 'dop refrigerate min']),
            getValue(row, ['DOP_Refrigerate_Max', 'dop refrigerate max']),
            getValue(row, ['DOP_Refrigerate_Metric', 'dop refrigerate metric']),
            getValue(row, ['DOP_Refrigerate_tips', 'dop refrigerate tips']),
            getValue(row, ['Refrigerate_After_Opening_Min', 'refrigerate after opening min']),
            getValue(row, ['Refrigerate_After_Opening_Max', 'refrigerate after opening max']),
            getValue(row, ['Refrigerate_After_Opening_Metric', 'refrigerate after opening metric']),
            getValue(row, ['Refrigerate_After_Thawing_Min', 'refrigerate after thawing min']),
            getValue(row, ['Refrigerate_After_Thawing_Max', 'refrigerate after thawing max']),
            getValue(row, ['Refrigerate_After_Thawing_Metric', 'refrigerate after thawing metric']),
            getValue(row, ['Freeze_Min', 'freezer min']),
            getValue(row, ['Freeze_Max', 'freezer max']),
            getValue(row, ['Freeze_Metric', 'freezer metric']),
            getValue(row, ['Freeze_Tips', 'freezer tips']),
            getValue(row, ['DOP_Freeze_Min', 'dop freezer min']),
            getValue(row, ['DOP_Freeze_Max', 'dop freezer max']),
            getValue(row, ['DOP_Freeze_Metric', 'dop freezer metric']),
            getValue(row, ['DOP_Freeze_Tips', 'dop freezer tips']),
          ],
        });
      })
      .on('end', () => resolve(batch))
      .on('error', reject);
  });

  if (statements.length > 0) {
    await db.batch(statements, 'write');
  }
  console.log(`Products CSV import complete! (${statements.length} rows inserted)`);
}

// ==================== ADDITIONS FOR UNIT TESTS ====================

function setDb(mockDb) {
  db = mockDb;
}

module.exports = {
  get db() {
    return db;
  },
  initializeDatabase,
  setDb,
};
