-- Créez la base de données MySQL et l'utilisateur
CREATE DATABASE IF NOT EXISTS transport_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'transport_user'@'localhost' IDENTIFIED BY 'Transport@123';
GRANT ALL PRIVILEGES ON transport_db.* TO 'transport_user'@'localhost';
FLUSH PRIVILEGES;
