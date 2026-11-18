-- Run ONCE in TiDB Cloud SQL Editor, and in local phpMyAdmin if you use local MySQL.
USE gameshelf;
ALTER TABLE games ADD COLUMN image_url VARCHAR(1024) NULL;
SELECT id, title, image_url FROM games ORDER BY title;
