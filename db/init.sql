CREATE DATABASE IF NOT EXISTS event_ops CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'eventuser'@'localhost' IDENTIFIED BY 'eventpass';
CREATE USER IF NOT EXISTS 'eventuser'@'127.0.0.1' IDENTIFIED BY 'eventpass';
CREATE USER IF NOT EXISTS 'eventuser'@'%' IDENTIFIED BY 'eventpass';
GRANT ALL PRIVILEGES ON event_ops.* TO 'eventuser'@'localhost';
GRANT ALL PRIVILEGES ON event_ops.* TO 'eventuser'@'127.0.0.1';
GRANT ALL PRIVILEGES ON event_ops.* TO 'eventuser'@'%';
FLUSH PRIVILEGES;
SELECT 'DB_USER_READY' AS status;
