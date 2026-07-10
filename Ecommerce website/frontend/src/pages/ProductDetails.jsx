import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiShoppingCart, FiHeart, FiStar, FiShield, FiCornerUpLeft, FiActivity } from 'react-icons/fi';
import { addToCart } from '../redux/slices/cartSlice';
import { productAPI, reviewAPI, authAPI } from '../services/api';
import { updateWishlistSuccess } from '../redux/slices/authSlice';
import ProductCard from '../components/common/ProductCard';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector(state => state.auth);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('specs'); // specs | details | faqs
  const [recommended, setRecommended] = useState([]);
  
  // 360° Drag Simulator State
  const [is360Mode, setIs360Mode] = useState(false);
  const [imageIndex360, setImageIndex360] = useState(0);
  const [dragStartX, setDragStartX] = useState(0);

  // Review Form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  // Fetch product data
  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const res = await productAPI.getProductDetails(id);
        if (res.data.success) {
          setProduct(res.data.product);
          setActiveImage(res.data.product.images[0]);
        }
        
        // Fetch recommendations
        const recRes = await productAPI.getRecommendations(id);
        if (recRes.data.success) {
          setRecommended(recRes.data.recommendations);
        }
      } catch (err) {
        console.error('Failed to load product details', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-accent"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 pt-32 pb-16 text-center">
        <h2 className="text-2xl font-bold">Product not found</h2>
        <button onClick={() => navigate('/shop')} className="mt-4 bg-accent text-slate-950 font-bold px-6 py-2 rounded-full">
          Back to Shop
        </button>
      </div>
    );
  }

  const isWishlisted = user?.wishlist?.includes(product.id) || false;
  const isOutOfStock = product.stock <= 0;

  const handleWishlistToggle = async () => {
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
      console.error(err);
    }
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    dispatch(addToCart({
      productId: product.id,
      name: product.name,
      price: product.salePrice || product.price,
      image: product.images[0],
      stock: product.stock,
      quantity
    }));
    alert(`${quantity} unit(s) added to cart.`);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    dispatch(addToCart({
      productId: product.id,
      name: product.name,
      price: product.salePrice || product.price,
      image: product.images[0],
      stock: product.stock,
      quantity
    }));
    navigate('/cart');
  };

  // 360 Degree Swipe Drag Handler
  const handleMouseDown = (e) => {
    if (!is360Mode) return;
    setDragStartX(e.clientX);
  };

  const handleMouseMove = (e) => {
    if (!is360Mode || dragStartX === 0) return;
    const diff = e.clientX - dragStartX;
    if (Math.abs(diff) > 25) { // Drag 25px to swap frame
      const numImages = product.images.length;
      if (diff > 0) {
        setImageIndex360((prev) => (prev + 1) % numImages);
      } else {
        setImageIndex360((prev) => (prev - 1 + numImages) % numImages);
      }
      setDragStartX(e.clientX);
    }
  };

  const handleMouseUp = () => {
    setDragStartX(0);
  };

  // Review submission
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');

    if (!isAuthenticated) {
      setSubmitError('You must be logged in to leave a review.');
      return;
    }

    if (!reviewComment.trim()) {
      setSubmitError('Please write a comment.');
      return;
    }

    try {
      const res = await reviewAPI.submitReview({
        productId: product.id,
        rating: reviewRating,
        comment: reviewComment
      });

      if (res.data.success) {
        setSubmitSuccess('Review posted successfully!');
        setReviewComment('');
        // Append review to list dynamically for instant visual feedback
        setProduct(prev => ({
          ...prev,
          rating: res.data.newProductRating,
          reviewsList: [res.data.review, ...(prev.reviewsList || [])]
        }));
      }
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to submit review');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
      
      {/* breadcrumb */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-accent font-semibold mb-6">
        <FiCornerUpLeft /> Go Back
      </button>

      {/* Main product display grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
        
        {/* Left Column: Multi-Image Selector & Interactive 360 */}
        <div className="flex flex-col gap-4">
          
          <div 
            className="glass aspect-square rounded-3xl overflow-hidden border border-slate-900 bg-slate-900/40 relative cursor-grab active:cursor-grabbing select-none"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            {is360Mode ? (
              <>
                <img
                  src={product.images[imageIndex360] || activeImage}
                  alt="Product 360 View"
                  className="w-full h-full object-cover"
                  draggable="false"
                />
                <div className="absolute bottom-4 left-0 w-full text-center">
                  <span className="bg-slate-950/70 border border-slate-800 text-[10px] text-accent font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    Drag Left / Right to Rotate 360°
                  </span>
                </div>
              </>
            ) : (
              <img
                src={activeImage}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            )}

            {/* 360 Toggle Button */}
            {product.images.length > 1 && (
              <button
                onClick={() => setIs360Mode(!is360Mode)}
                className={`absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow border transition-colors ${is360Mode ? 'bg-accent text-slate-950 border-accent' : 'bg-slate-950/80 border-slate-800 text-slate-200 hover:text-accent'}`}
              >
                <FiActivity /> {is360Mode ? 'Standard View' : '360° View'}
              </button>
            )}
          </div>

          {/* Thumbnail Gallery (Active only in Standard mode) */}
          {!is360Mode && product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(img)}
                  className={`w-20 aspect-square rounded-xl overflow-hidden bg-slate-900 border-2 transition-all flex-shrink-0 ${activeImage === img ? 'border-accent scale-95' : 'border-slate-800 hover:border-slate-700'}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Descriptions & Details */}
        <div className="flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-accent font-bold uppercase tracking-widest">{product.brand}</span>
              <div className="flex items-center gap-1 text-amber-400 font-bold text-sm">
                <FiStar fill="currentColor" />
                <span className="text-slate-200">{product.rating || '5.0'}</span>
                <span className="text-slate-500 text-xs font-normal">({product.reviewsList?.length || 0} reviews)</span>
              </div>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight mb-4">{product.name}</h1>
            
            {/* Price Box */}
            <div className="mb-6">
              {product.salePrice ? (
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-black text-accent">${product.salePrice.toFixed(2)}</span>
                  <span className="text-lg text-slate-500 line-through">${product.price.toFixed(2)}</span>
                  <span className="bg-teal-500/10 border border-teal-500/20 text-teal-400 text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Save ${ (product.price - product.salePrice).toFixed(2) }
                  </span>
                </div>
              ) : (
                <span className="text-3xl font-black text-slate-100">${product.price.toFixed(2)}</span>
              )}
            </div>

            <p className="text-slate-400 text-sm leading-relaxed mb-6 border-b border-slate-900 pb-6">{product.description}</p>

            {/* Ratings indicators */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-slate-900/40 border border-slate-900 rounded-xl p-3 flex items-center justify-between">
                <span className="text-xs text-slate-400">Windproof Index:</span>
                <span className="text-sm font-bold text-slate-200">{product.windproofRating || 'N/A'}/10</span>
              </div>
              <div className="bg-slate-900/40 border border-slate-900 rounded-xl p-3 flex items-center justify-between">
                <span className="text-xs text-slate-400">Waterproof Index:</span>
                <span className="text-sm font-bold text-slate-200">{product.waterproofRating || 'N/A'}/10</span>
              </div>
            </div>

            {/* Quantity Selector */}
            {!isOutOfStock && (
              <div className="flex items-center gap-4 mb-6">
                <span className="text-sm text-slate-400 font-semibold">Quantity:</span>
                <div className="flex items-center border border-slate-800 rounded-xl bg-slate-950 overflow-hidden">
                  <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-3.5 py-1.5 hover:bg-slate-900 text-slate-400">-</button>
                  <span className="px-4 py-1.5 text-sm font-bold text-slate-200">{quantity}</span>
                  <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))} className="px-3.5 py-1.5 hover:bg-slate-900 text-slate-400">+</button>
                </div>
                <span className="text-xs text-slate-500">({product.stock} units remaining)</span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            {isOutOfStock ? (
              <button disabled className="w-full bg-slate-800 text-slate-600 font-bold py-4 rounded-full uppercase tracking-wider cursor-not-allowed">
                Out of Stock
              </button>
            ) : (
              <>
                <button
                  onClick={handleAddToCart}
                  className="w-full bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 font-bold py-4 rounded-full uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
                >
                  <FiShoppingCart /> Add to Cart
                </button>
                <button
                  onClick={handleBuyNow}
                  className="w-full bg-accent hover:bg-accent-dark text-slate-950 font-bold py-4 rounded-full uppercase tracking-wider transition-colors shadow shadow-accent/15"
                >
                  Buy Now
                </button>
              </>
            )}
            <button
              onClick={handleWishlistToggle}
              className={`p-4 border rounded-full transition-all focus:outline-none ${isWishlisted ? 'border-rose-500 text-rose-500 bg-rose-500/5' : 'border-slate-800 text-slate-300 hover:text-accent'}`}
            >
              <FiHeart fill={isWishlisted ? 'currentColor' : 'none'} className="w-5 h-5" />
            </button>
          </div>

        </div>
      </div>

      {/* Tabs and Reviews section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mt-12 border-t border-slate-900 pt-12">
        
        {/* Left 2 Cols: Tabs for Specs/Details/FAQs */}
        <div className="lg:col-span-2">
          
          <div className="flex gap-4 border-b border-slate-900 pb-3 mb-6">
            <button
              onClick={() => setActiveTab('specs')}
              className={`text-sm font-bold pb-2 transition-all border-b-2 ${activeTab === 'specs' ? 'border-accent text-accent' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
            >
              Specifications
            </button>
            <button
              onClick={() => setActiveTab('details')}
              className={`text-sm font-bold pb-2 transition-all border-b-2 ${activeTab === 'details' ? 'border-accent text-accent' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
            >
              Material & Warranty
            </button>
            <button
              onClick={() => setActiveTab('faqs')}
              className={`text-sm font-bold pb-2 transition-all border-b-2 ${activeTab === 'faqs' ? 'border-accent text-accent' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
            >
              Product FAQ
            </button>
          </div>

          <div className="glass p-6 rounded-2xl border border-slate-900 text-sm text-slate-400 leading-relaxed">
            {activeTab === 'specs' && (
              <div className="grid grid-cols-2 gap-y-4">
                <div className="font-semibold text-slate-300 border-b border-slate-900/60 pb-2">Detail</div>
                <div className="font-semibold text-slate-300 border-b border-slate-900/60 pb-2 text-right">Value</div>
                
                <span>Category</span><span className="text-slate-200 text-right capitalize">{product.category}</span>
                <span>Material</span><span className="text-slate-200 text-right">{product.material}</span>
                <span>Weight</span><span className="text-slate-200 text-right">{product.specifications?.weight || 'N/A'}</span>
                <span>Open Canopy Diameter</span><span className="text-slate-200 text-right">{product.specifications?.openDiameter || 'N/A'}</span>
                <span>Closed Length</span><span className="text-slate-200 text-right">{product.specifications?.closedLength || 'N/A'}</span>
                <span>Shaft Support</span><span className="text-slate-200 text-right">{product.specifications?.shaft || 'N/A'}</span>
              </div>
            )}

            {activeTab === 'details' && (
              <div className="flex flex-col gap-4">
                <div>
                  <h4 className="font-bold text-slate-200 mb-1.5 flex items-center gap-1.5"><FiShield className="text-accent" /> Lifetime Quality Assurance</h4>
                  <p>Our products are crafted with premium structures. We offer a <strong>{product.warranty}</strong>. If your umbrella suffers defects in structural workmanship during this time, we will ship a replacement free of charge.</p>
                </div>
                <div>
                  <h4 className="font-bold text-slate-200 mb-1.5">Care Instructions</h4>
                  <p>Shake umbrella thoroughly to remove loose drops before folding. Always leave the canopy open to fully dry when possible. Store in its protective sleeve inside a cool environment to maintain fabric tension.</p>
                </div>
              </div>
            )}

            {activeTab === 'faqs' && (
              <div className="flex flex-col gap-4">
                <div>
                  <h5 className="font-bold text-slate-200">Q: Does the double canopy leak in heavy downpours?</h5>
                  <p className="mt-1">A: No. The mesh vents are designed specifically so wind passes upwards and out, but overlapping panels redirect downward rain drops completely outward.</p>
                </div>
                <div>
                  <h5 className="font-bold text-slate-200">Q: Is the fiberglass frame safe against lightning?</h5>
                  <p className="mt-1">A: Yes. Fiberglass and carbon compounds are non-conductive, offering superior electrical isolation compared to steel shafts.</p>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Right Col: Customer Reviews Section */}
        <div className="flex flex-col gap-6">
          <h3 className="text-lg font-bold text-slate-200">Reviews ({product.reviewsList?.length || 0})</h3>
          
          {/* Submit Review */}
          <form onSubmit={handleReviewSubmit} className="glass p-5 rounded-2xl border border-slate-900 flex flex-col gap-4">
            <h4 className="text-xs font-bold text-slate-300 uppercase">Write a Review</h4>
            
            {/* Rating selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Rating:</span>
              <div className="flex text-amber-400 gap-1 cursor-pointer">
                {[1, 2, 3, 4, 5].map((stars) => (
                  <FiStar
                    key={stars}
                    onClick={() => setReviewRating(stars)}
                    fill={reviewRating >= stars ? 'currentColor' : 'none'}
                    className="w-4 h-4"
                  />
                ))}
              </div>
            </div>

            <textarea
              rows="3"
              placeholder="Share your experience with this shield..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-accent"
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
            />

            {submitError && <span className="text-xs text-rose-400 font-medium">{submitError}</span>}
            {submitSuccess && <span className="text-xs text-emerald-400 font-medium">{submitSuccess}</span>}

            <button type="submit" className="bg-accent text-slate-950 font-bold py-2 rounded-xl text-xs uppercase tracking-wider">
              Submit Review
            </button>
          </form>

          {/* List of Reviews */}
          <div className="flex flex-col gap-3 max-h-96 overflow-y-auto pr-1">
            {(!product.reviewsList || product.reviewsList.length === 0) ? (
              <p className="text-slate-500 text-xs italic">No reviews yet for this product.</p>
            ) : (
              product.reviewsList.map((rev) => (
                <div key={rev.reviewId} className="bg-slate-900/30 border border-slate-900 rounded-xl p-4 text-xs">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-slate-300">{rev.userName}</span>
                    <span className="text-[10px] text-slate-500">{new Date(rev.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex text-amber-400 gap-0.5 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <FiStar key={i} fill={rev.rating > i ? 'currentColor' : 'none'} className="w-3 h-3" />
                    ))}
                  </div>
                  <p className="text-slate-400 leading-relaxed">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Recommended products carousel / grid */}
      {recommended.length > 0 && (
        <div className="mt-20 border-t border-slate-900 pt-16">
          <h2 className="text-2xl font-extrabold text-metallic mb-8">AI Recommended Items</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommended.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default ProductDetails;
