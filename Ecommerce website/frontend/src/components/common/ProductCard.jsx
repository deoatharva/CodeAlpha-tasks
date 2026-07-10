import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiHeart, FiShoppingCart, FiStar } from 'react-icons/fi';
import { addToCart } from '../../redux/slices/cartSlice';
import { authAPI } from '../../services/api';
import { updateWishlistSuccess } from '../../redux/slices/authSlice';
import { motion } from 'framer-motion';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector(state => state.auth);
  
  const isWishlisted = user?.wishlist?.includes(product.id) || false;
  const isOutOfStock = product.stock <= 0;

  // Calculate discount percentage
  let discountPercentage = 0;
  if (product.price && product.salePrice) {
    discountPercentage = Math.round(((product.price - product.salePrice) / product.price) * 100);
  }

  const handleWishlistToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      alert('Please login to manage your wishlist');
      return;
    }
    try {
      const res = await authAPI.toggleWishlist(product.id);
      if (res.data.success) {
        dispatch(updateWishlistSuccess(res.data.wishlist));
      }
    } catch (err) {
      console.error('Wishlist error:', err);
    }
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    dispatch(addToCart({
      productId: product.id,
      name: product.name,
      price: product.salePrice || product.price,
      image: product.images[0],
      stock: product.stock,
      quantity: 1
    }));
    alert(`${product.name} added to cart!`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className={`glass rounded-2xl overflow-hidden shadow-premium hover:shadow-premium-hover border border-slate-800/80 transition-all duration-300 relative flex flex-col group ${isOutOfStock ? 'opacity-70' : ''}`}
    >
      {/* Product Image Section */}
      <Link to={`/product/${product.id}`} className="block relative aspect-square overflow-hidden bg-slate-900">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
        />

        {/* Badges Overlay */}
        <div className="absolute top-3.5 left-3.5 flex flex-col gap-2 z-10">
          {discountPercentage > 0 && (
            <span className="bg-teal-500 text-slate-900 text-xs font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider shadow">
              {discountPercentage}% OFF
            </span>
          )}
          {product.bestseller && (
            <span className="bg-accent text-slate-950 text-xs font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider shadow">
              BESTSELLER
            </span>
          )}
          {isOutOfStock && (
            <span className="bg-rose-600 text-white text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow">
              OUT OF STOCK
            </span>
          )}
        </div>

        {/* Wishlist Icon */}
        <button
          onClick={handleWishlistToggle}
          className={`absolute top-3.5 right-3.5 p-2 bg-slate-950/70 hover:bg-slate-950/90 border border-slate-800/80 rounded-full transition-colors duration-200 z-10 focus:outline-none ${isWishlisted ? 'text-rose-500' : 'text-slate-300'}`}
        >
          <FiHeart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>

        {/* Quick Add Overlay on Hover */}
        {!isOutOfStock && (
          <div className="absolute bottom-0 left-0 w-full p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-gradient-to-t from-slate-950/90 to-transparent z-10 hidden sm:block">
            <button
              onClick={handleAddToCart}
              className="w-full flex items-center justify-center gap-2 bg-slate-100 hover:bg-white text-slate-950 font-bold py-2 px-4 rounded-xl shadow transition-colors duration-200"
            >
              <FiShoppingCart className="w-4 h-4" /> Add to Cart
            </button>
          </div>
        )}
      </Link>

      {/* Product Content Details */}
      <div className="p-5 flex flex-col flex-grow">
        {/* Brand and Ratings */}
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">{product.brand}</span>
          <div className="flex items-center gap-1 text-amber-400 text-xs">
            <FiStar fill="currentColor" className="w-3.5 h-3.5" />
            <span className="font-semibold text-slate-300">{product.rating || '5.0'}</span>
          </div>
        </div>

        {/* Name */}
        <h3 className="font-bold text-slate-200 group-hover:text-accent transition-colors duration-200 mb-2 line-clamp-1">
          <Link to={`/product/${product.id}`}>{product.name}</Link>
        </h3>

        {/* Description Snippet */}
        <p className="text-slate-400 text-xs line-clamp-2 mb-4 leading-relaxed flex-grow">
          {product.description}
        </p>

        {/* Footer Actions (Price and Cart Button for Mobile) */}
        <div className="flex justify-between items-center mt-auto pt-3 border-t border-slate-900">
          <div>
            {product.salePrice ? (
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-extrabold text-slate-100">${product.salePrice.toFixed(2)}</span>
                <span className="text-sm text-slate-500 line-through">${product.price.toFixed(2)}</span>
              </div>
            ) : (
              <span className="text-lg font-extrabold text-slate-100">${product.price.toFixed(2)}</span>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`sm:hidden p-2 rounded-xl border ${isOutOfStock ? 'border-slate-800 text-slate-600 bg-slate-950' : 'border-slate-800 text-slate-200 hover:text-accent hover:border-accent bg-slate-900/60'} transition-colors duration-200`}
          >
            <FiShoppingCart className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
