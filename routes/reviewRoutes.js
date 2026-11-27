const express = require('express');
const router = express.Router();
const db = require('../database/db');

// GET /api/reviews
router.get('/reviews', async (req, res) => {
  try {
    if (db.isConnected) {
      const [rows] = await db.query('SELECT * FROM reviews ORDER BY id DESC LIMIT 20');
      return res.json({ success: true, reviews: rows });
    }
    return res.json({ success: true, reviews: db.memoryDb.reviews });
  } catch (err) {
    console.error('Error fetching reviews:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/reviews - Add customer review
router.post('/reviews', async (req, res) => {
  try {
    const { customer_name, rating, comment, favorite_item } = req.body;
    if (!customer_name || !rating || !comment) {
      return res.status(400).json({ success: false, message: 'Name, rating, and comment are required.' });
    }

    const colors = ['#f43f5e', '#ec4899', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b'];
    const avatar_color = colors[Math.floor(Math.random() * colors.length)];

    if (db.isConnected) {
      const [result] = await db.query(
        'INSERT INTO reviews (customer_name, avatar_color, rating, comment, favorite_item) VALUES (?, ?, ?, ?, ?)',
        [customer_name, avatar_color, parseInt(rating), comment, favorite_item || 'Signature Sundae']
      );
      return res.status(201).json({
        success: true,
        message: 'Thank you for your sweet review!',
        review: { id: result.insertId, customer_name, avatar_color, rating: parseInt(rating), comment, favorite_item }
      });
    }

    const newRev = {
      id: db.memoryDb.reviews.length + 1,
      customer_name,
      avatar_color,
      rating: parseInt(rating),
      comment,
      favorite_item: favorite_item || 'Signature Sundae',
      created_at: new Date().toISOString()
    };
    db.memoryDb.reviews.unshift(newRev);

    return res.status(201).json({
      success: true,
      message: 'Thank you for your sweet review!',
      review: newRev
    });
  } catch (err) {
    console.error('Review submission error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/contact - Submit inquiry
router.post('/contact', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Name, email, and message are required.' });
    }

    if (db.isConnected) {
      await db.query(
        'INSERT INTO contact_inquiries (name, email, subject, message) VALUES (?, ?, ?, ?)',
        [name, email, subject || 'Store Inquiry', message]
      );
    } else {
      db.memoryDb.contact_inquiries.push({
        id: db.memoryDb.contact_inquiries.length + 1,
        name,
        email,
        subject: subject || 'Store Inquiry',
        message,
        created_at: new Date().toISOString()
      });
    }

    return res.json({
      success: true,
      message: 'Thank you for contacting Creamy Dreams! Our dessert masters will get back to you shortly.'
    });
  } catch (err) {
    console.error('Contact inquiry error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/store-info
router.get('/store-info', (req, res) => {
  res.json({
    shopName: 'Creamy Dreams Artisanal Parlor',
    tagline: 'Handcrafted Happiness in Every Scoop',
    address: '124 Sweet Haven Blvd, Scoop District, NY 10012',
    phone: '+1 (555) 726-6799',
    email: 'hello@creamydreams.com',
    hours: {
      mon_thu: '11:00 AM - 10:00 PM',
      fri_sat: '11:00 AM - 11:30 PM',
      sunday: '12:00 PM - 9:30 PM'
    },
    socials: {
      instagram: '@creamydreamsshop',
      tiktok: '@creamydreams',
      facebook: 'CreamyDreamsOfficial'
    }
  });
});

module.exports = router;
