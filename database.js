const fs = require('fs');
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const csv = require('csv-parser');
const bcrypt = require('bcrypt');

const app = express();
const PORT = 3000;

app.use(express.json());

// Open local test database file
const db = new sqlite3.Database('./test_database.sqlite', (err) => {
  if (err) console.error('Error opening database', err.message);
  else console.log('Connected to local SQLite test database.');
});

// Initialize Tables & Import CSV
db.serialize(() => {
  // Create Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password_hash TEXT,
    dietary_preferences TEXT
  )`);

  // Create Products table with your full schema
  db.run(`CREATE TABLE IF NOT EXISTS products (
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
  )`, () => {
    checkAndImportCSV();
  });
});

function checkAndImportCSV() {
  db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
    if (row.count === 0) {
      console.log('Importing foodkeeper_products.csv into SQLite...');

      const stmt = db.prepare(`INSERT INTO products (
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
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

      let isFirstRow = true;

      // Helper function to safely find values regardless of CSV header casing or spacing
      function getValue(row, possibleNames) {
        for (const name of possibleNames) {
          const cleanName = name.toLowerCase().replace(/[\s_]/g, '');
          for (const key of Object.keys(row)) {
            const cleanKey = key.toLowerCase().replace(/[\s_]/g, '');
            if (cleanKey === cleanName) {
              const val = row[key];
              return (val !== undefined && val !== '') ? val : null;
            }
          }
        }
        return null;
      }

      fs.createReadStream('foodkeeper_products.csv')
        .pipe(csv())
        .on('data', (row) => {
          if (isFirstRow) {
            console.log('--- DETECTED CSV HEADERS/KEYS ---');
            console.log(Object.keys(row));
            isFirstRow = false;
          }

          stmt.run(
            getValue(row, ['ID', 'id']),
            getValue(row, ['Name', 'name']),
            getValue(row, ['Name_subtitle', 'name subtitle', 'subtitle']),
            getValue(row, ['Category_ID', 'category id']),
            getValue(row, ['Category_Name', 'category name']),
            getValue(row, ['Subcategory_name', 'subcategory name']),
            getValue(row, ['Keywords', 'keywords']),
            getValue(row, ['Pantry_min', 'pantry min']),
            getValue(row, ['Pantry_max', 'pantry max']),
            getValue(row, ['Pantry_metric', 'pantry metric']),
            getValue(row, ['Pantry_tips', 'pantry tips']),
            getValue(row, ['DOP_pantry_min', 'dop pantry min']),
            getValue(row, ['DOP_pantry_max', 'dop pantry max']),
            getValue(row, ['DOP_pantry_metric', 'dop pantry metric']),
            getValue(row, ['DOP_pantry_tips', 'dop pantry tips']),
            getValue(row, ['Pantry_after_opening_min', 'pantry after opening min']),
            getValue(row, ['Pantry_after_opening_max', 'pantry after opening max']),
            getValue(row, ['Pantry_after_opening_metric', 'pantry after opening metric']),
            getValue(row, ['Refrigerate_min', 'refrigerate min']),
            getValue(row, ['Refrigerate_max', 'refrigerate max']),
            getValue(row, ['Refrigerate_metric', 'refrigerate metric']),
            getValue(row, ['Refrigerate_tips', 'refrigerate tips']),
            getValue(row, ['DOP_refrigerate_min', 'dop refrigerate min']),
            getValue(row, ['DOP_refrigerate_max', 'dop refrigerate max']),
            getValue(row, ['DOP_refrigerate_metric', 'dop refrigerate metric']),
            getValue(row, ['DOP_refrigerate_tips', 'dop refrigerate tips']),
            getValue(row, ['Refrigerate_after_opening_min', 'refrigerate after opening min']),
            getValue(row, ['Refrigerate_after_opening_max', 'refrigerate after opening max']),
            getValue(row, ['Refrigerate_after_opening_metric', 'refrigerate after opening metric']),
            getValue(row, ['Refrigerate_after_thawing_min', 'refrigerate after thawing min']),
            getValue(row, ['Refrigerate_after_thawing_max', 'refrigerate after thawing max']),
            getValue(row, ['Refrigerate_after_thawing_metric', 'refrigerate after thawing metric']),
            getValue(row, ['Freezer_min', 'freezer min']),
            getValue(row, ['Freezer_max', 'freezer max']),
            getValue(row, ['Freezer_metric', 'freezer metric']),
            getValue(row, ['Freezer_tips', 'freezer tips']),
            getValue(row, ['DOP_freezer_min', 'dop freezer min']),
            getValue(row, ['DOP_freezer_max', 'dop freezer max']),
            getValue(row, ['DOP_freezer_metric', 'dop freezer metric']),
            getValue(row, ['DOP_freezer_tips', 'dop freezer tips'])
          );
        })
        .on('end', () => {
          stmt.finalize();
          console.log('Products CSV import complete!');
          seedDummyUsers();
        });
    } else {
      console.log(`Products already imported (${row.count} items found).`);
      seedDummyUsers();
    }
  });
}

