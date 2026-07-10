const { db } = require('../config/db');

// --- DASHBOARD ANALYTICS ---

// @desc    Get dashboard analytics & charts data
// @route   GET /api/admin/analytics
// @access  Private/Admin
exports.getDashboardAnalytics = async (req, res, next) => {
  try {
    // 1. Fetch Orders, Users, Products
    const ordersSnap = await db.collection('orders').get();
    const usersSnap = await db.collection('users').get();
    const productsSnap = await db.collection('products').get();

    const orders = [];
    ordersSnap.forEach(doc => orders.push(doc.data()));

    const users = [];
    usersSnap.forEach(doc => users.push(doc.data()));

    const products = [];
    productsSnap.forEach(doc => products.push(doc.data()));

    // 2. Calculations
    const paidOrders = orders.filter(o => o.paymentStatus === 'paid');
    const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total, 0);
    const totalOrdersCount = orders.length;
    const totalCustomersCount = users.filter(u => u.role !== 'admin').length;

    // 3. Stock Alerts (stock < 15)
    const stockAlerts = products
      .filter(p => p.stock < 15)
      .map(p => ({ id: p.id, name: p.name, stock: p.stock }));

    // 4. Sales Trends (Group by Month of current year)
    const monthlySales = {};
    const monthsName = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    // Initialize months
    monthsName.forEach(m => {
      monthlySales[m] = { month: m, sales: 0, revenue: 0 };
    });

    paidOrders.forEach(o => {
      const date = new Date(o.createdAt);
      const monthIndex = date.getMonth();
      const monthName = monthsName[monthIndex];
      if (monthlySales[monthName]) {
        monthlySales[monthName].sales += 1;
        monthlySales[monthName].revenue += parseFloat(o.total.toFixed(2));
      }
    });

    const salesTrend = Object.values(monthlySales);

    // 5. Top Selling Products
    const productSalesCount = {};
    paidOrders.forEach(o => {
      o.items.forEach(item => {
        if (!productSalesCount[item.productId]) {
          productSalesCount[item.productId] = {
            id: item.productId,
            name: item.name,
            salesVolume: 0,
            revenue: 0
          };
        }
        productSalesCount[item.productId].salesVolume += item.quantity;
        productSalesCount[item.productId].revenue += item.price * item.quantity;
      });
    });

    const topProducts = Object.values(productSalesCount)
      .sort((a, b) => b.salesVolume - a.salesVolume)
      .slice(0, 5);

    res.json({
      success: true,
      summary: {
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        ordersCount: totalOrdersCount,
        customersCount: totalCustomersCount,
        productsCount: products.length
      },
      stockAlerts,
      salesTrend,
      topProducts
    });
  } catch (error) {
    next(error);
  }
};

// --- PRODUCT CRUD ---

