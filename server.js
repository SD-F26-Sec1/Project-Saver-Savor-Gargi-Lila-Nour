const express = require('express');
const bcrypt = require('bcrypt');
const cors = require('cors');
const path = require('path');
const { db, initializeDatabase } = require('./database/database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.urlencoded({ extended: true })); // Parses form data
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Connect to SQLite database inside database folder
app.get('/foodkeeper_products.csv', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'foodkeeper_products.csv'));
});

// Root Welcome Route
app.get('/', (req, res) => {
  res.json({
    project: 'Savor&Saver API',
    status: 'Online & Connected to Local SQLite',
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
    const query = `INSERT INTO users (username, email, password_hash, dietary_preferences) VALUES (?, ?, ?, '{}')`;

    db.run(query, [username, email, hashedPassword], function (err) {
      if (err) {
        return res.status(400).json({ error: 'Registration failed: Username or Email may already exist.' });
      }
      return res.status(201).json({
        message: 'User registered successfully!',
        user: { id: this.lastID, username, email },
      });
    });
  } catch {
    return res.status(500).json({ error: 'Server error' });
  }
});

// Login Endpoint
app.post('/api/login', (req, res) => {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const query = `SELECT id, username, email, password_hash FROM users WHERE LOWER(email) = ?`;
    db.get(query, [email], async (err, user) => {
        if (err) {
            return res.status(500).json({error: 'Database error'});
        }
        if (!user) {
            return res.status(401).json({error: 'User not found. Please register first.'});
        }

        try {
            // Compare submitted password with the hashed password in the database
            const match = await bcrypt.compare(password, user.password_hash);
            if (match) {
                return res.json(
                {message: `Welcome back, ${user.username}! Login successful.`,
                user : {id: user.id, username: user.username, email: user.email}
                });
            }
            else {
                return res.status(401).json({error: 'Incorrect password.'});
            }
        } catch (error) {
            return res.status(500).json({error: 'Server error'});
        }
        });
});

app.put('/api/users/:username/preferences', (req, res) => {
  const { username } = req.params;
  const preferences = req.body.dietary_preferences ?? req.body;

  if (!preferences || typeof preferences !== 'object' || Array.isArray(preferences)) {
    return res.status(400).json({ error: 'Preferences must be an object.' });
  }

  db.run(
    `UPDATE users SET dietary_preferences = ? WHERE username = ?`,
    [JSON.stringify(preferences), username],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'User not found.' });
      }
      return res.json({
        message: 'Preferences saved.',
        username,
        dietary_preferences: preferences,
      });
    }
  );
});

app.get('/api/users/:username/preferences', (req, res) => {
  const { username } = req.params;

  db.get(
    `SELECT username, dietary_preferences FROM users WHERE username = ?`,
    [username],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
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
    }
  );
});

// ==================== FAVORITES ====================
// Helper to safely parse the JSON array from SQLite
function parseFavorites(raw) {
  try {
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// GET /api/users/:username/favorites -> returns saved favorite recipes
app.get("/api/users/:username/favorites", (req, res) => {
  const { username } = req.params;
  db.get(
    "SELECT favorites FROM users WHERE username = ?",
    [username],
    (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!row) return res.status(404).json({ error: "User not found" });
      res.json(parseFavorites(row.favorites));
    }
  );
});

// POST /api/users/:username/favorites -> adds a recipe (avoids duplicates)
app.post("/api/users/:username/favorites", (req, res) => {
  const { username } = req.params;
  const { id, title, sourceUrl, image } = req.body;

  if (!sourceUrl && !id) {
    return res.status(400).json({ error: "Recipe id or sourceUrl is required" });
  }

  db.get(
    "SELECT favorites FROM users WHERE username = ?",
    [username],
    (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!row) return res.status(404).json({ error: "User not found" });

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
          title: title || "Saved Recipe",
          sourceUrl: sourceUrl || "",
          image: image || "",
          savedAt: new Date().toISOString(),
        },
      ];

      db.run(
        "UPDATE users SET favorites = ? WHERE username = ?",
        [JSON.stringify(updated), username],
        function (updateErr) {
          if (updateErr) return res.status(500).json({ error: updateErr.message });
          res.status(201).json(updated);
        }
      );
    }
  );
});

// DELETE /api/users/:username/favorites/:recipeId -> unstars a recipe
app.delete("/api/users/:username/favorites/:recipeId", (req, res) => {
  const { username, recipeId } = req.params;

  db.get(
    "SELECT favorites FROM users WHERE username = ?",
    [username],
    (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!row) return res.status(404).json({ error: "User not found" });

      const current = parseFavorites(row.favorites);
      const updated = current.filter(
        (item) => String(item.id) !== String(recipeId)
      );

      db.run(
        "UPDATE users SET favorites = ? WHERE username = ?",
        [JSON.stringify(updated), username],
        function (updateErr) {
          if (updateErr) return res.status(500).json({ error: updateErr.message });
          res.json(updated);
        }
      );
    }
  );
});

// ==================== PRODUCTS & SHELF LIFE CALCULATOR ====================

app.get('/api/products/search', (req, res) => {
  const { query } = req.query;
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

    res.json({
      count: encodedRows.length,
      query: query || 'all',
      results: encodedRows,
    });
  });
});

function toDays(value, metric) {
  if (value == null) return null;
  const m = String(metric || '').toLowerCase();
  if (m.startsWith('day')) return value;
  if (m.startsWith('week')) return value * 7;
  if (m.startsWith('month')) return value * 30;
  if (m.startsWith('year')) return value * 365;
  return value;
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

app.post('/api/users/:username/pantry', (req, res) => {
  const { username } = req.params;
  const { name, addedOn, storage = 'fridge' } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Item name is required' });
  }

  const cleanName = name.trim();
  const dateAdded = addedOn || new Date().toISOString().slice(0, 10);

  db.get(`SELECT id FROM users WHERE username = ?`, [username], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(404).json({ error: 'User not found' });

    db.get(
      `SELECT id FROM products
       WHERE LOWER(TRIM(name)) LIKE LOWER(?) OR LOWER(keywords) LIKE LOWER(?)
       ORDER BY CASE WHEN LOWER(TRIM(name)) = LOWER(?) THEN 0 ELSE 1 END, id ASC
       LIMIT 1`,
      [`%${cleanName}%`, `%${cleanName}%`, cleanName],
      (prodErr, product) => {
        if (prodErr) return res.status(500).json({ error: prodErr.message });

        const productId = product ? product.id : null;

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
              addedOn: dateAdded,
            });
          }
        );
      }
    );
  });
});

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
        status,
      };
    });

    res.json({
      username,
      count: items.length,
      items,
    });
  });
});

///api/users/:username/pantry/:itemId this removes one pantry item
app.delete('/api/users/:username/pantry/:itemId', (req, res) => {
  const { username, itemId } = req.params;
  db.run(
    `DELETE FROM pantry_items
     WHERE id = ? AND user_id = (SELECT id FROM users WHERE username = ?)`,
    [itemId, username],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Item not found' });
      res.json({ removed: Number(itemId) });
    }
  );
});

// ==================== START SERVER ====================

initializeDatabase(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});