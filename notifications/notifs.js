require('dotenv').config();
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const PANTRY_API = 'http://localhost:4000';
const DB_PATH = path.join(__dirname, '..', 'database', 'savor-saver-database.sqlite');

//this gets every user that has an email
function getUsers() {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(DB_PATH);
    db.all(`SELECT username, email FROM users WHERE email IS NOT NULL AND email != ''`, (err, rows) => {
      db.close();
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

//this asks the server for the pantrywhere the status already calculated
async function getPantry(username) {
  const res = await fetch(`${PANTRY_API}/api/users/${encodeURIComponent(username)}/pantry`);
  const data = await res.json();
  return data.items || [];
}

async function main() {
  const users = await getUsers();
  for (const user of users) {
    const items = await getPantry(user.username);

    //this keeps only stuff that are abt to spoil
    const spoiling = items.filter((item) => item.status === 'Use Soon');
    if (spoiling.length === 0) continue;

    console.log(user.email, spoiling.map((item) => item.name));
  }
}

main().catch(console.error);