# 🧕 Amal Abaya — Luxury Hijab & Modest Fashion Store

A full-stack, haute-couture e-commerce web application for **Amal Abaya**, designed with editorial sophistication matching high-end Vogue & Dubai modest fashion houses.

- **Atelier Location:** Serrekunda, The Gambia  
- **Direct Phone & WhatsApp:** +220 877042515 (`877042515`)  
- **Official Inquiries Email:** `babybah22@icloud.com`  

---

## ✨ Features & Architecture

1. **Split Hero Section (Exact Match to Your Reference Image)**:
   - Left side: Deep royal maroon (`#58111A`) luxury block with typography:
     > **DISCOVER AMAL'S LUXURY ABAYA COLLECTION**  
     > *Modest Elegance & Timeless Grace, Handcrafted in Serrekunda.*  
     > `[ SHOP NOW ]`
   - Right side: Full-height portrait of the **Royal Medina Pure White Abaya** (the first image uploaded).

2. **Editorial "New Arrivals" Grid**:
   - Clean 3-column minimalist layout matching your reference screenshot.
   - Clean prices: `KSH 5000.` with clear titles.
   - Quick view with size selection (52, 54, 56, 58, 60).
   - Centered **"SEE ALL PRODUCTS"** button in signature maroon.

3. **Complete Haute Gallery (15 Uploaded Pieces)**:
   - Filter by categories: *All*, *Luxury Abayas*, *Embroidered & Occasion*, *Two-Piece Sets & Kaftans*, *Premium Hijabs*.
   - Live search by color, fabric, and style.

4. **Instant Messages to Email (`babybah22@icloud.com`) & Phone (`877042515`)**:
   - Contact form sends inquiries directly to `babybah22@icloud.com`.
   - **Direct WhatsApp Order Button**: Customers can click 1 button to send their exact order, sizes, and message directly to your phone WhatsApp (`+220 877042515`).

5. **Size Reference Guide**:
   - Tailored for heights 5'0" through 5'8"+ with sizes 52, 54, 56, 58, and 60.

6. **Full-Stack Backend**:
   - **Node.js & Express.js** server (`server.js`).
   - Modular routes for products, orders, and inquiries.
   - **MySQL Database** schema (`database/schema.sql`) with seamless built-in fallback engine (`database/db.js`) so the store runs smoothly without requiring manual DB configuration.

---

## 📁 Project Structure

```text
Name-of-the-first-project/
├── database/
│   ├── db.js             # MySQL connection pool & built-in fallback engine
│   └── schema.sql        # Database schema for products, orders, inquiries
├── public/               # Frontend served by Express
│   ├── css/
│   │   └── style.css     # Luxury serif typography & animations
│   ├── images/           # All 15 uploaded high-res abaya images
│   │   ├── hero-white-abaya.png
│   │   ├── amber-embroidered.png
│   │   ├── olive-drape.png
│   │   ├── plum-wine.png
│   │   ├── dusty-rose-lace.png
│   │   ├── royal-blue.png
│   │   ├── two-tone-berry.jpg
│   │   ├── peach-chiffon-set.png
│   │   ├── espresso-wrap.png
│   │   ├── sage-contrast.png
│   │   ├── sky-blue-silk.png
│   │   ├── butter-yellow.png
│   │   ├── mocha-embellished.png
│   │   ├── midnight-ruffle.png
│   │   └── terracotta-hijab.png
│   ├── js/
│   │   └── app.js        # Catalog, size selection, WhatsApp order dispatch
│   └── index.html        # Storefront strictly matching reference screenshot
├── routes/
│   ├── productRoutes.js  # Product catalog & categories API
│   ├── orderRoutes.js    # Order processing & tracking API
│   └── contactRoutes.js  # Contact form & store info API
├── .env                  # Configuration (phone, email, database)
├── package.json          # Dependencies & scripts
└── server.js             # Express application entrypoint
```

---

## 🚀 Running the Store

In your terminal:
```bash
npm start
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser to experience **Amal Abaya**! 🧕✨
