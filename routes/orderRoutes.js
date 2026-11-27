const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const db = require('../database/db');

const OWNER_EMAIL = process.env.OWNER_EMAIL || 'babybah22@icloud.com';
const OWNER_PHONE = process.env.OWNER_PHONE || '877042515';

function generateOrderCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'AMAL-';
  for (let i = 0; i < 5; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// POST /api/orders - Place a new abaya order
router.post('/', async (req, res) => {
  try {
    const {
      customer_name,
      customer_email,
      customer_phone,
      delivery_city = 'Serrekunda',
      delivery_address,
      order_notes = '',
      items = [],
      channel = 'website'
    } = req.body;

    if (!customer_name || !customer_phone) {
      return res.status(400).json({
        success: false,
        message: 'Name and phone number are required.'
      });
    }

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your shopping bag is empty. Please select an abaya.'
      });
    }

    let subtotal = 0;
    const validatedItems = items.map(item => {
      const unit_price = parseFloat(item.price || 5000);
      const quantity = parseInt(item.quantity || 1);
      const total_price = parseFloat((unit_price * quantity).toFixed(2));
      subtotal += total_price;
      return {
        product_id: item.product_id || item.id || null,
        name: item.name || 'Luxury Abaya',
        size: item.size || '54 (Standard 5ft 4in)',
        color: item.color || item.color_name || 'Standard',
        image_url: item.image_url || '/images/hero-white-abaya.png',
        quantity,
        unit_price,
        total_price
      };
    });

    const delivery_fee = 0.00; // Free delivery in Serrekunda
    const total_amount = subtotal + delivery_fee;
    const order_code = generateOrderCode();

    // Prepare WhatsApp Order Link
    const cleanPhone = OWNER_PHONE.replace(/\D/g, '');
    const waPhone = cleanPhone.startsWith('220') ? cleanPhone : `220${cleanPhone}`;
    
    let waMessage = `✨ *NEW ORDER: ${order_code}*\n`;
    waMessage += `*Customer:* ${customer_name}\n`;
    waMessage += `*Phone:* ${customer_phone}\n`;
    waMessage += `*Address:* ${delivery_address || 'Serrekunda'}\n\n`;
    waMessage += `*Items:*\n`;
    validatedItems.forEach((it, idx) => {
      waMessage += `${idx + 1}. ${it.name} (Size: ${it.size}) x${it.quantity} — KSH ${it.total_price}\n`;
    });
    waMessage += `\n*Total Amount:* KSH ${total_amount.toFixed(2)}`;
    if (order_notes) waMessage += `\n*Notes:* ${order_notes}`;

    const whatsappOrderUrl = `https://wa.me/${waPhone}?text=${encodeURIComponent(waMessage)}`;

    const newOrder = {
      order_code,
      customer_name,
      customer_email: customer_email || 'Not provided',
      customer_phone,
      delivery_city,
      delivery_address: delivery_address || 'Serrekunda Pick-up / Delivery',
      order_notes,
      items: validatedItems,
      subtotal,
      delivery_fee,
      total_amount,
      order_channel: channel,
      status: 'pending',
      created_at: new Date().toISOString()
    };

    // Save to Database / Memory
    if (db.isConnected) {
      await db.query(
        `INSERT INTO orders 
         (order_code, customer_name, customer_email, customer_phone, delivery_city, delivery_address, order_notes, items_json, subtotal, delivery_fee, total_amount, order_channel, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
        [
          order_code,
          customer_name,
          customer_email || '',
          customer_phone,
          delivery_city,
          delivery_address || '',
          order_notes,
          JSON.stringify(validatedItems),
          subtotal,
          delivery_fee,
          total_amount,
          channel
        ]
      );
    } else {
      newOrder.id = db.memoryDb.orders.length + 1;
      db.memoryDb.orders.unshift(newOrder);
    }

    // Attempt email alert to babybah22@icloud.com
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      try {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: process.env.SMTP_PORT || 587,
          secure: false,
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        });

        await transporter.sendMail({
          from: `"Amal Abaya" <${process.env.SMTP_USER}>`,
          to: OWNER_EMAIL,
          subject: `🛍️ New Order #${order_code} from ${customer_name}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; padding: 24px; background: #fffaf7; border-radius: 12px;">
              <h2 style="color: #58111A;">New Order Placed: ${order_code}</h2>
              <p><strong>Customer:</strong> ${customer_name}</p>
              <p><strong>Phone:</strong> ${customer_phone}</p>
              <p><strong>Delivery Location:</strong> ${delivery_address || 'Serrekunda'}</p>
              <hr style="border: 0; border-top: 1px solid #e5e7eb;" />
              <h3>Items:</h3>
              <ul>
                ${validatedItems.map(i => `<li>${i.name} (Size: ${i.size}) x${i.quantity} — KSH ${i.total_price}</li>`).join('')}
              </ul>
              <p><strong>Total:</strong> KSH ${total_amount.toFixed(2)}</p>
            </div>
          `
        });
        console.log(`[Email] ✉️ Sent order alert #${order_code} to ${OWNER_EMAIL}`);
      } catch (err) {
        console.warn(`[Email] SMTP notification notice: ${err.message}`);
      }
    } else {
      console.log(`[Order Log] 🛍️ New order #${order_code} received for ${OWNER_EMAIL}. Total: KSH ${total_amount}`);
    }

    return res.status(201).json({
      success: true,
      message: `Order #${order_code} received! We look forward to adorning you.`,
      order: newOrder,
      whatsappOrderUrl
    });
  } catch (err) {
    console.error('Order error:', err);
    res.status(500).json({ success: false, message: 'Could not complete order. Please try again.' });
  }
});

// GET /api/orders/track/:code
router.get('/track/:code', async (req, res) => {
  const { code } = req.params;
  try {
    if (db.isConnected) {
      const [rows] = await db.query('SELECT * FROM orders WHERE order_code = ?', [code.toUpperCase()]);
      if (rows.length > 0) {
        const order = rows[0];
        if (typeof order.items_json === 'string') {
          order.items = JSON.parse(order.items_json);
        } else {
          order.items = order.items_json;
        }
        return res.json({ success: true, order });
      }
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const order = db.memoryDb.orders.find(o => o.order_code.toUpperCase() === code.toUpperCase());
    if (order) {
      return res.json({ success: true, order });
    }
    return res.status(404).json({ success: false, message: 'Order not found' });
  } catch (err) {
    console.error('Track order error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
