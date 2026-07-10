import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiTrash2, FiShoppingBag, FiTag, FiX } from 'react-icons/fi';
import { updateQuantity, removeFromCart, applyCoupon, removeCoupon, selectCartTotals } from '../redux/slices/cartSlice';
import { couponAPI } from '../services/api';

const Cart = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { items, coupon } = useSelector(state => state.cart);
  const { isAuthenticated } = useSelector(state => state.auth);
  
  const totals = useSelector(selectCartTotals);
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [validating, setValidating] = useState(false);

  const handleQtyChange = (productId, currentQty, stock, increment) => {
    const targetQty = increment ? currentQty + 1 : currentQty - 1;
    if (targetQty >= 1 && targetQty <= stock) {
      dispatch(updateQuantity({ productId, quantity: targetQty }));
    }
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    if (!couponCode.trim()) return;

    if (!isAuthenticated) {
      setCouponError('You must be logged in to apply coupon codes.');
      return;
    }

    setValidating(true);
    try {
      const res = await couponAPI.validateCoupon(couponCode);
      if (res.data.success) {
        dispatch(applyCoupon(res.data.coupon));
        setCouponSuccess(`Coupon "${res.data.coupon.code}" applied successfully!`);
        setCouponCode('');
      }
    } catch (err) {
      setCouponError(err.response?.data?.message || 'Invalid discount coupon code.');
    } finally {
      setValidating(false);
    }
  };

  const handleRemoveCoupon = () => {
    dispatch(removeCoupon());
    setCouponSuccess('');
  };

  const handleCheckoutRedirect = () => {
    if (!isAuthenticated) {
      navigate('/login?redirect=checkout');
    } else {
      navigate('/checkout');
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 pt-40 pb-20 text-center flex flex-col items-center">
        <div className="p-5 bg-slate-900 border border-slate-800 text-slate-400 rounded-full mb-6">
          <FiShoppingBag className="w-12 h-12" />
        </div>
        <h2 className="text-2xl font-extrabold text-metallic mb-3">Your Cart is Empty</h2>
        <p className="text-slate-400 text-sm leading-relaxed mb-8">
          It looks like you haven't added any premium rain shields to your cart yet. Browse our collections and stay protected.
        </p>
        <Link to="/shop" className="bg-accent hover:bg-accent-dark text-slate-950 font-bold px-8 py-3 rounded-full text-sm transition-all duration-300 shadow">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
      <h1 className="text-3xl font-extrabold text-metallic mb-8">Your Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left 2 Columns: Items list */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {items.map((item) => (
            <div
              key={item.productId}
              className="glass border border-slate-900 rounded-2xl p-4 sm:p-5 flex gap-4 items-center"
            >
              {/* Product Thumbnail */}
              <img
                src={item.image}
                alt={item.name}
                className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-xl bg-slate-900"
              />

              {/* Title and Price */}
              <div className="flex-grow">
                <h3 className="text-sm sm:text-base font-bold text-slate-200 line-clamp-1">
                  <Link to={`/product/${item.productId}`} className="hover:text-accent transition-colors">{item.name}</Link>
                </h3>
                <span className="text-xs sm:text-sm font-semibold text-slate-400 block mt-1">${item.price.toFixed(2)}</span>
              </div>

              {/* Quantity selectors */}
              <div className="flex items-center border border-slate-800 rounded-lg bg-slate-950 overflow-hidden flex-shrink-0">
                <button
                  onClick={() => handleQtyChange(item.productId, item.quantity, item.stock, false)}
                  className="px-2 sm:px-3 py-1 hover:bg-slate-900 text-slate-400 text-xs sm:text-sm"
                >
                  -
                </button>
                <span className="px-2.5 sm:px-3.5 py-1 text-xs sm:text-sm font-bold text-slate-200">{item.quantity}</span>
                <button
                  onClick={() => handleQtyChange(item.productId, item.quantity, item.stock, true)}
                  className="px-2 sm:px-3 py-1 hover:bg-slate-900 text-slate-400 text-xs sm:text-sm"
                >
                  +
                </button>
              </div>

              {/* Subtotal & Delete */}
              <div className="text-right flex flex-col items-end gap-1.5 flex-shrink-0 ml-4">
                <span className="text-sm sm:text-base font-bold text-slate-100">${(item.price * item.quantity).toFixed(2)}</span>
                <button
                  onClick={() => dispatch(removeFromCart(item.productId))}
                  className="p-1.5 text-slate-500 hover:text-rose-400 border border-transparent hover:border-slate-800 hover:bg-slate-900 rounded-lg transition-all"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>

            </div>
          ))}
        </div>

        {/* Right Column: Checkout Breakdown */}
        <div className="bg-slate-950/40 border border-slate-900 rounded-3xl p-6 glass sticky top-28 flex flex-col gap-6">
          <h3 className="font-bold text-slate-200 text-base border-b border-slate-900 pb-3 uppercase tracking-wider">
            Order Summary
          </h3>

          {/* Calculations Breakdowns */}
          <div className="flex flex-col gap-3 text-sm text-slate-400 border-b border-slate-900 pb-4">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="text-slate-200 font-semibold">${totals.subtotal.toFixed(2)}</span>
            </div>

            {totals.discountAmount > 0 && (
              <div className="flex justify-between text-teal-400 font-medium">
                <span>Discount ({coupon?.code}):</span>
                <span>-${totals.discountAmount.toFixed(2)}</span>
              </div>
            )}

            <div className="flex justify-between">
              <span>Shipping Estimate:</span>
              <span className="text-slate-200 font-semibold">
                {totals.shippingCost === 0 ? <span className="text-teal-400 font-bold uppercase">FREE</span> : `$${totals.shippingCost.toFixed(2)}`}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Tax (15%):</span>
              <span className="text-slate-200 font-semibold">${totals.tax.toFixed(2)}</span>
            </div>
          </div>

          {/* Grand Total */}
          <div className="flex justify-between items-center text-lg font-bold text-slate-100">
            <span>Total:</span>
            <span className="text-2xl font-black text-accent">${totals.total.toFixed(2)}</span>
          </div>

          {/* Coupon Input Form */}
          <form onSubmit={handleApplyCoupon} className="border-t border-slate-900 pt-4 flex flex-col gap-2">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5 uppercase"><FiTag /> Promo Code</span>
            
            {coupon ? (
              <div className="flex justify-between items-center bg-teal-500/10 border border-teal-500/20 text-teal-400 p-2.5 rounded-xl text-xs font-bold mt-1">
                <span>Code "{coupon.code}" Active</span>
                <button type="button" onClick={handleRemoveCoupon} className="p-1 hover:bg-teal-500/20 rounded">
                  <FiX className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Code (e.g. RAINY20)"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                />
                <button
                  type="submit"
                  disabled={validating}
                  className="bg-slate-900 border border-slate-800 text-slate-200 px-4 py-2 rounded-xl text-xs font-bold hover:border-slate-700"
                >
                  Apply
                </button>
              </div>
            )}

            {couponError && <span className="text-xs text-rose-400 font-medium mt-1">{couponError}</span>}
            {couponSuccess && <span className="text-xs text-emerald-400 font-medium mt-1">{couponSuccess}</span>}
          </form>

          {/* Checkout triggers */}
          <button
            onClick={handleCheckoutRedirect}
            className="w-full bg-accent hover:bg-accent-dark text-slate-950 font-bold py-3.5 rounded-full text-center text-sm uppercase tracking-wider transition-all duration-300 shadow shadow-accent/15"
          >
            Proceed to Checkout
          </button>
        </div>

      </div>
    </div>
  );
};

export default Cart;
