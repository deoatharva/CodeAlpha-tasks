const { db } = require('../config/db');

// Helper to calculate similarity for AI Recommendations
const getSimilarityScore = (p1, p2) => {
  let score = 0;
  // Category match gets highest score
  if (p1.category === p2.category) score += 5;
  // Brand match
  if (p1.brand === p2.brand) score += 2;
  // Color match
  if (p1.color === p2.color) score += 1.5;
  // Price proximity (closer prices get more points)
  const priceDiff = Math.abs(p1.price - p2.price);
  if (priceDiff < 20) score += 2;
  else if (priceDiff < 50) score += 1;
  // Rating proximity
  const ratingDiff = Math.abs((p1.rating || 4.5) - (p2.rating || 4.5));
  if (ratingDiff < 0.3) score += 1;

  return score;
};

// @desc    Get all products with filters, sorting, and pagination
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res, next) => {
  try {
    const {
      category,
      minPrice,
      maxPrice,
      brand,
      color,
      size,
      windproofRating,
      waterproofRating,
      rating,
      search,
      sort,
      page = 1,
      limit = 12
    } = req.query;

    let snapshot = await db.collection('products').get();
    let productsList = [];
    
    snapshot.forEach(doc => {
      productsList.push(doc.data());
    });

    // Apply client filters programmatically (matching Firestore structures)
    if (category) {
      const categoriesArr = category.split(',');
      productsList = productsList.filter(p => categoriesArr.includes(p.category));
    }

    if (minPrice) {
      productsList = productsList.filter(p => (p.salePrice || p.price) >= parseFloat(minPrice));
    }

    if (maxPrice) {
      productsList = productsList.filter(p => (p.salePrice || p.price) <= parseFloat(maxPrice));
    }

    if (brand) {
      const brandsArr = brand.split(',');
      productsList = productsList.filter(p => brandsArr.includes(p.brand));
    }

    if (color) {
      const colorsArr = color.split(',');
      productsList = productsList.filter(p => colorsArr.includes(p.color));
    }

    if (size) {
      const sizesArr = size.split(',');
      productsList = productsList.filter(p => sizesArr.includes(p.size));
    }

    if (windproofRating) {
      productsList = productsList.filter(p => p.windproofRating >= parseInt(windproofRating));
    }

    if (waterproofRating) {
      productsList = productsList.filter(p => p.waterproofRating >= parseInt(waterproofRating));
    }

    if (rating) {
      productsList = productsList.filter(p => (p.rating || 0) >= parseFloat(rating));
    }

    if (search) {
      const term = search.toLowerCase();
      productsList = productsList.filter(p => 
        p.name.toLowerCase().includes(term) || 
        p.description.toLowerCase().includes(term) ||
        p.brand.toLowerCase().includes(term) ||
        p.material.toLowerCase().includes(term)
      );
    }

    // Apply Sorting
    if (sort) {
      switch (sort) {
        case 'newest':
          productsList.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          break;
        case 'best-selling':
          productsList.sort((a, b) => (b.bestseller ? 1 : 0) - (a.bestseller ? 1 : 0));
          break;
        case 'highest-rated':
          productsList.sort((a, b) => (b.rating || 0) - (a.rating || 0));
          break;
        case 'price-asc':
          productsList.sort((a, b) => (a.salePrice || a.price) - (b.salePrice || b.price));
          break;
        case 'price-desc':
          productsList.sort((a, b) => (b.salePrice || b.price) - (a.salePrice || a.price));
          break;
        default:
          break;
      }
    }

    // Pagination
    const totalCount = productsList.length;
    const startIndex = (parseInt(page) - 1) * parseInt(limit);
    const paginatedProducts = productsList.slice(startIndex, startIndex + parseInt(limit));

    res.json({
      success: true,
      count: paginatedProducts.length,
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit)),
      currentPage: parseInt(page),
      products: paginatedProducts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product details with reviews
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = async (req, res, next) => {
  try {
    const productDoc = await db.collection('products').doc(req.params.id).get();
    if (!productDoc.exists) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const product = productDoc.data();

    // Fetch associated reviews
    const reviewsSnap = await db.collection('reviews')
      .where('productId', '==', req.params.id)
      .where('approved', '==', true)
      .get();

    const reviews = [];
    reviewsSnap.forEach(doc => {
      reviews.push(doc.data());
    });

    product.reviewsList = reviews;

    // Fetch related products (same category, excluding current product)
    const relatedSnap = await db.collection('products')
      .where('category', '==', product.category)
      .limit(5)
      .get();

    const related = [];
    relatedSnap.forEach(doc => {
      const data = doc.data();
      if (data.id !== product.id) {
        related.push(data);
      }
    });

    product.relatedProducts = related.slice(0, 4);

    res.json({
      success: true,
      product
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get live search suggestions
// @route   GET /api/products/suggestions/search
// @access  Public
exports.getSearchSuggestions = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) {
      return res.json({ success: true, suggestions: [] });
    }

    const term = q.toLowerCase();
    const snapshot = await db.collection('products').limit(50).get();
    const suggestions = [];

    snapshot.forEach(doc => {
      const p = doc.data();
      if (p.name.toLowerCase().includes(term) || p.brand.toLowerCase().includes(term)) {
        suggestions.push({
          id: p.id,
          name: p.name,
          category: p.category,
          price: p.salePrice || p.price,
          image: p.images[0]
        });
      }
    });

    res.json({
      success: true,
      suggestions: suggestions.slice(0, 5)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get AI-driven product recommendations
// @route   GET /api/products/:id/recommendations
// @access  Public
exports.getAIRecommendations = async (req, res, next) => {
  try {
    const productId = req.params.id;
    const targetDoc = await db.collection('products').doc(productId).get();
    
    if (!targetDoc.exists) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const targetProduct = targetDoc.data();
    const allProductsSnap = await db.collection('products').get();
    const recommendations = [];

    allProductsSnap.forEach(doc => {
      const p = doc.data();
      if (p.id !== productId) {
        const score = getSimilarityScore(targetProduct, p);
        recommendations.push({ product: p, score });
      }
    });

    // Sort by recommendation score descending
    recommendations.sort((a, b) => b.score - a.score);

    res.json({
      success: true,
      recommendations: recommendations.slice(0, 4).map(r => r.product)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
exports.getCategories = async (req, res, next) => {
  try {
    const snapshot = await db.collection('categories').get();
    const categoriesList = [];
    snapshot.forEach(doc => {
      categoriesList.push(doc.data());
    });

    res.json({
      success: true,
      categories: categoriesList
    });
  } catch (error) {
    next(error);
  }
};