// @desc    Add a product
// @route   POST /api/admin/products
// @access  Private/Admin
exports.createProduct = async (req, res, next) => {
  try {
    const {
      name,
      category,
      brand,
      color,
      size,
      material,
      windproofRating,
      waterproofRating,
      description,
      specifications,
      warranty,
      price,
      salePrice,
      stock,
      images,
      featured,
      bestseller
    } = req.body;

    if (!name || !category || !price || stock === undefined) {
      return res.status(400).json({ success: false, message: 'Please provide name, category, price, and stock' });
    }

    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const slug = id;

    // Check duplicate
    const checkDoc = await db.collection('products').doc(id).get();
    if (checkDoc.exists) {
      return res.status(400).json({ success: false, message: 'Product with this name/slug already exists' });
    }

    const defaultImages = images && images.length > 0 ? images : [
      'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=800&q=80'
    ];

    const newProduct = {
      id,
      name,
      slug,
      category,
      brand: brand || 'Generic',
      color: color || 'N/A',
      size: size || 'Standard',
      material: material || 'Polyester, Steel',
      windproofRating: parseInt(windproofRating) || 5,
      waterproofRating: parseInt(waterproofRating) || 5,
      description,
      specifications: specifications || {},
      warranty: warranty || '1-Year Warranty',
      price: parseFloat(price),
      salePrice: salePrice ? parseFloat(salePrice) : null,
      stock: parseInt(stock),
      images: defaultImages,
      rating: 5.0,
      reviews: [],
      featured: !!featured,
      bestseller: !!bestseller,
      createdAt: new Date().toISOString()
    };

    await db.collection('products').doc(id).set(newProduct);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product: newProduct
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a product
// @route   PUT /api/admin/products/:id
// @access  Private/Admin
exports.updateProduct = async (req, res, next) => {
  try {
    const productId = req.params.id;
    const productRef = db.collection('products').doc(productId);
    const productDoc = await productRef.get();

    if (!productDoc.exists) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const updateFields = { ...req.body };
    // Prevent modifying ID/Slug directly
    delete updateFields.id;
    delete updateFields.slug;

    if (updateFields.price) updateFields.price = parseFloat(updateFields.price);
    if (updateFields.salePrice !== undefined) {
      updateFields.salePrice = updateFields.salePrice ? parseFloat(updateFields.salePrice) : null;
    }
    if (updateFields.stock !== undefined) updateFields.stock = parseInt(updateFields.stock);
    if (updateFields.windproofRating !== undefined) updateFields.windproofRating = parseInt(updateFields.windproofRating);
    if (updateFields.waterproofRating !== undefined) updateFields.waterproofRating = parseInt(updateFields.waterproofRating);

    await productRef.update(updateFields);

    res.json({
      success: true,
      message: 'Product updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a product
// @route   DELETE /api/admin/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res, next) => {
  try {
    const productId = req.params.id;
    const productRef = db.collection('products').doc(productId);
    const productDoc = await productRef.get();

    if (!productDoc.exists) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await productRef.delete();

    // Remove associated reviews from DB
    const reviewsSnap = await db.collection('reviews').where('productId', '==', productId).get();
    for (const doc of reviewsSnap.docs) {
      await db.collection('reviews').doc(doc.id).delete();
    }

    res.json({
      success: true,
      message: 'Product and associated reviews deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// --- CATEGORY CRUD ---

// @desc    Create a category
// @route   POST /api/admin/categories
// @access  Private/Admin
exports.createCategory = async (req, res, next) => {
  try {
    const { id, name, description } = req.body;
    if (!id || !name) {
      return res.status(400).json({ success: false, message: 'ID and Name are required' });
    }

    const catId = id.toLowerCase();
    const checkDoc = await db.collection('categories').doc(catId).get();
    if (checkDoc.exists) {
      return res.status(400).json({ success: false, message: 'Category ID already exists' });
    }

    const newCat = { id: catId, name, description: description || '' };
    await db.collection('categories').doc(catId).set(newCat);

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      category: newCat
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a category
// @route   DELETE /api/admin/categories/:id
// @access  Private/Admin
exports.deleteCategory = async (req, res, next) => {
  try {
    const catId = req.params.id;
    const catRef = db.collection('categories').doc(catId);
    const catDoc = await catRef.get();

    if (!catDoc.exists) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    await catRef.delete();
    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// --- ORDER STATUS UPDATES ---

// @desc    Get all orders (Admin view)
// @route   GET /api/admin/orders
// @access  Private/Admin
exports.getAllOrders = async (req, res, next) => {
  try {
    const snapshot = await db.collection('orders').get();
    const orders = [];
    snapshot.forEach(doc => orders.push(doc.data()));

    // Sort by newest
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
      success: true,
      orders
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status
// @route   PUT /api/admin/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const orderId = req.params.id;
    const { orderStatus, paymentStatus } = req.body;

    const orderRef = db.collection('orders').doc(orderId);
    const orderDoc = await orderRef.get();

    if (!orderDoc.exists) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const updates = {};
    if (orderStatus) updates.orderStatus = orderStatus; // pending, processing, packed, shipped, delivered, cancelled
    if (paymentStatus) updates.paymentStatus = paymentStatus; // pending, paid, failed

    await orderRef.update(updates);

    res.json({
      success: true,
      message: 'Order updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// --- CUSTOMER MANAGEMENT ---

// @desc    Get all registered users
// @route   GET /api/admin/customers
// @access  Private/Admin
exports.getAllCustomers = async (req, res, next) => {
  try {
    const snapshot = await db.collection('users').get();
    const customers = [];

    snapshot.forEach(doc => {
      const u = doc.data();
      if (u.role !== 'admin') {
        delete u.passwordHash;
        customers.push(u);
      }
    });

    res.json({
      success: true,
      customers
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Block or Unblock a user
// @route   PUT /api/admin/customers/:id/toggle-block
// @access  Private/Admin
exports.toggleCustomerBlock = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const userRef = db.collection('users').doc(userId);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const userData = userDoc.data();
    const isBlocked = !!userData.blocked;

    await userRef.update({ blocked: !isBlocked });

    res.json({
      success: true,
      message: `User has been successfully ${!isBlocked ? 'blocked' : 'unblocked'}`
    });
  } catch (error) {
    next(error);
  }
};
