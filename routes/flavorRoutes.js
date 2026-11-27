const express = require('express');
const router = express.Router();
const db = require('../database/db');

// GET /api/categories
router.get('/categories', async (req, res) => {
  try {
    if (db.isConnected) {
      const [rows] = await db.query('SELECT * FROM categories ORDER BY id ASC');
      return res.json({ success: true, data: rows });
    }
    return res.json({ success: true, data: db.memoryDb.categories });
  } catch (err) {
    console.error('Error fetching categories:', err);
    return res.json({ success: true, data: db.memoryDb.categories });
  }
});

// GET /api/flavors (products)
router.get('/flavors', async (req, res) => {
  const { category, search, featured } = req.query;

  try {
    if (db.isConnected) {
      let sql = `
        SELECT p.*, c.name AS category_name, c.slug AS category_slug 
        FROM products p
        JOIN categories c ON p.category_id = c.id
        WHERE p.in_stock = TRUE
      `;
      const params = [];

      if (category && category !== 'all') {
        sql += ` AND c.slug = ?`;
        params.push(category);
      }

      if (featured === 'true') {
        sql += ` AND p.is_featured = TRUE`;
      }

      if (search) {
        sql += ` AND (p.name LIKE ? OR p.tagline LIKE ? OR p.description LIKE ?)`;
        const q = `%${search}%`;
        params.push(q, q, q);
      }

      sql += ` ORDER BY p.id ASC`;

      const [rows] = await db.query(sql, params);
      return res.json({ success: true, count: rows.length, data: rows });
    }

    // Fallback in-memory query
    let items = [...db.memoryDb.products];
    if (category && category !== 'all') {
      items = items.filter(i => {
        const cat = db.memoryDb.categories.find(c => c.id === i.category_id);
        return cat && cat.slug === category;
      });
    }
    if (featured === 'true') {
      items = items.filter(i => i.is_featured);
    }
    if (search) {
      const s = search.toLowerCase();
      items = items.filter(i => 
        i.name.toLowerCase().includes(s) || 
        (i.tagline && i.tagline.toLowerCase().includes(s)) ||
        (i.description && i.description.toLowerCase().includes(s))
      );
    }

    return res.json({ success: true, count: items.length, data: items });
  } catch (err) {
    console.error('Error fetching products:', err);
    return res.json({ success: true, count: db.memoryDb.products.length, data: db.memoryDb.products });
  }
});

// GET /api/flavors/:id
router.get('/flavors/:id', async (req, res) => {
  const { id } = req.params;
  try {
    if (db.isConnected) {
      const isNum = !isNaN(parseInt(id));
      const sql = isNum 
        ? 'SELECT p.*, c.name AS category_name FROM products p JOIN categories c ON p.category_id = c.id WHERE p.id = ?'
        : 'SELECT p.*, c.name AS category_name FROM products p JOIN categories c ON p.category_id = c.id WHERE p.slug = ?';
      const [rows] = await db.query(sql, [id]);
      if (rows.length > 0) {
        return res.json({ success: true, data: rows[0] });
      }
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    const item = db.memoryDb.products.find(p => p.id == id || p.slug === id);
    if (item) {
      return res.json({ success: true, data: item });
    }
    return res.status(404).json({ success: false, message: 'Item not found' });
  } catch (err) {
    console.error('Error fetching flavor:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/builder-ingredients
router.get('/builder-ingredients', async (req, res) => {
  try {
    if (db.isConnected) {
      const [rows] = await db.query('SELECT * FROM toppings WHERE in_stock = TRUE ORDER BY id ASC');
      const grouped = {
        vessels: rows.filter(r => r.category === 'vessel'),
        flavors: rows.filter(r => r.category === 'flavor'),
        toppings: rows.filter(r => r.category === 'topping'),
        drizzles: rows.filter(r => r.category === 'drizzle')
      };
      return res.json({ success: true, data: grouped });
    }

    const rows = db.memoryDb.toppings;
    const grouped = {
      vessels: rows.filter(r => r.category === 'vessel'),
      flavors: rows.filter(r => r.category === 'flavor'),
      toppings: rows.filter(r => r.category === 'topping'),
      drizzles: rows.filter(r => r.category === 'drizzle')
    };
    return res.json({ success: true, data: grouped });
  } catch (err) {
    console.error('Error fetching builder ingredients:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
