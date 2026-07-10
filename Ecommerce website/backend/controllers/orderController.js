const { db } = require('../config/db');
const { generateInvoicePdf } = require('../services/pdfService');
const { sendInvoiceEmail } = require('../services/emailService');
const path = require('path');

// @desc    Create a new order & process payment simulation
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod, couponCode } = req.body;
    const userId = req.user.uid;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No items in order' });
    }

    if (!shippingAddress) {
      return res.status(400).json({ success: false, message: 'Shipping address is required' });
    }

    if (!paymentMethod) {
      return res.status(400).json({ success: false, message: 'Payment method is required' });
    }

    let subtotal = 0;
    const validatedItems = [];

    // Validate stock and compute subtotal
    for (const item of items) {
      const productRef = db.collection('products').doc(item.productId);
      const productDoc = await productRef.get();
      
      if (!productDoc.exists) {
        return res.status(404).json({ success: false, message: `Product ${item.name} not found` });
      }

      const product = productDoc.data();
      if (product.stock < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for ${product.name}. Available: ${product.stock}` });
      }

      const price = product.salePrice || product.price;
      subtotal += price * item.quantity;

      validatedItems.push({
        productId: product.id,
        name: product.name,
        price,
        quantity: item.quantity,
        image: product.images[0]
      });
    }

    // Process Coupon Discount
    let discountAmount = 0;
    if (couponCode) {
      const couponDoc = await db.collection('coupons').doc(couponCode.toUpperCase()).get();
      if (couponDoc.exists) {
        const coupon = couponDoc.data();
        const now = new Date();
        const expiry = new Date(coupon.expiryDate);

        if (expiry > now && coupon.usageCount < coupon.usageLimit) {
          if (coupon.discountType === 'percentage') {
            discountAmount = subtotal * (coupon.discountValue / 100);
          } else {
            discountAmount = coupon.discountValue;
          }
          // Cap discount at subtotal
          if (discountAmount > subtotal) {
            discountAmount = subtotal;
          }
          // Increment usage count
          await db.collection('coupons').doc(couponCode.toUpperCase()).update({
            usageCount: coupon.usageCount + 1
          });
        }
      }
    }

    // Shipping Cost: Free for orders above $75 (after discount), otherwise $5.00
    const netSubtotal = subtotal - discountAmount;
    const shippingCost = netSubtotal >= 75 ? 0 : 5.00;

    // Tax calculation (15%)
    const tax = netSubtotal * 0.15;
    const total = netSubtotal + shippingCost + tax;

    // Simulate Payment Processor Success
    let paymentStatus = 'pending';
    if (paymentMethod === 'stripe' || paymentMethod === 'razorpay') {
      paymentStatus = 'paid'; // Automated simulated capture
    } else if (paymentMethod === 'cod') {
      paymentStatus = 'pending';
    }

    const orderId = 'ord_' + Math.random().toString(36).substring(2, 9).toUpperCase();
    const orderData = {
      orderId,
      userId,
      items: validatedItems,
      shippingAddress,
      subtotal,
      discountAmount,
      couponCode: couponCode || null,
      shippingCost,
      tax,
      total,
      paymentMethod,
      paymentStatus,
      orderStatus: 'pending',
      createdAt: new Date().toISOString()
    };

    // Save Order to Firestore
    await db.collection('orders').doc(orderId).set(orderData);

    // Deduct stock levels
    for (const item of items) {
      const productRef = db.collection('products').doc(item.productId);
      const productDoc = await productRef.get();
      const product = productDoc.data();
      await productRef.update({
        stock: product.stock - item.quantity
      });
    }

    // Generate Invoice PDF
    let pdfFilename = '';
    try {
      const pdfResult = await generateInvoicePdf(orderData);
      pdfFilename = pdfResult.filename;
      
      // Email Invoice in the background
      sendInvoiceEmail(req.user.email, orderData, pdfResult.filePath);
    } catch (pdfErr) {
      console.error('Invoice PDF generation failed:', pdfErr.message);
    }

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order: orderData,
      invoiceUrl: pdfFilename ? `/api/orders/invoice/${pdfFilename}` : null
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
exports.getMyOrders = async (req, res, next) => {
  try {
    const snapshot = await db.collection('orders')
      .where('userId', '==', req.user.uid)
      .get();

    const orders = [];
    snapshot.forEach(doc => {
      orders.push(doc.data());
    });

    // Sort by date newest first
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
      success: true,
      orders
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get order details
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res, next) => {
  try {
    const orderDoc = await db.collection('orders').doc(req.params.id).get();
    if (!orderDoc.exists) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const order = orderDoc.data();
    
    // Ensure only user who placed the order or admin can view it
    if (order.userId !== req.user.uid && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    }

    res.json({
      success: true,
      order
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Download PDF invoice file
// @route   GET /api/orders/invoice/:filename
// @access  Public
exports.downloadInvoice = (req, res, next) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(__dirname, '..', 'public', 'invoices', filename);
    
    res.download(filePath, filename, (err) => {
      if (err) {
        res.status(404).json({ success: false, message: 'Invoice PDF file not found' });
      }
    });
  } catch (error) {
    next(error);
  }
};
