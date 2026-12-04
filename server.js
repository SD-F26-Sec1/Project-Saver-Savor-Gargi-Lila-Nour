const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });
const express = require('express');
const bcrypt = require('bcrypt');
const cors = require('cors');
const path = require('path');
const database = require('./database/database');
const { initializeDatabase } = database;

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/foodkeeper_products.csv', (req, res) => {
  res.sendFile(path.join(__dirname, 'foodkeeper_products.csv'));
});

// Root Welcome Route
app.get('/', (req, res) => {
  res.json({
    project: 'Savor&Saver API',
    status: 'Online & Connected to Turso',
    endpoints: {
      register: 'POST /api/register',
      login: 'POST /api/login',
      preferences: 'PUT /api/users/:username/preferences',
      searchProducts: 'GET /api/products/search?query=your_ingredient',
      pantry: 'GET /api/users/:username/pantry',
    },
  });
});

// ==================== AUTH & PREFERENCES ====================

app.post('/api/register', async (req, res) => {
  const username = (req.body.username || req.body.name || '').trim();
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || '';

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Username, email, and password are required.' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await database.db.execute({
      sql: `INSERT INTO users (username, email, password_hash, dietary_preferences) VALUES (?, ?, ?, '{}')`,
      args: [username, email, hashedPassword],
    });

    return res.status(201).json({
      message: 'User registered successfully!',
      user: { id: Number(result.lastInsertRowid), username, email },
    });
  } catch (err) {
    if (err.message && err.message.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ error: 'Registration failed: Username or Email may already exist.' });
    }
    return res.status(500).json({ error: 'Server error' });
  }
});

// Login Endpoint
app.post('/api/login', async (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || '';

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const result = await database.db.execute({
      sql: `SELECT id, username, email, password_hash FROM users WHERE LOWER(email) = ?`,
      args: [email],
    });
    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({ error: 'User not found. Please register first.' });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (match) {
      return res.json({
        message: `Welcome back, ${user.username}! Login successful.`,
        user: { id: Number(user.id), username: user.username, email: user.email },
      });
    }
    return res.status(401).json({ error: 'Incorrect password.' });
  } catch (error) {
    return res.status(500).json({ error: 'Server error' });
  }
});

