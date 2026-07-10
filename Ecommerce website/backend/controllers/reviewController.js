const { db } = require('../config/db');

// @desc    Add review to a product
// @route   POST /api/reviews
// @access  Private
exports.addReview = async (req, res, next) => {
  try {
    const { productId, rating, comment } = req.body;
    const { uid, fullName } = req.user;

    if (!productId || !rating) {
      return res.status(400).json({ success: false, message: 'Product ID and rating are required' });
    }

    // Verify product exists
    const productRef = db.collection('products').doc(productId);
    const productDoc = await productRef.get();
    if (!productDoc.exists) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const reviewId = 'rev_' + Math.random().toString(36).substring(2, 15);
    const newReview = {
      reviewId,
      productId,
      userId: uid,
      userName: fullName || 'Anonymous',
      rating: parseFloat(rating),
      comment: comment || '',
      approved: true, // auto-approve in demo/dev mode, can be set to false for production moderation
      createdAt: new Date().toISOString()
    };

    // Save review
    await db.collection('reviews').doc(reviewId).set(newReview);

    // Update product reviews list and recalculate average rating
    const prodData = productDoc.data();
    const reviewsList = prodData.reviews || [];
    reviewsList.push(reviewId);

    // Fetch all reviews for this product to recalculate rating
    const allReviewsSnap = await db.collection('reviews')
      .where('productId', '==', productId)
      .where('approved', '==', true)
      .get();
    
    let totalStars = 0;
    let count = 0;
    allReviewsSnap.forEach(doc => {
      totalStars += doc.data().rating;
      count++;
    });

    const averageRating = count > 0 ? parseFloat((totalStars / count).toFixed(1)) : parseFloat(rating);

    await productRef.update({
      reviews: reviewsList,
      rating: averageRating
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      review: newReview,
      newProductRating: averageRating
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reviews (Moderation view for admin)
// @route   GET /api/reviews/admin/all
// @access  Private/Admin
exports.getAllReviewsAdmin = async (req, res, next) => {
  try {
    const snapshot = await db.collection('reviews').get();
    const reviews = [];
    snapshot.forEach(doc => {
      reviews.push(doc.data());
    });

    res.json({
      success: true,
      reviews
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve a review
// @route   PUT /api/reviews/admin/:id/approve
// @access  Private/Admin
exports.approveReview = async (req, res, next) => {
  try {
    const reviewId = req.params.id;
    const reviewRef = db.collection('reviews').doc(reviewId);
    const reviewDoc = await reviewRef.get();

    if (!reviewDoc.exists) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    await reviewRef.update({ approved: true });

    res.json({
      success: true,
      message: 'Review approved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a review
// @route   DELETE /api/reviews/admin/:id
// @access  Private/Admin
exports.deleteReview = async (req, res, next) => {
  try {
    const reviewId = req.params.id;
    const reviewRef = db.collection('reviews').doc(reviewId);
    const reviewDoc = await reviewRef.get();

    if (!reviewDoc.exists) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    const reviewData = reviewDoc.data();
    await reviewRef.delete();

    // Clean up references in the product
    const productRef = db.collection('products').doc(reviewData.productId);
    const prodDoc = await productRef.get();
    if (prodDoc.exists) {
      const prodData = prodDoc.data();
      const updatedReviews = (prodData.reviews || []).filter(id => id !== reviewId);
      await productRef.update({ reviews: updatedReviews });
    }

    res.json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
