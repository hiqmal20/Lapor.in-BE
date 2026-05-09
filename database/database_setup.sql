-- Create Database
CREATE DATABASE IF NOT EXISTS db_laporin;
USE db_laporin;

-- Create Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Add Index untuk email
CREATE INDEX idx_email ON users(email);

-- Insert sample user (password: password123, hashed dengan bcrypt salt 10)
-- INSERT INTO users (name, email, password, role) VALUES 
-- ('Admin User', 'admin@lapor.in', '$2b$10$...hashed_password...', 'admin'),
-- ('Test User', 'test@lapor.in', '$2b$10$...hashed_password...', 'user');
