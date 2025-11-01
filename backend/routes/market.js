const express = require('express');
const multer = require('multer');
const path = require('path');
const { query, run } = require('../utils/database');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const router = express.Router();

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Commission rate
const COMMISSION_RATE = 0.02;

// GET /api/market/products - Public endpoint: get all products
router.get('/products', async (req, res) => {
  try {
    const result = await query(`
      SELECT mp.*,
             u.firstname as seller_firstname,
             u.lastname as seller_lastname,
             u.username as seller_username
      FROM market_products mp
      LEFT JOIN users u ON mp.seller_id = u.id
      WHERE mp.status = 'active'
      ORDER BY mp.created_at DESC
    `);

    res.json({ products: result.rows });
  } catch (err) {
    console.error('Get products error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/market/product/:id - View single product details
router.get('/product/:id', async (req, res) => {
  const productId = req.params.id;

  try {
    const result = await query(`
      SELECT mp.*,
             u.firstname as seller_firstname,
             u.lastname as seller_lastname,
             u.username as seller_username,
             u.phone as seller_phone
      FROM market_products mp
      LEFT JOIN users u ON mp.seller_id = u.id
      WHERE mp.id = ? AND mp.status = 'active'
    `, [productId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ product: result.rows[0] });
  } catch (err) {
    console.error('Get product error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/market/add - Auth required: add new product
router.post('/add', authMiddleware, upload.single('image'), async (req, res) => {
  const userId = req.user.id;
  const { name, description, price, category } = req.body;

  if (!name || !price || !category) {
    return res.status(400).json({ message: 'Name, price, and category are required' });
  }

  // Check if user is verified
  const userResult = await query('SELECT status FROM users WHERE id = ?', [userId]);
  if (userResult.rows[0].status !== 'approved') {
    return res.status(403).json({ message: 'Only verified KEDI members can sell products' });
  }

  const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const result = await run(
      `INSERT INTO market_products (seller_id, name, description, price, category, image_url, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [userId, name, description || '', parseFloat(price), category, imageUrl]
    );

    res.status(201).json({
      message: 'Product added successfully, pending admin approval',
      productId: result.lastID
    });
  } catch (err) {
    console.error('Add product error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/market/buy/:id - Auth required: buy product using wallet
router.post('/buy/:id', authMiddleware, async (req, res) => {
  const buyerId = req.user.id;
  const productId = req.params.id;

  try {
    // Get product details
    const productResult = await query(
      'SELECT * FROM market_products WHERE id = ? AND status = ?',
      [productId, 'active']
    );

    if (productResult.rows.length === 0) {
      return res.status(404).json({ message: 'Product not found or not available' });
    }

    const product = productResult.rows[0];

    // Check if buyer is trying to buy their own product
    if (product.seller_id === buyerId) {
      return res.status(400).json({ message: 'You cannot buy your own product' });
    }

    // Check buyer balance
    const buyerResult = await query('SELECT estimated_balance FROM users WHERE id = ?', [buyerId]);
    const buyerBalance = buyerResult.rows[0].estimated_balance || 0;

    if (buyerBalance < product.price) {
      return res.status(400).json({ message: 'Insufficient wallet balance' });
    }

    // Calculate commission and amounts
    const commission = product.price * COMMISSION_RATE;
    const sellerAmount = product.price - commission;

    // Start transaction
    await query('BEGIN');

    try {
      // Deduct from buyer
      await run(
        'UPDATE users SET estimated_balance = estimated_balance - ? WHERE id = ?',
        [product.price, buyerId]
      );

      // Add to seller (minus commission)
      await run(
        'UPDATE users SET estimated_balance = estimated_balance + ? WHERE id = ?',
        [sellerAmount, product.seller_id]
      );

      // Add commission to KEDI main account (assuming admin user with ID 1)
      await run(
        'UPDATE users SET estimated_balance = estimated_balance + ? WHERE role = ?',
        [commission, 'admin']
      );

      // Create order record
      await run(
        `INSERT INTO market_orders (buyer_id, seller_id, product_id, amount, commission, status)
         VALUES (?, ?, ?, ?, ?, 'completed')`,
        [buyerId, product.seller_id, productId, product.price, commission]
      );

      // Mark product as sold (optional - could remove from marketplace)
      await run('UPDATE market_products SET status = ? WHERE id = ?', ['sold', productId]);

      await query('COMMIT');

      res.json({
        message: 'Purchase successful!',
        details: {
          amount: product.price,
          commission: commission,
          sellerReceived: sellerAmount
        }
      });

    } catch (err) {
      await query('ROLLBACK');
      throw err;
    }

  } catch (err) {
    console.error('Buy product error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/market/my-products - Auth required: get products by logged-in user
router.get('/my-products', authMiddleware, async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await query(`
      SELECT mp.*,
             (SELECT COUNT(*) FROM market_orders WHERE product_id = mp.id AND status = 'completed') as sales_count,
             (SELECT SUM(amount) FROM market_orders WHERE product_id = mp.id AND status = 'completed') as total_sales
      FROM market_products mp
      WHERE mp.seller_id = ?
      ORDER BY mp.created_at DESC
    `, [userId]);

    res.json({ products: result.rows });
  } catch (err) {
    console.error('Get my products error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin routes

// GET /api/market/admin/products - Admin: get all products
router.get('/admin/products', adminMiddleware, async (req, res) => {
  try {
    const result = await query(`
      SELECT mp.*,
             u.firstname as seller_firstname,
             u.lastname as seller_lastname,
             u.username as seller_username
      FROM market_products mp
      LEFT JOIN users u ON mp.seller_id = u.id
      ORDER BY mp.created_at DESC
    `);

    res.json({ products: result.rows });
  } catch (err) {
    console.error('Admin get products error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PATCH /api/market/admin/approve/:id - Admin: approve product
router.patch('/admin/approve/:id', adminMiddleware, async (req, res) => {
  const productId = req.params.id;

  try {
    await run('UPDATE market_products SET status = ? WHERE id = ?', ['active', productId]);
    res.json({ message: 'Product approved successfully' });
  } catch (err) {
    console.error('Approve product error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PATCH /api/market/admin/reject/:id - Admin: reject product
router.patch('/admin/reject/:id', adminMiddleware, async (req, res) => {
  const productId = req.params.id;

  try {
    await run('UPDATE market_products SET status = ? WHERE id = ?', ['rejected', productId]);
    res.json({ message: 'Product rejected' });
  } catch (err) {
    console.error('Reject product error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/market/admin/orders - Admin: get all orders
router.get('/admin/orders', adminMiddleware, async (req, res) => {
  try {
    const result = await query(`
      SELECT mo.*,
             mp.name as product_name,
             b.firstname as buyer_firstname, b.lastname as buyer_lastname, b.username as buyer_username,
             s.firstname as seller_firstname, s.lastname as seller_lastname, s.username as seller_username
      FROM market_orders mo
      LEFT JOIN market_products mp ON mo.product_id = mp.id
      LEFT JOIN users b ON mo.buyer_id = b.id
      LEFT JOIN users s ON mo.seller_id = s.id
      ORDER BY mo.created_at DESC
    `);

    res.json({ orders: result.rows });
  } catch (err) {
    console.error('Admin get orders error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/market/admin/stats - Admin: get marketplace statistics
router.get('/admin/stats', adminMiddleware, async (req, res) => {
  try {
    const totalProducts = await query('SELECT COUNT(*) as count FROM market_products');
    const activeProducts = await query('SELECT COUNT(*) as count FROM market_products WHERE status = ?', ['active']);
    const totalOrders = await query('SELECT COUNT(*) as count FROM market_orders');
    const totalCommission = await query('SELECT SUM(commission) as total FROM market_orders WHERE status = ?', ['completed']);

    res.json({
      stats: {
        totalProducts: totalProducts.rows[0].count,
        activeProducts: activeProducts.rows[0].count,
        totalOrders: totalOrders.rows[0].count,
        totalCommission: totalCommission.rows[0].total || 0
      }
    });
  } catch (err) {
    console.error('Admin get stats error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;