const fs = require('fs');
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const csv = require('csv-parser');
const bcrypt = require('bcrypt');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Allow frontend to fetch /foodkeeper_products.csv
app.use(express.static(path.join(__dirname, 'public')));
// Fallback if foodkeeper_products.csv sits at project root:
app.get('/foodkeeper_products.csv', (req, res) => {
  res.sendFile(path.join(__dirname, 'foodkeeper_products.csv'));
});

// Open local test database file
const db = new sqlite3.Database('./database/savor-saver-database.sqlite', (err) => {
  if (err) console.error('Error opening database', err.message);
  else console.log('Connected to local SQLite test database.');
});

// Initialize Tables & Import CSV
db.serialize(() => {
  // Create Users table
   //dietary preferences is a placeholder for QnA
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    email TEXT UNIQUE,
    password_hash TEXT,
    dietary_preferences TEXT DEFAULT '{}'
  )`);

    // Create Pantry Items table, one row per item a user adds
  db.run(`CREATE TABLE IF NOT EXISTS pantry_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    product_id INTEGER REFERENCES products(id),
    name TEXT NOT NULL,
    storage TEXT NOT NULL DEFAULT 'fridge',
    added_on TEXT NOT NULL
  )`);

  //temporary demo user until login is connected
  db.run(`INSERT OR IGNORE INTO users (username, password_hash, dietary_preferences)
          VALUES ('demo', 'fake_hash', '{}')`);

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

    if (err) {
      console.error('Error counting products:', err.message);
      return startServer();
    }

    if (row.count === 0 || !row) {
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
            getValue(row, ['DOP_Freeze_Tips', 'dop freezer tips'])
          );
        })
        .on('end', () => {
          stmt.finalize();
          console.log('Products CSV import complete!');
          startServer();
        });
    } else {
      console.log(`Products already imported (${row.count} items found).`);
      startServer();
    }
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

  const sql = `SELECT * FROM products WHERE name LIKE ? OR keywords LIKE ?`;
  const searchTerm = `%${query || ''}%`;

  db.all(sql, [searchTerm, searchTerm], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const encodedRows = rows.map((row) => {
      const product = {
        id: row.id,
        name: row.name,
        subtitle: row.name_subtitle,
        category: row.category_name,
        keywords: row.keywords,
        storage: {}
      };

      // 1. Pantry Encoding & Tips (with DOP fallback)
      const pantryMin = row.pantry_min ?? row.dop_pantry_min;
      const pantryMax = row.pantry_max ?? row.dop_pantry_max;
      const pantryMetric = row.pantry_metric ?? row.dop_pantry_metric;
      const pantryTips = row.pantry_tips ?? row.dop_pantry_tips;

      if (
        pantryMin !== null ||
        pantryMax !== null ||
        pantryMetric !== null ||
        pantryTips !== null
      ) {
        product.storage.pantry = {
          min: pantryMin,
          max: pantryMax,
          metric: pantryMetric,
          tips: pantryTips
        };
      }

      // 2. Refrigerate Encoding & Tips (with DOP fallback)
      const fridgeMin = row.refrigerate_min ?? row.dop_refrigerate_min;
      const fridgeMax = row.refrigerate_max ?? row.dop_refrigerate_max;
      const fridgeMetric = row.refrigerate_metric ?? row.dop_refrigerate_metric;
      const fridgeTips = row.refrigerate_tips ?? row.dop_refrigerate_tips;

      if (
        fridgeMin !== null ||
        fridgeMax !== null ||
        fridgeMetric !== null ||
        fridgeTips !== null
      ) {
        product.storage.refrigerate = {
          min: fridgeMin,
          max: fridgeMax,
          metric: fridgeMetric,
          tips: fridgeTips
        };
      }

      // 3. Freezer Encoding & Tips (with DOP fallback)
      const freezerMin = row.freezer_min ?? row.dop_freezer_min;
      const freezerMax = row.freezer_max ?? row.dop_freezer_max;
      const freezerMetric = row.freezer_metric ?? row.dop_freezer_metric;
      const freezerTips = row.freezer_tips ?? row.dop_freezer_tips;

      if (
        freezerMin !== null ||
        freezerMax !== null ||
        freezerMetric !== null ||
        freezerTips !== null
      ) {
        product.storage.freezer = {
          min: freezerMin,
          max: freezerMax,
          metric: freezerMetric,
          tips: freezerTips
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

// Calculate Shelf life
function toDays(value, metric) {
  if (value == null) return null;
  const m = String(metric || '').toLowerCase();
  if (m.startsWith('day')) return value;
  if (m.startsWith('week')) return value * 7;
  if (m.startsWith('month')) return value * 30;
  if (m.startsWith('year')) return value * 365;
  return value;
}

// Get shelf life from products table (with DOP fallbacks)
function getShelfLifeForStorage(productRow, storage) {
  const s = (storage || 'fridge').toLowerCase();

  if (s === 'pantry') {
    const minVal = productRow.pantry_min ?? productRow.dop_pantry_min;
    const maxVal = productRow.pantry_max ?? productRow.dop_pantry_max;
    const metric = productRow.pantry_metric ?? productRow.dop_pantry_metric;
    return {
      minDays: toDays(minVal, metric),
      maxDays: toDays(maxVal, metric),
      unit: "days",
      tips: productRow.pantry_tips ?? productRow.dop_pantry_tips
    };
  }

  if (s === 'freezer' || s === 'freeze') {
    const minVal = productRow.freezer_min ?? productRow.dop_freezer_min;
    const maxVal = productRow.freezer_max ?? productRow.dop_freezer_max;
    const metric = productRow.freezer_metric ?? productRow.dop_freezer_metric;
    return {
      minDays: toDays(minVal, metric),
      maxDays: toDays(maxVal, metric),
      unit: "days",
      tips: productRow.freezer_tips ?? productRow.dop_freezer_tips
    };
  }

  // Default: fridge / refrigerate
  const minVal = productRow.refrigerate_min ?? productRow.dop_refrigerate_min;
  const maxVal = productRow.refrigerate_max ?? productRow.dop_refrigerate_max;
  const metric = productRow.refrigerate_metric ?? productRow.dop_refrigerate_metric;
  return {
    minDays: toDays(minVal, metric),
    maxDays: toDays(maxVal, metric),
    unit: "days",
    tips: productRow.refrigerate_tips ?? productRow.dop_refrigerate_tips
  };
}

// Add item to a user's pantry
app.post('/api/users/:username/pantry', (req, res) => {
  const { username } = req.params;
  const { name, addedOn, storage = 'fridge' } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Item name is required' });
  }

  const cleanName = name.trim();
  const dateAdded = addedOn || new Date().toISOString().slice(0, 10);

  // 1. Find user_id
  db.get(`SELECT id FROM users WHERE username = ?`, [username], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(404).json({ error: 'User not found' });

    // 2. Match ingredient in products table (prefer exact name match first)
    db.get(
      `SELECT id FROM products
       WHERE LOWER(TRIM(name)) LIKE LOWER(?) OR LOWER(keywords) LIKE LOWER(?)
       ORDER BY CASE WHEN LOWER(TRIM(name)) = LOWER(?) THEN 0 ELSE 1 END, id ASC
       LIMIT 1`,
      [`%${cleanName}%`, `%${cleanName}%`, cleanName],
      (prodErr, product) => {
        if (prodErr) return res.status(500).json({ error: prodErr.message });

        const productId = product ? product.id : null;

        // 3. Insert into pantry_items
        db.run(
          `INSERT INTO pantry_items (user_id, product_id, name, storage, added_on) VALUES (?, ?, ?, ?, ?)`,
          [user.id, productId, cleanName, storage, dateAdded],
          function (insertErr) {
            if (insertErr) return res.status(500).json({ error: insertErr.message });

            res.status(201).json({
              id: this.lastID,
              productId,
              name: cleanName,
              storage,
              addedOn: dateAdded
            });
          }
        );
      }
    );
  });
});

// Get a user's pantry items along with calculated shelf life
app.get('/api/users/:username/pantry', (req, res) => {
  const { username } = req.params;

  const sql = `
    SELECT
      pi.id,
      pi.name,
      pi.storage,
      pi.added_on,
      p.name AS product_name,
      p.pantry_min, p.pantry_max, p.pantry_metric, p.pantry_tips,
      p.dop_pantry_min, p.dop_pantry_max, p.dop_pantry_metric, p.dop_pantry_tips,
      p.refrigerate_min, p.refrigerate_max, p.refrigerate_metric, p.refrigerate_tips,
      p.dop_refrigerate_min, p.dop_refrigerate_max, p.dop_refrigerate_metric, p.dop_refrigerate_tips,
      p.freezer_min, p.freezer_max, p.freezer_metric, p.freezer_tips,
      p.dop_freezer_min, p.dop_freezer_max, p.dop_freezer_metric, p.dop_freezer_tips
    FROM pantry_items pi
    JOIN users u ON pi.user_id = u.id
    LEFT JOIN products p ON pi.product_id = p.id
    WHERE u.username = ?
    ORDER BY pi.id DESC
  `;

  db.all(sql, [username], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const now = new Date();
    const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

    const items = rows.map((row) => {
      const shelfLife = getShelfLifeForStorage(row, row.storage);

      let daysElapsed = null;
      if (row.added_on) {
        const addedDate = new Date(`${row.added_on}T00:00:00Z`);
        if (!Number.isNaN(addedDate.getTime())) {
          daysElapsed = Math.max(
            0,
            Math.floor((todayUtc - addedDate.getTime()) / (1000 * 60 * 60 * 24))
          );
        }
      }

      let status = 'Unknown';
      if (daysElapsed !== null && shelfLife.maxDays !== null) {
        if (daysElapsed > shelfLife.maxDays) {
          status = 'Past Typical Window';
        } else if (shelfLife.minDays !== null && daysElapsed >= shelfLife.minDays) {
          status = 'Use Soon';
        } else {
          status = 'Fresh';
        }
      } else if (daysElapsed !== null && shelfLife.minDays !== null) {
        status = daysElapsed >= shelfLife.minDays ? 'Use Soon' : 'Fresh';
      }

      return {
        id: row.id,
        name: row.name,
        storage: row.storage,
        addedOn: row.added_on,
        daysElapsed,
        shelfLife,
        status
      };
    });

    res.json({
      username,
      count: items.length,
      items
    });
  });
});

function startServer() {
  app.listen(PORT, () => {
    console.log(`Server running live at http://localhost:${PORT}`);
  });
}
