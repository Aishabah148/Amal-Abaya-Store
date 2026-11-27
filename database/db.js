const mysql = require('mysql2/promise');
require('dotenv').config();

// Built-in seed data for Amal Abaya Luxury Store
const memoryDb = {
  categories: [
    { id: 1, name: 'New Arrivals', slug: 'new-arrivals', description: 'Our latest haute-couture modest silhouettes' },
    { id: 2, name: 'Luxury Abayas', slug: 'luxury-abayas', description: 'Timeless flowing abayas crafted from the finest Nida and satin' },
    { id: 3, name: 'Embroidered & Occasion', slug: 'embroidered-occasion', description: 'Hand-stitched threadwork and lace details for momentous events' },
    { id: 4, name: 'Two-Piece Sets & Kaftans', slug: 'two-piece-kaftans', description: 'Coordinated inner slip and open cape ensembles' },
    { id: 5, name: 'Premium Hijabs', slug: 'premium-hijabs', description: 'Breathable chiffon and modal hijabs with fluid drape' }
  ],
  products: [
    {
      id: 1,
      category_id: 1,
      category_name: 'New Arrivals',
      name: 'Royal Medina Pure White Abaya',
      slug: 'royal-medina-pure-white-abaya',
      tagline: 'Exquisite pure white bridal & Eid masterpiece with embroidered cuffs',
      description: 'Crafted from ethereal snow-white crepe with intricate self-tone floral embroidery on the bell sleeves. Designed for serene elegance and unforgettable grace.',
      fabric: 'Imperial Dubai Crepe',
      price: 5000.00,
      currency: 'KSH',
      image_url: '/images/hero-white-abaya.png',
      available_sizes: '52, 54, 56, 58, 60',
      color_name: 'Pure Pearl White',
      is_new_arrival: 1,
      is_featured: 1
    },
    {
      id: 2,
      category_id: 3,
      category_name: 'Embroidered & Occasion',
      name: 'Sahara Rust Embroidered Staircase Abaya',
      slug: 'sahara-rust-embroidered-staircase-abaya',
      tagline: 'Rich amber orange robe with hand-threaded ivory borders',
      description: 'A majestic terracotta rust silhouette accented with geometric Moroccan-inspired white thread embroidery along the front placket and cuff hems. Includes matching scarf.',
      fabric: 'Heavy Nida Silk',
      price: 5000.00,
      currency: 'KSH',
      image_url: '/images/amber-embroidered.png',
      available_sizes: '52, 54, 56, 58, 60',
      color_name: 'Sahara Rust',
      is_new_arrival: 1,
      is_featured: 1
    },
    {
      id: 3,
      category_id: 2,
      category_name: 'Luxury Abayas',
      name: 'Olive Garden Draped Silhouette Abaya',
      slug: 'olive-garden-draped-silhouette-abaya',
      tagline: 'Fluid batwing drape in deep olive green',
      description: 'An effortless, breathable wide-cut kimono abaya with a cascading front sash and tailored wrists. Perfect for both elevated daywear and sunset dinners.',
      fabric: 'Matte Japanese Crepe',
      price: 5000.00,
      currency: 'KSH',
      image_url: '/images/olive-drape.png',
      available_sizes: '52, 54, 56, 58, 60',
      color_name: 'Olive Green',
      is_new_arrival: 1,
      is_featured: 1
    },
    {
      id: 4,
      category_id: 2,
      category_name: 'Luxury Abayas',
      name: 'Imperial Plum Wine Flowing Abaya',
      slug: 'imperial-plum-wine-flowing-abaya',
      tagline: 'Rich burgundy wine kaftan with voluminous bell cut',
      description: 'Radiating regal confidence, this deep maroon/plum gown flows gracefully with every step. Made from light-catching soft Nida that drapes like liquid silk.',
      fabric: 'Royal Nida Silk',
      price: 5000.00,
      currency: 'KSH',
      image_url: '/images/plum-wine.png',
      available_sizes: '52, 54, 56, 58, 60',
      color_name: 'Burgundy Wine',
      is_new_arrival: 1,
      is_featured: 1
    },
    {
      id: 5,
      category_id: 3,
      category_name: 'Embroidered & Occasion',
      name: 'Dusty Rose & Magenta Leaf Lace Abaya',
      slug: 'dusty-rose-magenta-leaf-lace-abaya',
      tagline: 'Romantic mauve silhouette with sculpted vine lace trims',
      description: 'Sophisticated dusty pink abaya adorned with rich fuchsia-magenta leaf appliques tracing down the lapels and sleeve cuffs. Complemented with a chiffon hijab.',
      fabric: 'Premium Soft Chiffon',
      price: 5000.00,
      currency: 'KSH',
      image_url: '/images/dusty-rose-lace.png',
      available_sizes: '52, 54, 56, 58, 60',
      color_name: 'Dusty Rose & Magenta',
      is_new_arrival: 1,
      is_featured: 1
    },
    {
      id: 6,
      category_id: 2,
      category_name: 'Luxury Abayas',
      name: 'Caspian Denim Blue Pleated Maxi Abaya',
      slug: 'caspian-denim-blue-pleated-maxi-abaya',
      tagline: 'Contemporary royal blue abaya with ruffled flare cuffs',
      description: 'A modern, vibrant approach to modest dressing featuring empire waist pleats, delicate ruffle wristbands, and a matching artisanal tie-dye chiffon headscarf.',
      fabric: 'Lightweight Summer Linen',
      price: 5000.00,
      currency: 'KSH',
      image_url: '/images/royal-blue.png',
      available_sizes: '52, 54, 56, 58, 60',
      color_name: 'Caspian Blue',
      is_new_arrival: 1,
      is_featured: 1
    },
    {
      id: 7,
      category_id: 4,
      category_name: 'Two-Piece Sets & Kaftans',
      name: 'Two-Tone Berry & Blush Palace Kaftan',
      slug: 'two-tone-berry-blush-palace-kaftan',
      tagline: 'Dramatic color-block kaftan with blush pink underlay',
      description: 'A show-stopping two-tone piece featuring an overarching deep mulberry cape draped over an accordion pleated blush skirt. Designed for grand galas.',
      fabric: 'Double-Layered Georgette',
      price: 5000.00,
      currency: 'KSH',
      image_url: '/images/two-tone-berry.jpg',
      available_sizes: '52, 54, 56, 58, 60',
      color_name: 'Berry & Soft Blush',
      is_new_arrival: 0,
      is_featured: 1
    },
    {
      id: 8,
      category_id: 4,
      category_name: 'Two-Piece Sets & Kaftans',
      name: 'Peach & Terracotta Chiffon Two-Piece Set',
      slug: 'peach-terracotta-chiffon-two-piece-set',
      tagline: 'Dual-layer warm peach & burnt orange ensemble with matching scarf',
      description: 'Harmonious split tones of soft apricot and warm clay in a dual-layer cape dress. Breathable, breezy, and effortlessly photogenic.',
      fabric: 'Airflow Chiffon',
      price: 5000.00,
      currency: 'KSH',
      image_url: '/images/peach-chiffon-set.png',
      available_sizes: '52, 54, 56, 58, 60',
      color_name: 'Peach & Terracotta',
      is_new_arrival: 0,
      is_featured: 1
    },
    {
      id: 9,
      category_id: 2,
      category_name: 'Luxury Abayas',
      name: 'Espresso & Cream Diagonal Wrap Abaya',
      slug: 'espresso-cream-diagonal-wrap-abaya',
      tagline: 'Modern asymmetric color-block with deep chocolate borders',
      description: 'Crisp cream tailored outer robe sliced with an architectural espresso brown diagonal wrap line. Minimalist luxury at its finest.',
      fabric: 'Structured Linen Blend',
      price: 5000.00,
      currency: 'KSH',
      image_url: '/images/espresso-wrap.png',
      available_sizes: '52, 54, 56, 58, 60',
      color_name: 'Cream & Espresso',
      is_new_arrival: 0,
      is_featured: 1
    },
    {
      id: 10,
      category_id: 2,
      category_name: 'Luxury Abayas',
      name: 'Sage Meadow & Ivory Duo-Tone Abaya',
      slug: 'sage-meadow-ivory-duo-tone-abaya',
      tagline: 'Pastel green and pearl white panel robe with matching scarf',
      description: 'A serene everyday favorite that balances gentle sage green with pristine ivory. Includes integrated hijab and pockets for modern functionality.',
      fabric: 'Soft Washed Cotton-Nida',
      price: 5000.00,
      currency: 'KSH',
      image_url: '/images/sage-contrast.png',
      available_sizes: '52, 54, 56, 58, 60',
      color_name: 'Sage Green & Ivory',
      is_new_arrival: 0,
      is_featured: 1
    },
    {
      id: 11,
      category_id: 4,
      category_name: 'Two-Piece Sets & Kaftans',
      name: 'Sky Blue Satin Kimono with Crystal Trim',
      slug: 'sky-blue-satin-kimono-crystal-trim',
      tagline: 'Lustrous sky blue open abaya framed with shimmering crystal beading',
      description: 'Catching the light with every gesture, this lustrous satin kimono layers over an included inner slip dress. Finished with hand-applied crystal beading along all hemlines.',
      fabric: 'Lustrous Silk Satin',
      price: 5000.00,
      currency: 'KSH',
      image_url: '/images/sky-blue-silk.png',
      available_sizes: '52, 54, 56, 58, 60',
      color_name: 'Sky Blue Satin',
      is_new_arrival: 0,
      is_featured: 1
    },
    {
      id: 12,
      category_id: 1,
      category_name: 'New Arrivals',
      name: 'Butter Yellow Pleated Chiffon Gown Abaya',
      slug: 'butter-yellow-pleated-chiffon-gown-abaya',
      tagline: 'Ethereal sunshine yellow ruched waist maxi with scarf',
      description: 'A dreamy, feminine piece featuring delicate smocked bodice gathering that flows into a tiered maxi skirt. Soft on the skin and mesmerizing in motion.',
      fabric: 'Fine Swiss Chiffon',
      price: 5000.00,
      currency: 'KSH',
      image_url: '/images/butter-yellow.png',
      available_sizes: '52, 54, 56, 58, 60',
      color_name: 'Butter Yellow',
      is_new_arrival: 1,
      is_featured: 1
    },
    {
      id: 13,
      category_id: 3,
      category_name: 'Embroidered & Occasion',
      name: 'Mocha Starlight Beaded Evening Abaya',
      slug: 'mocha-starlight-beaded-evening-abaya',
      tagline: 'Glittering mocha taupe gown with crystal starburst embroidery',
      description: 'A red-carpet ready occasion abaya featuring thousands of micro-crystal beads over warm mocha tulle, lined with opaque silk crepe for complete coverage.',
      fabric: 'Mocha Tulle & Silk Crepe',
      price: 5000.00,
      currency: 'KSH',
      image_url: '/images/mocha-embellished.png',
      available_sizes: '52, 54, 56, 58, 60',
      color_name: 'Mocha Starlight',
      is_new_arrival: 0,
      is_featured: 1
    },
    {
      id: 14,
      category_id: 2,
      category_name: 'Luxury Abayas',
      name: 'Midnight Black Cascading Ruffle Abaya',
      slug: 'midnight-black-cascading-ruffle-abaya',
      tagline: 'Sculptural black couture abaya with vertical flamenco ruffles',
      description: 'The quintessential black abaya elevated with dramatic vertical side ruffles from shoulder to hem. Bold, iconic, and intensely flattering.',
      fabric: 'Midnight Black Korean Nida',
      price: 5000.00,
      currency: 'KSH',
      image_url: '/images/midnight-ruffle.png',
      available_sizes: '52, 54, 56, 58, 60',
      color_name: 'Midnight Jet Black',
      is_new_arrival: 1,
      is_featured: 1
    },
    {
      id: 15,
      category_id: 5,
      category_name: 'Premium Hijabs',
      name: 'Desert Amber Premium Chiffon Hijab',
      slug: 'desert-amber-premium-chiffon-hijab',
      tagline: 'Featherweight breathable chiffon hijab with flawless drape',
      description: 'Our signature non-slip chiffon scarf in warm desert amber. Hemmed with microscopic baby seams for a sleek, pinch-free fold around the face.',
      fabric: 'Featherlight Chiffon',
      price: 1200.00,
      currency: 'KSH',
      image_url: '/images/terracotta-hijab.png',
      available_sizes: 'One Size (180cm x 75cm)',
      color_name: 'Desert Amber',
      is_new_arrival: 0,
      is_featured: 0
    }
  ],
  orders: [],
  inquiries: []
};

let pool = null;
let isConnected = false;

async function initDb() {
  const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'amal_abaya_db',
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  };

  try {
    pool = mysql.createPool(dbConfig);
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    isConnected = true;
    console.log(`[Database] 🧕 Connected successfully to MySQL (${dbConfig.database} on ${dbConfig.host})`);
  } catch (err) {
    isConnected = false;
    console.warn(`[Database] ⚠️ MySQL Connection failed (${err.code || err.message}).`);
    console.info('[Database] ✨ Running with built-in Seed Data engine so Amal Abaya works seamlessly right away!');
  }
}

initDb();

module.exports = {
  get pool() { return pool; },
  get isConnected() { return isConnected; },
  memoryDb,
  query: async (sql, params = []) => {
    if (isConnected && pool) {
      return pool.query(sql, params);
    }
    throw new Error('MySQL not connected, use memoryDb handler.');
  }
};