//  PREFERENCES
app.put('/api/users/:username/preferences', async (req, res) => {
  const { username } = req.params;
  const preferences = req.body.dietary_preferences ?? req.body;

  if (!preferences || typeof preferences !== 'object' || Array.isArray(preferences)) {
    return res.status(400).json({ error: 'Preferences must be an object.' });
  }

  try {
    const result = await database.db.execute({
      sql: `UPDATE users SET dietary_preferences = ? WHERE username = ?`,
      args: [JSON.stringify(preferences), username],
    });

    if (result.rowsAffected === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    return res.json({
      message: 'Preferences saved.',
      username,
      dietary_preferences: preferences,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/api/users/:username/preferences', async (req, res) => {
  const { username } = req.params;

  try {
    const result = await database.db.execute({
      sql: `SELECT username, dietary_preferences FROM users WHERE username = ?`,
      args: [username],
    });
    const row = result.rows[0];

    if (!row) {
      return res.status(404).json({ error: 'User not found.' });
    }

    let parsed = {};
    try {
      parsed = JSON.parse(row.dietary_preferences || '{}');
    } catch {
      parsed = {};
    }

    return res.json({
      username: row.username,
      dietary_preferences: parsed,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ==================== FAVORITES ====================

function parseFavorites(raw) {
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

app.get('/api/users/:username/favorites', async (req, res) => {
  const { username } = req.params;
  try {
    const result = await database.db.execute({
      sql: 'SELECT favorites FROM users WHERE username = ?',
      args: [username],
    });
    const row = result.rows[0];
    if (!row) return res.status(404).json({ error: 'User not found' });
    return res.json(parseFavorites(row.favorites));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/users/:username/favorites', async (req, res) => {
  const { username } = req.params;
  const { id, title, sourceUrl, image } = req.body;

  if (!sourceUrl && !id) {
    return res.status(400).json({ error: 'Recipe id or sourceUrl is required' });
  }

  try {
    const result = await database.db.execute({
      sql: 'SELECT favorites FROM users WHERE username = ?',
      args: [username],
    });
    const row = result.rows[0];
    if (!row) return res.status(404).json({ error: 'User not found' });

    const current = parseFavorites(row.favorites);
    const exists = current.some(
      (item) =>
        (id && String(item.id) === String(id)) ||
        (sourceUrl && item.sourceUrl === sourceUrl)
    );

    if (exists) {
      return res.status(200).json(current);
    }

    const updated = [
      ...current,
      {
        id: id ?? Date.now(),
        title: title || 'Saved Recipe',
        sourceUrl: sourceUrl || '',
        image: image || '',
        savedAt: new Date().toISOString(),
      },
    ];

    await database.db.execute({
      sql: 'UPDATE users SET favorites = ? WHERE username = ?',
      args: [JSON.stringify(updated), username],
    });

    return res.status(201).json(updated);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.delete('/api/users/:username/favorites/:recipeId', async (req, res) => {
  const { username, recipeId } = req.params;

  try {
    const result = await database.db.execute({
      sql: 'SELECT favorites FROM users WHERE username = ?',
      args: [username],
    });
    const row = result.rows[0];
    if (!row) return res.status(404).json({ error: 'User not found' });

    const current = parseFavorites(row.favorites);
    const updated = current.filter(
      (item) => String(item.id) !== String(recipeId)
    );

    await database.db.execute({
      sql: 'UPDATE users SET favorites = ? WHERE username = ?',
      args: [JSON.stringify(updated), username],
    });

    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ==================== PRODUCTS & SHELF LIFE CALCULATOR ====================

app.get('/api/products/search', async (req, res) => {
  const { query } = req.query;
  const sql = `SELECT * FROM products WHERE name LIKE ? OR keywords LIKE ?`;
  const searchTerm = `%${query || ''}%`;

  try {
    const result = await database.db.execute({
      sql,
      args: [searchTerm, searchTerm],
    });

    const encodedRows = result.rows.map((row) => {
      const product = {
        id: Number(row.id),
        name: row.name,
        subtitle: row.name_subtitle,
        category: row.category_name,
        keywords: row.keywords,
        storage: {},
      };

      const pantryMin = row.pantry_min ?? row.dop_pantry_min;
      const pantryMax = row.pantry_max ?? row.dop_pantry_max;
      const pantryMetric = row.pantry_metric ?? row.dop_pantry_metric;
      const pantryTips = row.pantry_tips ?? row.dop_pantry_tips;

      if (pantryMin !== null || pantryMax !== null || pantryMetric !== null || pantryTips !== null) {
        product.storage.pantry = { min: pantryMin, max: pantryMax, metric: pantryMetric, tips: pantryTips };
      }

      const fridgeMin = row.refrigerate_min ?? row.dop_refrigerate_min;
      const fridgeMax = row.refrigerate_max ?? row.dop_refrigerate_max;
      const fridgeMetric = row.refrigerate_metric ?? row.dop_refrigerate_metric;
      const fridgeTips = row.refrigerate_tips ?? row.dop_refrigerate_tips;

      if (fridgeMin !== null || fridgeMax !== null || fridgeMetric !== null || fridgeTips !== null) {
        product.storage.refrigerate = { min: fridgeMin, max: fridgeMax, metric: fridgeMetric, tips: fridgeTips };
      }

      const freezerMin = row.freezer_min ?? row.dop_freezer_min;
      const freezerMax = row.freezer_max ?? row.dop_freezer_max;
      const freezerMetric = row.freezer_metric ?? row.dop_freezer_metric;
      const freezerTips = row.freezer_tips ?? row.dop_freezer_tips;

      if (freezerMin !== null || freezerMax !== null || freezerMetric !== null || freezerTips !== null) {
        product.storage.freezer = { min: freezerMin, max: freezerMax, metric: freezerMetric, tips: freezerTips };
      }

      return product;
    });

    return res.json({
      count: encodedRows.length,
      query: query || 'all',
      results: encodedRows,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

function toDays(value, metric) {
  if (value == null) return null;
  const num = Number(value);
  const m = String(metric || '').toLowerCase();
  if (m.startsWith('day')) return num;
  if (m.startsWith('week')) return num * 7;
  if (m.startsWith('month')) return num * 30;
  if (m.startsWith('year')) return num * 365;
  return num;
}

function getShelfLifeForStorage(productRow, storage) {
  const s = (storage || 'fridge').toLowerCase();

  if (s === 'pantry') {
    const minVal = productRow.pantry_min ?? productRow.dop_pantry_min;
    const maxVal = productRow.pantry_max ?? productRow.dop_pantry_max;
    const metric = productRow.pantry_metric ?? productRow.dop_pantry_metric;
    return {
      minDays: toDays(minVal, metric),
      maxDays: toDays(maxVal, metric),
      unit: 'days',
      tips: productRow.pantry_tips ?? productRow.dop_pantry_tips,
    };
  }

  if (s === 'freezer' || s === 'freeze') {
    const minVal = productRow.freezer_min ?? productRow.dop_freezer_min;
    const maxVal = productRow.freezer_max ?? productRow.dop_freezer_max;
    const metric = productRow.freezer_metric ?? productRow.dop_freezer_metric;
    return {
      minDays: toDays(minVal, metric),
      maxDays: toDays(maxVal, metric),
      unit: 'days',
      tips: productRow.freezer_tips ?? productRow.dop_freezer_tips,
    };
  }

  const minVal = productRow.refrigerate_min ?? productRow.dop_refrigerate_min;
  const maxVal = productRow.refrigerate_max ?? productRow.dop_refrigerate_max;
  const metric = productRow.refrigerate_metric ?? productRow.dop_refrigerate_metric;
  return {
    minDays: toDays(minVal, metric),
    maxDays: toDays(maxVal, metric),
    unit: 'days',
    tips: productRow.refrigerate_tips ?? productRow.dop_refrigerate_tips,
  };
}

// ==================== PANTRY ITEMS ====================
async function addPantryItem(req, res) {
  const { username } = req.params;
  const { name, addedOn, storage = 'fridge' } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Item name is required' });
  }

  const cleanName = name.trim();
  const dateAdded = addedOn || new Date().toISOString().slice(0, 10);

  try {
    const userResult = await database.db.execute({
      sql: `SELECT id FROM users WHERE username = ?`,
      args: [username],
    });

    const user = userResult.rows[0];
    if (!user) return res.status(404).json({ error: 'User not found' });

    const prodResult = await database.db.execute({
      sql: `SELECT id FROM products
            WHERE LOWER(TRIM(name)) LIKE LOWER(?) OR LOWER(keywords) LIKE LOWER(?)
            ORDER BY CASE WHEN LOWER(TRIM(name)) = LOWER(?) THEN 0 ELSE 1 END, id ASC
            LIMIT 1`,
      args: [`%${cleanName}%`, `%${cleanName}%`, cleanName],
    });

    const product = prodResult.rows[0];
    const productId = product ? Number(product.id) : null;

    const insertResult = await database.db.execute({
      sql: `INSERT INTO pantry_items
            (user_id, product_id, name, storage, added_on)
            VALUES (?, ?, ?, ?, ?)`,
      args: [Number(user.id), productId, cleanName, storage, dateAdded],
    });

    return res.status(201).json({
      id: Number(insertResult.lastInsertRowid),
      productId,
      name: cleanName,
      storage,
      addedOn: dateAdded,
    });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}


async function getPantryItems(req, res) {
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

  try {
    const result = await database.db.execute({
      sql,
      args: [username],
    });

    const now = new Date();
    const todayUtc = Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate()
    );

    const items = result.rows.map((row) => {
      const shelfLife = getShelfLifeForStorage(row, row.storage);

      let daysElapsed = null;

      if (row.added_on) {
        const addedDate = new Date(`${row.added_on}T00:00:00Z`);

        if (!Number.isNaN(addedDate.getTime())) {
          daysElapsed = Math.max(
            0,
            Math.floor(
              (todayUtc - addedDate.getTime()) / (1000 * 60 * 60 * 24)
            )
          );
        }
      }

      let status = 'Unknown';

      if (daysElapsed !== null && shelfLife.maxDays !== null) {
        if (daysElapsed > shelfLife.maxDays) {
          status = 'Past Typical Window';
        } else if (
          shelfLife.minDays !== null &&
          daysElapsed >= shelfLife.minDays
        ) {
          status = 'Use Soon';
        } else {
          status = 'Fresh';
        }
      } else if (daysElapsed !== null && shelfLife.minDays !== null) {
        status = daysElapsed >= shelfLife.minDays ? 'Use Soon' : 'Fresh';
      }

      return {
        id: Number(row.id),
        name: row.name,
        storage: row.storage,
        addedOn: row.added_on,
        daysElapsed,
        shelfLife,
        status,
      };
    });

    return res.json({
      username,
      count: items.length,
      items,
    });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

///api/users/:username/pantry/:itemId this removes one pantry item

async function deletePantryItem(req, res) {
  const { username, itemId } = req.params;
  const parsedId = Number(itemId);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    return res.status(400).json({ error: 'Invalid pantry item ID' });
  }

  try {
    const userResult = await database.db.execute({
      sql: 'SELECT id FROM users WHERE username = ?',
      args: [username],
    });

    const user = userResult.rows[0];

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const deleteResult = await database.db.execute({
      sql: 'DELETE FROM pantry_items WHERE id = ? AND user_id = ?',
      args: [parsedId, Number(user.id)],
    });

    if (Number(deleteResult.rowsAffected) === 0) {
      return res.status(404).json({ error: 'Pantry item not found' });
    }

    return res.json({ deleted: true, id: parsedId });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

app.post('/api/users/:username/pantry', addPantryItem);

app.get('/api/users/:username/pantry', getPantryItems);

app.delete('/api/users/:username/pantry/:itemId', deletePantryItem);


// ==================== ADDITIONS FOR UNIT TESTS ====================

module.exports = {
  toDays, getShelfLifeForStorage,
  deletePantryItem, addPantryItem, getPantryItems,
};

<<<<<<< HEAD
  // ==================== START SERVER ====================
if (require.main == module) { //if from command line it is called, actual database will start
  initializeDatabase(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  });
}

//only for the register and login tests, harmless in the background 
module.exports = app;
=======
// ==================== START SERVER ====================
if (require.main === module){
  initializeDatabase(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
}
>>>>>>> f2785bb46df444f4c1820f7cf3a11fa1424018e3