async function seedDummyUsers() {
  const hashedPassword = await bcrypt.hash('password123', 10);
  const dummyUsers = [
    { username: 'vegan_alice', prefs: JSON.stringify({ diet: 'vegan', allergies: ['nuts'] }) },
    { username: 'keto_bob', prefs: JSON.stringify({ diet: 'keto', allergies: [] }) }
  ];

  const stmt = db.prepare(`INSERT OR IGNORE INTO users (username, password_hash, dietary_preferences) VALUES (?, ?, ?)`);
  dummyUsers.forEach(user => stmt.run(user.username, hashedPassword, user.prefs));
  stmt.finalize(() => {
    console.log('Dummy test users seeded successfully!');
    startServer();
  });
}

// Root Welcome Route
app.get('/', (req, res) => {
  res.json({
    project: "Savor&Saver API",
    status: "Online & Connected to Local SQLite",
    endpoints: {
      searchProducts: "/api/products/search?query=your_ingredient"
    }
  });
});

// Search Products Route
app.get('/api/products/search', (req, res) => {
  const { query } = req.query; // e.g. /api/products/search?query=milk

  let sql = `SELECT * FROM products WHERE name LIKE ? OR keywords LIKE ?`;
  let searchTerm = `%${query || ''}%`;

  db.all(sql, [searchTerm, searchTerm], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    // Process and encode results based on your team's plan
            const encodedRows = rows.map(row => {
              const product = {
                id: row.id,
                name: row.name,
                subtitle: row.name_subtitle,
                category: row.category_name,
                keywords: row.keywords,
                storage: {}
              };

              // 1. Pantry Encoding & Tips
              if (row.pantry_min !== null || row.pantry_tips !== null) {
                product.storage.pantry = {
                  min: row.pantry_min,
                  max: row.pantry_max,
                  metric: row.pantry_metric,
                  tips: row.pantry_tips
                };
              }

              // 2. Refrigerate Encoding & Tips
              if (row.refrigerate_min !== null || row.refrigerate_tips !== null) {
                product.storage.refrigerate = {
                  min: row.refrigerate_min,
                  max: row.refrigerate_max,
                  metric: row.refrigerate_metric,
                  tips: row.refrigerate_tips
                };
              }

              // 3. Freezer Encoding & Tips
              if (row.freezer_min !== null || row.freezer_tips !== null) {
                product.storage.freezer = {
                  min: row.freezer_min,
                  max: row.freezer_max,
                  metric: row.freezer_metric,
                  tips: row.freezer_tips
                };
              }

              return product;
            });

    res.json({
      count: encodedRows.length,
      query: query || 'all',
      results: encodedRows
    });
  });
});

function startServer() {
  app.listen(PORT, () => {
    console.log(`Server running live at http://localhost:${PORT}`);
  });
}
