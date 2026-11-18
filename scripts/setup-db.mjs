import mysql from 'mysql2/promise';
import { readFileSync } from 'node:fs';
import { randomBytes, scryptSync } from 'node:crypto';

const database = process.env.DB_NAME || 'gameshelf';
if (!/^[a-zA-Z][a-zA-Z0-9_]{0,63}$/.test(database)) {
  throw Error('Invalid DB_NAME');
}

const isCloud = process.env.DB_SSL === 'true';
let connection;

try {
  connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    charset: 'utf8mb4',
    ssl: isCloud
      ? { minVersion: 'TLSv1.2', rejectUnauthorized: true }
      : undefined,
    connectTimeout: 15000,
  });

  await connection.query(
    'CREATE DATABASE IF NOT EXISTS `' + database + '` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
  );
  await connection.query('USE `' + database + '`');

  // Preserve the project schema file and seeding logic.
  for (const sql of readFileSync('database/schema.sql', 'utf8')
    .split(';')
    .map((statement) => statement.trim())
    .filter(Boolean)) {
    await connection.query(sql);
  }

  const [done] = await connection.execute(
    "SELECT value FROM settings WHERE setting_key='demo_seed_v1'"
  );

  if (!done.length) {
    
const accounts = [
  {
    id: 'local-admin',
    name: 'Hein Htet',
    email: 'heinhtet@gameshelf.local',
    role: 'Admin',
    passwordKey: 'Hein_Htet_PASSWORD',
  },
  {
    id: 'local-editor',
    name: 'Tony',
    email: 'tony@gameshelf.local',
    role: 'Editor',
    passwordKey: 'Tony_PASSWORD',
  },
  {
    id: 'local-gamer',
    name: 'Jame',
    email: 'jame@gameshelf.local',
    role: 'Gamer',
    passwordKey: 'Jame_PASSWORD',
  },
];

const passwords = accounts.map(
  account =>
    process.env[account.passwordKey] ||
    (isCloud ? '' : 'Demo123!')
);

if (isCloud) {
  for (let i = 0; i < accounts.length; i++) {
    if (
      passwords[i].length < 12 ||
      passwords[i].startsWith('YOUR_')
    ) {
      throw Error(
        `Set a valid 12+ character ${accounts[i].passwordKey}`
      );
    }
  }

  if (new Set(passwords).size !== accounts.length) {
    throw Error('Each account must have a different password');
  }
}


    await connection.beginTransaction();
    try {
     
for (let i = 0; i < accounts.length; i++) {
  const account = accounts[i];

  const salt = randomBytes(16).toString('hex');

  const hash =
    salt + ':' +
    scryptSync(passwords[i], salt, 64).toString('hex');

  await connection.execute(
    `INSERT IGNORE INTO members
     (id, name, email, password_hash, role)
     VALUES (?, ?, ?, ?, ?)`,
    [
      account.id,
      account.name,
      account.email,
      hash,
      account.role,
    ]
  );
}


      for (const game of JSON.parse(readFileSync('database/games.json', 'utf8'))) {
        await connection.execute(
          'INSERT IGNORE INTO games(id,title,genre,platform,description,color,symbol,year) VALUES(?,?,?,?,?,?,?,?)',
          [game.id, game.title, game.genre, game.platform, game.description, game.color, game.symbol, game.year]
        );
      }

      for (const review of JSON.parse(readFileSync('database/reviews.json', 'utf8'))) {
        await connection.execute(
          'INSERT IGNORE INTO reviews(id,game_id,user_id,name,rating,body,created) VALUES(?,?,?,?,?,?,?)',
          [review.id, review.game_id, review.user_id, review.name, review.rating, review.body, review.created]
        );
      }

      await connection.execute(
        "INSERT INTO settings(setting_key,value) VALUES('demo_seed_v1','1')"
      );
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    }
  }

  // Update only original demo names; preserve existing roles and password hashes.
  await connection.beginTransaction();
  try {
    for (const [id, oldName, name] of [
      ['local-admin', 'Admin Demo', 'Hein Htet'],
      ['local-editor', 'Editor Demo', 'Tony'],
      ['local-gamer', 'Gamer Demo', 'Jame'],
    ]) {
      await connection.execute('UPDATE members SET name=? WHERE id=? AND name=?', [name, id, oldName]);
      await connection.execute('UPDATE reviews SET name=? WHERE user_id=? AND name=?', [name, id, oldName]);
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  }

  
console.log(`Database ready: ${database}`);

console.log('\nGameShelf Accounts:');
console.log('Hein Htet: heinhtet@gameshelf.local');
console.log('Tony: tony@gameshelf.local');
console.log('Jame: jame@gameshelf.local');

console.log('\nPassword Environment Variables:');
console.log('Hein_Htet_PASSWORD');
console.log('Tony_PASSWORD');
console.log('Jame_PASSWORD');

console.log('\nExisting account emails, passwords, and roles are preserved.');
console.log(
  isCloud
    ? 'New cloud accounts use their named password variables during first seed.'
    : 'Fresh local accounts use Demo123! when no password variable is set.'
);

} catch (error) {
  console.error('Database setup failed:', error.code || '', error.message);
  console.error('Check DB_HOST, DB_PORT, credentials, DB_SSL, and TiDB network access.');
  process.exitCode = 1;
} finally {
  await connection?.end();
}
