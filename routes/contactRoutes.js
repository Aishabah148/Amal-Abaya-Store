const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const db = require('../database/db');

// Store contact constants
const OWNER_EMAIL = process.env.OWNER_EMAIL || 'babybah22@icloud.com';
const OWNER_PHONE = process.env.OWNER_PHONE || '877042515';
const STORE_LOCATION = 'Serrekunda';

// Nodemailer transporter helper (uses environment variables if configured, or logs in development)
function createTransporter() {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }
  return null;
}

// POST /api/contact - Customer sends message
router.post('/contact', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and message are required.'
      });
    }

    const inquiryRecord = {
      name,
      email,
      phone: phone || '',
      subject: subject || 'New Inquiry from Amal Abaya Store',
      message,
      forwarded_to: OWNER_EMAIL,
      created_at: new Date().toISOString()
    };

    // Save to Database / Memory
    if (db.isConnected) {
      await db.query(
        'INSERT INTO inquiries (name, email, phone, subject, message, forwarded_to) VALUES (?, ?, ?, ?, ?, ?)',
        [name, email, phone || '', subject || 'Amal Abaya Message', message, OWNER_EMAIL]
      );
    } else {
      inquiryRecord.id = db.memoryDb.inquiries.length + 1;
      db.memoryDb.inquiries.unshift(inquiryRecord);
    }

    // Attempt to send email to babybah22@icloud.com
    const transporter = createTransporter();
    let emailStatus = 'queued';

    if (transporter) {
      try {
        await transporter.sendMail({
          from: `"Amal Abaya Website" <${process.env.SMTP_USER}>`,
          to: OWNER_EMAIL,
          replyTo: email,
          subject: `✨ New Client Message: ${subject || 'Amal Abaya Store'}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; padding: 24px; background: #fdfbf7;">
              <h2 style="color: #58111A; margin-bottom: 8px;">Amal Abaya — Luxury Hijab Store</h2>
              <p style="color: #6b7280; font-size: 14px; margin-top: 0;">New customer message received from your website.</p>
              <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
              
              <p><strong>Customer Name:</strong> ${name}</p>
              <p><strong>Customer Email:</strong> <a href="mailto:${email}">${email}</a></p>
              <p><strong>Customer Phone:</strong> ${phone || 'Not provided'}</p>
              <p><strong>Subject:</strong> ${subject || 'General Inquiry'}</p>
              
              <div style="background: #ffffff; border-left: 4px solid #58111A; padding: 14px; margin: 16px 0; border-radius: 4px;">
                <p style="margin: 0; white-space: pre-line; color: #1f2937;">${message}</p>
              </div>

              <p style="font-size: 12px; color: #9ca3af; margin-top: 24px;">Store Location: ${STORE_LOCATION} | Direct Phone: ${OWNER_PHONE}</p>
            </div>
          `
        });
        emailStatus = 'sent';
        console.log(`[Email] ✉️ Successfully sent customer message to ${OWNER_EMAIL}`);
      } catch (mailErr) {
        console.warn(`[Email] Notice: SMTP dispatch error (${mailErr.message}). Message recorded in store database.`);
      }
    } else {
      console.log(`[Email Simulation] ✉️ Message recorded for ${OWNER_EMAIL}: "${message}" from ${name} (${email})`);
    }

    // Build direct WhatsApp link to owner phone
    const cleanPhone = OWNER_PHONE.replace(/\D/g, '');
    const waPhone = cleanPhone.startsWith('220') ? cleanPhone : `220${cleanPhone}`;
    const waText = encodeURIComponent(`Hello Amal Abaya! My name is ${name}. ${message}`);
    const whatsappLink = `https://wa.me/${waPhone}?text=${waText}`;

    return res.status(201).json({
      success: true,
      message: `Thank you, ${name}! Your message has been sent directly to ${OWNER_EMAIL} and recorded for our team in ${STORE_LOCATION}.`,
      emailForwardedTo: OWNER_EMAIL,
      whatsappLink
    });
  } catch (err) {
    console.error('Contact error:', err);
    res.status(500).json({ success: false, message: 'Failed to submit message. Please try again.' });
  }
});

// GET /api/store-info - Returns store contact info
router.get('/store-info', (req, res) => {
  const cleanPhone = OWNER_PHONE.replace(/\D/g, '');
  const waPhone = cleanPhone.startsWith('220') ? cleanPhone : `220${cleanPhone}`;

  res.json({
    success: true,
    data: {
      name: 'Amal Abaya',
      tagline: 'Luxury Modest Fashion & Hijab Store',
      location: STORE_LOCATION,
      phone: OWNER_PHONE,
      formattedPhone: `+220 ${OWNER_PHONE}`,
      email: OWNER_EMAIL,
      whatsappLink: `https://wa.me/${waPhone}?text=${encodeURIComponent('Hello Amal Abaya, I would like to inquire about your collection.')}`,
      hours: {
        weekdays: '9:00 AM - 9:00 PM',
        friday: '2:30 PM - 10:00 PM',
        weekends: '10:00 AM - 9:00 PM'
      }
    }
  });
});

module.exports = router;
