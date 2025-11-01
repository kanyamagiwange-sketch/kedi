const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');

const db = new sqlite3.Database('./db.sqlite');

const phone = '0795772698';
const password = 'kedi@123';

async function seedAdmin() {
  const hash = await bcrypt.hash(password, 10);

  db.run(
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      firstname TEXT,
      lastname TEXT,
      phone TEXT UNIQUE,
      email TEXT UNIQUE,
      username TEXT UNIQUE,
      password TEXT,
      referralId TEXT,
      referral_id TEXT UNIQUE,
      idNumber TEXT,
      province TEXT,
      district TEXT,
      sector TEXT,
      cell TEXT,
      village TEXT,
      role TEXT,
      status TEXT,
      profile_picture TEXT,
      estimated_balance DECIMAL(10,2) DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    (err) => {
      if (err) return console.error(err.message);

      db.run(
        `INSERT OR IGNORE INTO users (firstname, lastname, phone, email, username, password, referralId, referral_id, idNumber, province, district, sector, cell, village, role, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ['Admin', 'User', phone, 'kedimoneynetwork@gmail.com', 'admin', hash, null, 'KEDI001RW25', '0000000000', 'Kigali', 'Gasabo', 'Remera', 'Gisimenti', 'Kacyiru', 'admin', 'approved'],
        (err) => {
          if (err) return console.error(err.message);
          console.log(`Admin user seeded: ${phone} / ${password}`);
          db.close();
        }
      );
    }
  );
}

seedAdmin();
