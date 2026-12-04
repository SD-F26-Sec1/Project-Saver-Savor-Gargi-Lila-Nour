require('dotenv').config();
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const nodemailer = require('nodemailer');
const cron = require('node-cron');

const PANTRY_API = 'http://localhost:4000';
const DB_PATH = path.join(__dirname, '..', 'database', 'savor-saver-database.sqlite');

// this logs into the email account that itll send from
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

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

//this keeps only pantry items marked use soon
function getSpoilingItems(items) {
  return items.filter((item) => item.status === 'Use Soon');
}

//this builds the email text for one user
function buildEmailText(username, items) {
  const list = items.map((item) => `- ${item.name} (added ${item.addedOn})`).join('\n');
  return `Hello ${username},\n\nThe following items in your pantry are spoiling soon:\n\n${list}\n\nPlease try to use them before they go bad!\n\nBest regards,\nsavor&saver`;
}

async function main() {
  const users = await getUsers();
  for (const user of users) {
    const items = await getPantry(user.username);
    const spoiling = getSpoilingItems(items);
    if (spoiling.length === 0) 
        continue; // skip if no items are spoiling
  
    
    const list = buildEmailText(user.username, spoiling);
    
    await transporter.sendMail({
        from: `"savor&saver" <${process.env.EMAIL_USER}>`,
        to: user.email,
        subject: 'Your Pantry Items Are Spoiling Soon!',
        text: `Hello ${user.username},\n\nThe following items in your pantry are spoiling soon:\n\n${list}\n\nPlease try to use them before they go bad!\n\nBest regards,\nsavor&saver `
      });
      console.log(`Notification sent to ${user.username} at ${user.email}`);
  }
}

//this only runs the script when started with node, not when tests import it
if (require.main === module) {
  if (process.argv.includes('--now')) {
    main().catch(console.error);
  } else {
    cron.schedule('0 9 * * *', () => {
      console.log('spoiling notification job running at 9 AM');
      main().catch(console.error);
    });
    console.log('spoil reminders scheduled for 9am daily');
  }
}

module.exports = { getSpoilingItems, buildEmailText };