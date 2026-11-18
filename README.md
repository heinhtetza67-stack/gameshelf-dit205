# GameShelf — Next.js + MySQL

Read **START_HERE_MYANMAR.md** for the full Windows/XAMPP setup.

```sh
npm install
npm run setup
# Edit .env.local, start MySQL, then:
npm run db:setup
npm run dev
```

Demo names: Hein Htet (Admin), Tony (Editor), Jame (Gamer). Demo emails: admin@gameshelf.local, editor@gameshelf.local, gamer@gameshelf.local. Password: Demo123! (local testing only).

Database: MySQL 8 or MariaDB compatible with XAMPP. Database setup needs CREATE DATABASE permission; normal application queries use parameter binding. Account roles are fetched from MySQL on each request. Sessions use random tokens with hashed database storage and HttpOnly cookies. Register always creates Gamer accounts. Admin roles are created only by setup or an existing Admin.

Files: app/page.tsx (catalog UI); app/login/page.tsx (auth UI); app/api/shelf/route.ts (RBAC CRUD); app/api/auth/route.ts (auth); lib/db.ts (mysql2); lib/auth.ts (password/session); database/schema.sql (tables); scripts/setup-db.mjs (seed).

Seed data consists of fictional game concepts and clearly labelled demo feedback. Generated hero artwork is included. This standalone project does not use ChatGPT login or the hosted site's data.

Validation: npm run typecheck; npm test; npm run build. Tests mock the database and do not replace testing against a real MySQL server. See Myanmar guide for verification and deployment limitations.
