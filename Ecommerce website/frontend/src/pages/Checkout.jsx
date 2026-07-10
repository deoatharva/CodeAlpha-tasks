import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiCheckCircle, FiCreditCard, FiDollarSign, FiLoader } from 'react-icons/fi';
import { clearCart, selectCartTotals } from '../redux/slices/cartSlice';
import { orderAPI, authAPI } from '../services/api';
import { updateAddressesSuccess } from '../redux/slices/authSlice';

const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { items, coupon } = useSelector(state => state.cart);
  const { user } = useSelector(state => state.auth);
  const totals = useSelector(selectCartTotals);

  const [addresses, setAddresses] = useState(user?.addresses || []);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('stripe'); // stripe | razorpay | cod
  const [processing, setProcessing] = useState(false);

  // Address creation form state
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('');
  const [newZip, setNewZip] = useState('');
  const [newCountry, setNewCountry] = useState('United States');

  // Credit Card mock details
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVC, setCardCVC] = useState('');

  // Redirect if cart empty
  useEffect(() => {
    if (items.length === 0) {
      navigate('/cart');
    }
    if (addresses.length > 0) {
      const defaultAddr = addresses.find(a => a.isDefault) || addresses[0];
      setSelectedAddressId(defaultAddr.id);
    }
  }, [items, addresses, navigate]);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!newStreet || !newCity || !newState || !newZip) {
      alert('Please fill out all address fields.');
      return;
    }

    try {
      const res = await authAPI.addAddress({
        street: newStreet,
        city: newCity,
        state: newState,
        zip: newZip,
        country: newCountry,
        isDefault: addresses.length === 0
      });

      if (res.data.success) {
        dispatch(updateAddressesSuccess(res.data.addresses));
        setAddresses(res.data.addresses);
        const lastAdded = res.data.addresses[res.data.addresses.length - 1];
        setSelectedAddressId(lastAdded.id);
        setShowAddressForm(false);
        // Reset fields
        setNewStreet('');
        setNewCity('');
        setNewState('');
        setNewZip('');
      }
    } catch (err) {
      alert('Failed to save address.');
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      alert('Please select or add a shipping address.');
      return;
    }

    if ((paymentMethod === 'stripe' || paymentMethod === 'razorpay') && (!cardNumber || !cardExpiry || !cardCVC)) {
      alert('Please provide mock payment card details.');
      return;
    }

    const selectedAddr = addresses.find(a => a.id === selectedAddressId);
    
    setProcessing(true);
    try {
      const orderPayload = {
        items: items.map(item => ({ productId: item.productId, quantity: item.quantity, name: item.name })),
        shippingAddress: {
          street: selectedAddr.street,
          city: selectedAddr.city,
          state: selectedAddr.state,
          zip: selectedAddr.zip,
          country: selectedAddr.country
        },
        paymentMethod,
        couponCode: coupon?.code || null
      };

      const res = await orderAPI.createOrder(orderPayload);
      if (res.data.success) {
        alert('Order processed successfully!');
        
        // Open PDF Invoice in a new window/tab for instant download
        if (res.data.invoiceUrl) {
          window.open(`http://localhost:5000${res.data.invoiceUrl}`, '_blank');
        }

        dispatch(clearCart());
        navigate('/dashboard?orderPlaced=true');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Checkout failed. Please check stock availability.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
      <h1 className="text-3xl font-extrabold text-metallic mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left 2 Columns: Address selection & Payment Method */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* 1. SHIPPING ADDRESS */}
          <div className="glass border border-slate-900 rounded-3xl p-6">
            <div className="flex justify-between items-center mb-4 border-b border-slate-900 pb-3">
              <h2 className="text-lg font-bold text-slate-200 uppercase tracking-wider">1. Shipping Address</h2>
              {!showAddressForm && (
                <button
                  onClick={() => setShowAddressForm(true)}
                  className="text-xs font-bold text-accent hover:underline"
                >
                  + Add Address
                </button>
              )}
            </div>

            {showAddressForm ? (
              <form onSubmit={handleAddAddress} className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-slate-400 font-semibold uppercase">Street Address</label>
                  <input
                    type="text"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-slate-200"
                    placeholder="123 Rain St"
                    value={newStreet}
                    onChange={(e) => setNewStreet(e.target.value)}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400 font-semibold uppercase">City</label>
                    <input
                      type="text"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-slate-200"
                      placeholder="Seattle"
                      value={newCity}
                      onChange={(e) => setNewCity(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400 font-semibold uppercase">State</label>
                    <input
                      type="text"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-slate-200"
                      placeholder="WA"
                      value={newState}
                      onChange={(e) => setNewState(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400 font-semibold uppercase">ZIP Code</label>
                    <input
                      type="text"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-slate-200"
                      placeholder="98101"
                      value={newZip}
                      onChange={(e) => setNewZip(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400 font-semibold uppercase">Country</label>
                    <input
                      type="text"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-slate-200"
                      value={newCountry}
                      onChange={(e) => setNewCountry(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex gap-2 justify-end mt-3">
                  <button
                    type="button"
                    onClick={() => setShowAddressForm(false)}
                    className="px-4 py-2 border border-slate-800 text-slate-400 hover:text-slate-200 text-xs rounded-xl font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-accent hover:bg-accent-dark text-slate-950 text-xs rounded-xl font-bold"
                  >
                    Save Address
                  </button>
                </div>
              </form>
            ) : addresses.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No saved addresses found. Please add a shipping address.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    onClick={() => setSelectedAddressId(addr.id)}
                    className={`border rounded-2xl p-4 cursor-pointer transition-all flex justify-between items-start ${selectedAddressId === addr.id ? 'border-accent bg-accent/5' : 'border-slate-800 bg-slate-900/10 hover:border-slate-700'}`}
                  >
                    <div className="text-xs leading-relaxed text-slate-400">
                      <p className="font-bold text-slate-200">Address {addr.isDefault && '(Default)'}</p>
                      <p className="mt-1">{addr.street}</p>
                      <p>{addr.city}, {addr.state} {addr.zip}</p>
                      <p>{addr.country}</p>
                    </div>
                    {selectedAddressId === addr.id && <FiCheckCircle className="text-accent w-4.5 h-4.5" />}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 2. PAYMENT SELECTION */}
          <div className="glass border border-slate-900 rounded-3xl p-6">
            <h2 className="text-lg font-bold text-slate-200 uppercase tracking-wider mb-4 border-b border-slate-900 pb-3">
              2. Payment Method
            </h2>
            <div className="grid grid-cols-3 gap-4 mb-6">
              
              {/* Stripe */}
              <button
                onClick={() => setPaymentMethod('stripe')}
                className={`border rounded-2xl p-4 flex flex-col items-center gap-2 transition-all ${paymentMethod === 'stripe' ? 'border-accent bg-accent/5 text-accent' : 'border-slate-800 text-slate-400 hover:border-slate-700'}`}
              >
                <FiCreditCard className="w-6 h-6" />
                <span className="text-xs font-bold uppercase">Stripe</span>
              </button>

              {/* Razorpay */}
              <button
                onClick={() => setPaymentMethod('razorpay')}
                className={`border rounded-2xl p-4 flex flex-col items-center gap-2 transition-all ${paymentMethod === 'razorpay' ? 'border-accent bg-accent/5 text-accent' : 'border-slate-800 text-slate-400 hover:border-slate-700'}`}
              >
                <FiCreditCard className="w-6 h-6" />
                <span className="text-xs font-bold uppercase">Razorpay</span>
              </button>

              {/* COD */}
              <button
                onClick={() => setPaymentMethod('cod')}
                className={`border rounded-2xl p-4 flex flex-col items-center gap-2 transition-all ${paymentMethod === 'cod' ? 'border-accent bg-accent/5 text-accent' : 'border-slate-800 text-slate-400 hover:border-slate-700'}`}
              >
                <FiDollarSign className="w-6 h-6" />
                <span className="text-xs font-bold uppercase">Cash on Delivery</span>
              </button>

            </div>

            {/* Credit Card simulator form */}
            {(paymentMethod === 'stripe' || paymentMethod === 'razorpay') && (
              <div className="bg-slate-950/60 border border-slate-900 rounded-2xl p-5 flex flex-col gap-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5"><FiCreditCard /> Simulated Secure Checkout</h4>
                <div className="flex flex-col gap-1 mt-1">
                  <label className="text-[10px] text-slate-400 uppercase">Card Number</label>
                  <input
                    type="text"
                    placeholder="4242 4242 4242 4242"
                    className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-slate-400 uppercase">Expiry Date</label>
                    <input
                      type="text"
                      placeholder="MM/YY"
                      className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-slate-400 uppercase">CVC</label>
                    <input
                      type="text"
                      placeholder="123"
                      className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none"
                      value={cardCVC}
                      onChange={(e) => setCardCVC(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Order Review */}
        <div className="bg-slate-950/40 border border-slate-900 rounded-3xl p-6 glass sticky top-28 flex flex-col gap-6">
          <h3 className="font-bold text-slate-200 text-base border-b border-slate-900 pb-3 uppercase tracking-wider">
            Review Order
          </h3>

          {/* Mini items list */}
          <div className="flex flex-col gap-3 max-h-40 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.productId} className="flex justify-between items-center text-xs">
                <span className="text-slate-400 line-clamp-1 flex-grow pr-2">{item.name} <strong className="text-slate-200">x{item.quantity}</strong></span>
                <span className="font-bold text-slate-200">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          {/* Pricing breakdowns */}
          <div className="border-t border-slate-900 pt-4 flex flex-col gap-2.5 text-xs text-slate-400">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="text-slate-200 font-semibold">${totals.subtotal.toFixed(2)}</span>
            </div>
            {totals.discountAmount > 0 && (
              <div className="flex justify-between text-teal-400">
                <span>Discount:</span>
                <span>-${totals.discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping:</span>
              <span className="text-slate-200 font-semibold">{totals.shippingCost === 0 ? 'FREE' : `$${totals.shippingCost.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax (15%):</span>
              <span className="text-slate-200 font-semibold">${totals.tax.toFixed(2)}</span>
            </div>
          </div>

          {/* Total */}
          <div className="border-t border-slate-900 pt-4 flex justify-between items-center text-sm font-bold text-slate-100">
            <span>Payable Total:</span>
            <span className="text-xl font-black text-accent">${totals.total.toFixed(2)}</span>
          </div>

          {/* Place Order Button */}
          <button
            onClick={handlePlaceOrder}
            disabled={processing}
            className="w-full bg-accent hover:bg-accent-dark text-slate-950 font-bold py-3.5 rounded-full text-center text-sm uppercase tracking-wider transition-all duration-300 shadow flex items-center justify-center gap-2"
          >
            {processing ? (
              <>
                <FiLoader className="animate-spin" /> Processing...
              </>
            ) : (
              'Place Order & Download Invoice'
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

export default Checkout;
