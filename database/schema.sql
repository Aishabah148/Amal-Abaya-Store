-- ========================================================
-- Amal Abaya — Luxury Hijab & Modest Fashion Store Schema
-- Location: Serrekunda | Phone: 877042515 | Email: babybah22@icloud.com
-- ========================================================

CREATE DATABASE IF NOT EXISTS amal_abaya_db;
USE amal_abaya_db;

-- 1. Categories
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Products / Abayas / Hijabs
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(150) NOT NULL UNIQUE,
    tagline VARCHAR(255),
    description TEXT,
    fabric VARCHAR(100) DEFAULT 'Premium Korean Nida & Chiffon',
    price DECIMAL(10, 2) NOT NULL DEFAULT 5000.00,
    currency VARCHAR(10) DEFAULT 'KSH',
    image_url VARCHAR(255) NOT NULL,
    available_sizes VARCHAR(100) DEFAULT '52, 54, 56, 58, 60',
    color_name VARCHAR(100),
    is_new_arrival BOOLEAN DEFAULT FALSE,
    is_featured BOOLEAN DEFAULT FALSE,
    in_stock BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- 3. Customer Orders
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_code VARCHAR(50) UNIQUE NOT NULL,
    customer_name VARCHAR(150) NOT NULL,
    customer_email VARCHAR(150) NOT NULL,
    customer_phone VARCHAR(50) NOT NULL,
    delivery_city VARCHAR(100) DEFAULT 'Serrekunda',
    delivery_address TEXT NOT NULL,
    order_notes TEXT,
    items_json JSON NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    delivery_fee DECIMAL(10, 2) DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL,
    order_channel ENUM('website', 'whatsapp') DEFAULT 'website',
    status ENUM('pending', 'confirmed', 'tailoring', 'shipped', 'delivered') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Customer Inquiries & Messages
CREATE TABLE IF NOT EXISTS inquiries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(120) NOT NULL,
    phone VARCHAR(50),
    subject VARCHAR(200),
    message TEXT NOT NULL,
    forwarded_to VARCHAR(150) DEFAULT 'babybah22@icloud.com',
    status ENUM('unread', 'read', 'replied') DEFAULT 'unread',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================================
-- Seed Data
-- ========================================================

INSERT INTO categories (id, name, slug, description) VALUES
(1, 'New Arrivals', 'new-arrivals', 'Our latest haute-couture modest silhouettes'),
(2, 'Luxury Abayas', 'luxury-abayas', 'Timeless flowing abayas crafted from the finest Nida and satin'),
(3, 'Embroidered & Occasion', 'embroidered-occasion', 'Hand-stitched threadwork and lace details for momentous events'),
(4, 'Two-Piece Sets & Kaftans', 'two-piece-kaftans', 'Coordinated inner slip and open cape ensembles'),
(5, 'Premium Hijabs', 'premium-hijabs', 'Breathable chiffon and modal hijabs with fluid drape')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- Insert 15 Products with uploaded images
INSERT INTO products 
(id, category_id, name, slug, tagline, description, fabric, price, currency, image_url, available_sizes, color_name, is_new_arrival, is_featured) 
VALUES
(1, 1, 'Royal Medina Pure White Abaya', 'royal-medina-pure-white-abaya', 'Exquisite pure white bridal & Eid masterpiece with embroidered cuffs', 'Crafted from ethereal snow-white crepe with intricate self-tone floral embroidery on the bell sleeves. Designed for serene elegance and unforgettable grace.', 'Imperial Dubai Crepe', 5000.00, 'KSH', '/images/hero-white-abaya.png', '52, 54, 56, 58, 60', 'Pure Pearl White', TRUE, TRUE),

(2, 3, 'Sahara Rust Embroidered Staircase Abaya', 'sahara-rust-embroidered-staircase-abaya', 'Rich amber orange robe with hand-threaded ivory borders', 'A majestic terracotta rust silhouette accented with geometric Moroccan-inspired white thread embroidery along the front placket and cuff hems. Includes matching scarf.', 'Heavy Nida Silk', 5000.00, 'KSH', '/images/amber-embroidered.png', '52, 54, 56, 58, 60', 'Sahara Rust', TRUE, TRUE),

(3, 2, 'Olive Garden Draped Silhouette Abaya', 'olive-garden-draped-silhouette-abaya', 'Fluid batwing drape in deep olive green', 'An effortless, breathable wide-cut kimono abaya with a cascading front sash and tailored wrists. Perfect for both elevated daywear and sunset dinners.', 'Matte Japanese Crepe', 5000.00, 'KSH', '/images/olive-drape.png', '52, 54, 56, 58, 60', 'Olive Green', TRUE, TRUE),

(4, 2, 'Imperial Plum Wine Flowing Abaya', 'imperial-plum-wine-flowing-abaya', 'Rich burgundy wine kaftan with voluminous bell cut', 'Radiating regal confidence, this deep maroon/plum gown flows gracefully with every step. Made from light-catching soft Nida that drapes like liquid silk.', 'Royal Nida Silk', 5000.00, 'KSH', '/images/plum-wine.png', '52, 54, 56, 58, 60', 'Burgundy Wine', TRUE, TRUE),

(5, 3, 'Dusty Rose & Magenta Leaf Lace Abaya', 'dusty-rose-magenta-leaf-lace-abaya', 'Romantic mauve silhouette with sculpted vine lace trims', 'Sophisticated dusty pink abaya adorned with rich fuchsia-magenta leaf appliques tracing down the lapels and sleeve cuffs. Complemented with a chiffon hijab.', 'Premium Soft Chiffon', 5000.00, 'KSH', '/images/dusty-rose-lace.png', '52, 54, 56, 58, 60', 'Dusty Rose & Magenta', TRUE, TRUE),

