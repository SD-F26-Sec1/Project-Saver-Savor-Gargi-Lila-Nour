const sqlite3 = require('sqlite3').verbose();
const assert = require('assert');

// Connect to the SQLite database
const db = new sqlite3.Database('./database/savor-saver-database.sqlite', (err) => {
  if (err) {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  }
});

console.log('Running automated user-to-product pantry matching test...');

// 1. Simulate inserting a user with a pantry ingredient input
const testUsername = 'test_user_' + Date.now();
const userPantryInput = 'milk';

db.run(
  `INSERT INTO users (username, password_hash, dietary_preferences) VALUES (?, ?, ?)`,
  [testUsername, 'fake_hash', JSON.stringify({ pantry: [userPantryInput] })],
  function(err) {
    assert.strictEqual(err, null, `Failed to insert test user: ${err}`);
    console.log(`Created test user: '${testUsername}' with pantry item: '${userPantryInput}'`);

    // 2. Query products using that user's pantry input
    db.all(
      `SELECT id, name, keywords FROM products WHERE name LIKE ? OR keywords LIKE ?`,
      [`%${userPantryInput}%`, `%${userPantryInput}%`],
      (err, rows) => {
        try {
          assert.strictEqual(err, null, `Database error: ${err}`);

          // 3. Assert that products are successfully linked to the user's input
          assert.ok(
            rows.length > 0,
            `Test Failed: No matching products found for user pantry input '${userPantryInput}'`
          );

          console.log(`Test Passed! User pantry item '${userPantryInput}' successfully linked to ${rows.length} database product(s):`);
          rows.slice(0, 3).forEach(r => console.log(`   - [ID: ${r.id}] ${r.name}`));

          db.close();
        } catch (assertionError) {
          console.error('Assertion Failed:', assertionError.message);
          db.close();
          process.exit(1);
        }
      }
    );
  }
);