const { db } = require('../config/db');

// @desc    Validate a coupon code
// @route   POST /api/coupons/validate
// @access  Private
exports.validateCoupon = async (req, res, next) => {
  try {
    const { code } = req.body;
    if (!code) {
      return res.status(400).json({ success: false, message: 'Coupon code required' });
    }

    const couponDoc = await db.collection('coupons').doc(code.toUpperCase()).get();
    if (!couponDoc.exists) {
      return res.status(404).json({ success: false, message: 'Invalid coupon code' });
    }

    const coupon = couponDoc.data();
    
    // Check expiration
    if (new Date(coupon.expiryDate) < new Date()) {
      return res.status(400).json({ success: false, message: 'Coupon code has expired' });
    }

    // Check usage limits
    if (coupon.usageCount >= coupon.usageLimit) {
      return res.status(400).json({ success: false, message: 'Coupon usage limit reached' });
    }

    res.json({
      success: true,
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all coupons (Admin view)
// @route   GET /api/coupons/admin/all
// @access  Private/Admin
exports.getAllCoupons = async (req, res, next) => {
  try {
    const snapshot = await db.collection('coupons').get();
    const coupons = [];
    snapshot.forEach(doc => {
      coupons.push(doc.data());
    });

    res.json({
      success: true,
      coupons
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new coupon
// @route   POST /api/coupons/admin
// @access  Private/Admin
exports.createCoupon = async (req, res, next) => {
  try {
    const { code, discountType, discountValue, expiryDate, usageLimit } = req.body;

    if (!code || !discountType || !discountValue || !expiryDate || !usageLimit) {
      return res.status(400).json({ success: false, message: 'Please provide all coupon fields' });
    }

    const formattedCode = code.toUpperCase();

    // Check duplicate
    const checkDoc = await db.collection('coupons').doc(formattedCode).get();
    if (checkDoc.exists) {
      return res.status(400).json({ success: false, message: 'Coupon with this code already exists' });
    }

    const newCoupon = {
      code: formattedCode,
      discountType, // 'percentage' or 'flat'
      discountValue: parseFloat(discountValue),
      expiryDate,
      usageLimit: parseInt(usageLimit),
      usageCount: 0
    };

    await db.collection('coupons').doc(formattedCode).set(newCoupon);

    res.status(201).json({
      success: true,
      message: 'Coupon created successfully',
      coupon: newCoupon
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a coupon
// @route   DELETE /api/coupons/admin/:code
// @access  Private/Admin
exports.deleteCoupon = async (req, res, next) => {
  try {
    const code = req.params.code.toUpperCase();
    const couponRef = db.collection('coupons').doc(code);
    const couponDoc = await couponRef.get();

    if (!couponDoc.exists) {
      return res.status(404).json({ success: false, message: 'Coupon not found' });
    }

    await couponRef.delete();

    res.json({
      success: true,
      message: 'Coupon deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
