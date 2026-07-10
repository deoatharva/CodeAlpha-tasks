import { createSlice } from '@reduxjs/toolkit';

let cartItems = [];
try {
  const cachedCart = localStorage.getItem('cartItems');
  if (cachedCart) cartItems = JSON.parse(cachedCart);
} catch (e) {
  console.error('Failed to parse cached cart items', e);
}

const initialState = {
  items: cartItems,
  coupon: null, // { code, discountType, discountValue }
  shippingCost: 5.00,
  taxRate: 0.15, // 15% VAT/Sales Tax
};

const calculateTotals = (state) => {
  const subtotal = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  
  let discountAmount = 0;
  if (state.coupon) {
    if (state.coupon.discountType === 'percentage') {
      discountAmount = subtotal * (state.coupon.discountValue / 100);
    } else {
      discountAmount = state.coupon.discountValue;
    }
    if (discountAmount > subtotal) discountAmount = subtotal;
  }

  const netSubtotal = subtotal - discountAmount;
  // Free shipping above $75
  const shippingCost = state.items.length === 0 ? 0 : (netSubtotal >= 75 ? 0 : 5.00);
  const tax = netSubtotal * state.taxRate;
  const total = netSubtotal + shippingCost + tax;

  return {
    subtotal: parseFloat(subtotal.toFixed(2)),
    discountAmount: parseFloat(discountAmount.toFixed(2)),
    shippingCost: parseFloat(shippingCost.toFixed(2)),
    tax: parseFloat(tax.toFixed(2)),
    total: parseFloat(total.toFixed(2))
  };
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { productId, name, price, image, quantity = 1, stock } = action.payload;
      const existingItem = state.items.find(item => item.productId === productId);

      if (existingItem) {
        const newQty = existingItem.quantity + quantity;
        existingItem.quantity = Math.min(newQty, stock);
      } else {
        state.items.push({ productId, name, price, image, quantity, stock });
      }
      localStorage.setItem('cartItems', JSON.stringify(state.items));
    },
    updateQuantity: (state, action) => {
      const { productId, quantity } = action.payload;
      const item = state.items.find(item => item.productId === productId);
      if (item) {
        item.quantity = Math.max(1, Math.min(quantity, item.stock));
      }
      localStorage.setItem('cartItems', JSON.stringify(state.items));
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter(item => item.productId !== action.payload);
      localStorage.setItem('cartItems', JSON.stringify(state.items));
    },
    applyCoupon: (state, action) => {
      state.coupon = action.payload;
    },
    removeCoupon: (state) => {
      state.coupon = null;
    },
    clearCart: (state) => {
      state.items = [];
      state.coupon = null;
      localStorage.removeItem('cartItems');
    }
  }
});

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  applyCoupon,
  removeCoupon,
  clearCart
} = cartSlice.actions;

// Selector to get compiled cost aggregates
export const selectCartTotals = (state) => calculateTotals(state.cart);

export default cartSlice.reducer;
