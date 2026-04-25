-- AJRA Tex Web-Based Analytics System
-- Database Schema

CREATE DATABASE IF NOT EXISTS ajra_tex_db;
USE ajra_tex_db;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'user') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Dealers Table (ONLY 4 records)
CREATE TABLE IF NOT EXISTS dealers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    contact_email VARCHAR(255),
    product_type VARCHAR(255)
);

-- Products Table
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    stock_quantity INT DEFAULT 0,
    low_stock_threshold INT DEFAULT 10,
    image_url VARCHAR(255)
);

-- Customers Table
CREATE TABLE IF NOT EXISTS customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE,
    total_purchases INT DEFAULT 0
);

-- Inventory Table
CREATE TABLE IF NOT EXISTS inventory (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT,
    dealer_id INT,
    quantity_received INT NOT NULL,
    defective_quantity INT DEFAULT 0,
    good_quantity INT AS (quantity_received - defective_quantity) STORED,
    entry_date DATE NOT NULL,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (dealer_id) REFERENCES dealers(id)
);

-- Sales Table
CREATE TABLE IF NOT EXISTS sales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT,
    customer_id INT,
    quantity INT NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    profit DECIMAL(10, 2) AS (total_price * 0.05) STORED,
    sale_date DATE NOT NULL,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (customer_id) REFERENCES customers(id)
);

-- Seed Data
INSERT INTO dealers (name, contact_email, product_type) VALUES
('Global Fabrics Co.', 'contact@globalfabrics.com', 'Linen'),
('Textile Masters Ltd.', 'info@textilemasters.com', 'Bedding'),
('Kitchen Essentials Inc.', 'sales@kitchenessentials.com', 'Kitchenware'),
('Elite Home Decor', 'support@elitedecor.com', 'Tableware');

INSERT INTO products (name, description, price, stock_quantity, image_url) VALUES
('Living Linen', 'Premium living room linen for comfort.', 45.00, 50, 'https://images.unsplash.com/photo-1594913785162-e6785b423cb1?auto=format&fit=crop&w=500&q=80'),
('Bed Linen', 'Soft and breathable bed linen.', 65.00, 30, 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=500&q=80'),
('Table Linen', 'Elegant table linen for dining.', 25.00, 15, 'https://images.unsplash.com/photo-1543332164-6e82f355badc?auto=format&fit=crop&w=500&q=80'),
('Kitchen Linen', 'Durable linen for kitchen use.', 20.00, 40, 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=500&q=80'),
('Table Cloth', 'Stylish table cloth for all occasions.', 35.00, 5, 'https://images.unsplash.com/photo-1543332164-6e82f355badc?auto=format&fit=crop&w=500&q=80'),
('Pot Holder', 'Heat-resistant pot holders.', 12.00, 60, 'https://images.unsplash.com/photo-1584346133934-a3afd2a33c4c?auto=format&fit=crop&w=500&q=80'),
('Placemat', 'Decorative placemats for your table.', 15.00, 0, 'https://images.unsplash.com/photo-1543332164-6e82f355badc?auto=format&fit=crop&w=500&q=80'),
('Mitten', 'High-quality kitchen mittens.', 10.00, 25, 'https://images.unsplash.com/photo-1584346133934-a3afd2a33c4c?auto=format&fit=crop&w=500&q=80');

INSERT INTO customers (name, email) VALUES
('John Doe', 'john@example.com'),
('Jane Smith', 'jane@example.com'),
('Michael Brown', 'michael@example.com'),
('Sarah Wilson', 'sarah@example.com');

-- Sample Inventory Data (Last 12 months)
INSERT INTO inventory (product_id, dealer_id, quantity_received, defective_quantity, entry_date) VALUES
(1, 1, 100, 5, '2025-04-10'),
(2, 2, 80, 2, '2025-05-15'),
(3, 4, 50, 8, '2025-06-20'),
(4, 3, 60, 3, '2025-07-25'),
(5, 4, 40, 4, '2025-08-30'),
(6, 3, 120, 10, '2025-09-05'),
(7, 4, 30, 1, '2025-10-10'),
(8, 3, 45, 2, '2025-11-15'),
(1, 1, 90, 6, '2025-12-20'),
(2, 2, 75, 4, '2026-01-25'),
(3, 4, 55, 3, '2026-02-10'),
(4, 3, 70, 5, '2026-03-05');

-- Sample Sales Data (Last 12 months)
INSERT INTO sales (product_id, customer_id, quantity, total_price, sale_date) VALUES
(1, 1, 2, 90.00, '2025-05-12'),
(2, 2, 1, 65.00, '2025-06-18'),
(3, 3, 4, 100.00, '2025-07-22'),
(4, 4, 3, 60.00, '2025-08-28'),
(5, 1, 2, 70.00, '2025-09-10'),
(6, 2, 5, 60.00, '2025-10-15'),
(7, 3, 1, 15.00, '2025-11-20'),
(8, 4, 2, 20.00, '2025-12-25'),
(1, 1, 3, 135.00, '2026-01-10'),
(2, 2, 2, 130.00, '2026-02-15'),
(3, 3, 1, 25.00, '2026-03-01'),
(4, 4, 2, 40.00, '2026-03-10');
