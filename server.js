const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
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
    username TEXT UNIQUE,
    email TEXT UNIQUE,
    password_hash TEXT,
    dietary_preferences TEXT DEFAULT '{}'  //dietary preferences is a placeholder for QnA
)`);

// Registration Endpoint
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

        db.run(query, [username, email, hashedPassword], function(err) {
            if (err) {
                return res.status(400).json(
                {error: 'Registration failed: Username or Email may already exist.'});
            }
            return res.status(201).json(
            {message: 'User registered successfully!',
            user: {id: this.lastID, username, email}
            });
        });
    } catch (error) {
        return res.status(500).json({ error: 'Server error'});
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

app.listen(PORT, () => {
    console.log('Server running on http://localhost:${PORT}');
});