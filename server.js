const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const path = require('path');

const app = express();
app.use(express.urlencoded({ extended: true })); // Parses form data
app.use(express.json());

// Connect to SQLite database inside database folder
const dbPath = path.join(__dirname, 'database', 'savor-saver-database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error('Database connection error:', err.message);
    else console.log('Connected to SQLite database.');
});

// Ensure users table exists
db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT UNIQUE,
    password TEXT
)`);

// Registration Endpoint
app.post('/api/register', async (req, res) => {
    const { name, email, password } = req.body;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const query = `INSERT INTO users (name, email, password) VALUES (?, ?, ?)`;

        db.run(query, [name, email, hashedPassword], function(err) {
            if (err) {
                return res.status(400).send('Registration failed: Email may already exist.');
            }
            res.send('User registered successfully!');
        });
    } catch (error) {
        res.status(500).send('Server error');
    }
});

// Login Endpoint
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    const query = `SELECT * FROM users WHERE email = ?`;
    db.get(query, [email], async (err, user) => {
        if (err) {
            return res.status(500).send('Database error');
        }
        if (!user) {
            return res.status(400).send('User not found. Please register first.');
        }

        try {
            // Compare submitted password with the hashed password in the database
            const match = await bcrypt.compare(password, user.password);
            if (match) {
                res.send(`Welcome back, ${user.name}! Login successful.`);
            } else {
                res.status(401).send('Incorrect password.');
            }
        } catch (error) {
            res.status(500).send('Server error');
        }
    });
});

app.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});