(6, 2, 'Caspian Denim Blue Pleated Maxi Abaya', 'caspian-denim-blue-pleated-maxi-abaya', 'Contemporary royal blue abaya with ruffled flare cuffs', 'A modern, vibrant approach to modest dressing featuring empire waist pleats, delicate ruffle wristbands, and a matching artisanal tie-dye chiffon headscarf.', 'Lightweight Summer Linen', 5000.00, 'KSH', '/images/royal-blue.png', '52, 54, 56, 58, 60', 'Caspian Blue', TRUE, TRUE),

(7, 4, 'Two-Tone Berry & Blush Palace Kaftan', 'two-tone-berry-blush-palace-kaftan', 'Dramatic color-block kaftan with blush pink underlay', 'A show-stopping two-tone piece featuring an overarching deep mulberry cape draped over an accordion pleated blush skirt. Designed for grand galas.', 'Double-Layered Georgette', 5000.00, 'KSH', '/images/two-tone-berry.jpg', '52, 54, 56, 58, 60', 'Berry & Soft Blush', FALSE, TRUE),

(8, 4, 'Peach & Terracotta Chiffon Two-Piece Set', 'peach-terracotta-chiffon-two-piece-set', 'Dual-layer warm peach & burnt orange ensemble with matching scarf', 'Harmonious split tones of soft apricot and warm clay in a dual-layer cape dress. Breathable, breezy, and effortlessly photogenic.', 'Airflow Chiffon', 5000.00, 'KSH', '/images/peach-chiffon-set.png', '52, 54, 56, 58, 60', 'Peach & Terracotta', FALSE, TRUE),

(9, 2, 'Espresso & Cream Diagonal Wrap Abaya', 'espresso-cream-diagonal-wrap-abaya', 'Modern asymmetric color-block with deep chocolate borders', 'Crisp cream tailored outer robe sliced with an architectural espresso brown diagonal wrap line. Minimalist luxury at its finest.', 'Structured Linen Blend', 5000.00, 'KSH', '/images/espresso-wrap.png', '52, 54, 56, 58, 60', 'Cream & Espresso', FALSE, TRUE),

(10, 2, 'Sage Meadow & Ivory Duo-Tone Abaya', 'sage-meadow-ivory-duo-tone-abaya', 'Pastel green and pearl white panel robe with matching scarf', 'A serene everyday favorite that balances gentle sage green with pristine ivory. Includes integrated hijab and pockets for modern functionality.', 'Soft Washed Cotton-Nida', 5000.00, 'KSH', '/images/sage-contrast.png', '52, 54, 56, 58, 60', 'Sage Green & Ivory', FALSE, TRUE),

(11, 4, 'Sky Blue Satin Kimono with Crystal Trim', 'sky-blue-satin-kimono-crystal-trim', 'Lustrous sky blue open abaya framed with shimmering crystal beading', 'Catching the light with every gesture, this lustrous satin kimono layers over an included inner slip dress. Finished with hand-applied crystal beading along all hemlines.', 'Lustrous Silk Satin', 5000.00, 'KSH', '/images/sky-blue-silk.png', '52, 54, 56, 58, 60', 'Sky Blue Satin', FALSE, TRUE),

(12, 1, 'Butter Yellow Pleated Chiffon Gown Abaya', 'butter-yellow-pleated-chiffon-gown-abaya', 'Ethereal sunshine yellow ruched waist maxi with scarf', 'A dreamy, feminine piece featuring delicate smocked bodice gathering that flows into a tiered maxi skirt. Soft on the skin and mesmerizing in motion.', 'Fine Swiss Chiffon', 5000.00, 'KSH', '/images/butter-yellow.png', '52, 54, 56, 58, 60', 'Butter Yellow', TRUE, TRUE),

(13, 3, 'Mocha Starlight Beaded Evening Abaya', 'mocha-starlight-beaded-evening-abaya', 'Glittering mocha taupe gown with crystal starburst embroidery', 'A red-carpet ready occasion abaya featuring thousands of micro-crystal beads over warm mocha tulle, lined with opaque silk crepe for complete coverage.', 'Mocha Tulle & Silk Crepe', 5000.00, 'KSH', '/images/mocha-embellished.png', '52, 54, 56, 58, 60', 'Mocha Starlight', FALSE, TRUE),

(14, 2, 'Midnight Black Cascading Ruffle Abaya', 'midnight-black-cascading-ruffle-abaya', 'Sculptural black couture abaya with vertical flamenco ruffles', 'The quintessential black abaya elevated with dramatic vertical side ruffles from shoulder to hem. Bold, iconic, and intensely flattering.', 'Midnight Black Korean Nida', 5000.00, 'KSH', '/images/midnight-ruffle.png', '52, 54, 56, 58, 60', 'Midnight Jet Black', TRUE, TRUE),

(15, 5, 'Desert Amber Premium Chiffon Hijab', 'desert-amber-premium-chiffon-hijab', 'Featherweight breathable chiffon hijab with flawless drape', 'Our signature non-slip chiffon scarf in warm desert amber. Hemmed with microscopic baby seams for a sleek, pinch-free fold around the face.', 'Featherlight Chiffon', 1200.00, 'KSH', '/images/terracotta-hijab.png', 'One Size (180cm x 75cm)', 'Desert Amber', FALSE, FALSE)
ON DUPLICATE KEY UPDATE name=VALUES(name);
