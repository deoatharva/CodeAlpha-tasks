import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { FiUser, FiMapPin, FiPackage, FiHeart, FiDownload, FiEdit, FiTrash2 } from 'react-icons/fi';
import { orderAPI, authAPI, productAPI } from '../services/api';
import { updateProfileSuccess, updateAddressesSuccess, updateWishlistSuccess } from '../redux/slices/authSlice';
import { addToCart } from '../redux/slices/cartSlice';

const Dashboard = () => {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const { user } = useSelector(state => state.auth);

  const [activeTab, setActiveTab] = useState('orders'); // orders | profile | addresses | wishlist
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  // Profile Edit fields
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileSuccess, setProfileSuccess] = useState('');

  // Wishlist products details states
  const [wishlistProducts, setWishlistProducts] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  // Address add form fields
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');
  const [country, setCountry] = useState('United States');

  // Trigger load orders
  useEffect(() => {
    const fetchOrders = async () => {
      setOrdersLoading(true);
      try {
        const res = await orderAPI.getMyOrders();
        if (res.data.success) {
          setOrders(res.data.orders);
        }
      } catch (err) {
        console.error('Failed to load orders', err);
      } finally {
        setOrdersLoading(false);
      }
    };

    if (activeTab === 'orders') {
      fetchOrders();
    }
  }, [activeTab]);

  // Load wishlist item profiles
  useEffect(() => {
    const fetchWishlist = async () => {
      if (!user?.wishlist || user.wishlist.length === 0) {
        setWishlistProducts([]);
        return;
      }
      setWishlistLoading(true);
      try {
        const productsList = [];
        for (const pid of user.wishlist) {
          try {
            const pRes = await productAPI.getProductDetails(pid);
            if (pRes.data.success) {
              productsList.push(pRes.data.product);
            }
          } catch (e) {
            console.error(e);
          }
        }
        setWishlistProducts(productsList);
      } catch (err) {
        console.error(err);
      } finally {
        setWishlistLoading(false);
      }
    };

    if (activeTab === 'wishlist') {
      fetchWishlist();
    }
  }, [activeTab, user?.wishlist]);

  // Quick success alerts from checkout
  useEffect(() => {
    if (searchParams.get('orderPlaced') === 'true') {
      setActiveTab('orders');
    }
  }, [searchParams]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    try {
      const res = await authAPI.updateProfile({ fullName, phone });
      if (res.data.success) {
        dispatch(updateProfileSuccess({ fullName, phone }));
        setProfileSuccess('Profile updated successfully!');
        setTimeout(() => setProfileSuccess(''), 3000);
      }
    } catch (err) {
      alert('Failed to update profile details.');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!street || !city || !state || !zip) {
      alert('Please fill out all address fields.');
      return;
    }
    try {
      const res = await authAPI.addAddress({
        street, city, state, zip, country,
        isDefault: user?.addresses?.length === 0
      });
      if (res.data.success) {
        dispatch(updateAddressesSuccess(res.data.addresses));
        setShowAddressForm(false);
        // Reset fields
        setStreet(''); setCity(''); setState(''); setZip('');
      }
    } catch (err) {
      alert('Failed to add address.');
    }
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm('Are you sure you want to delete this shipping address?')) return;
    try {
      const res = await authAPI.deleteAddress(id);
      if (res.data.success) {
        dispatch(updateAddressesSuccess(res.data.addresses));
      }
    } catch (err) {
      alert('Failed to delete address.');
    }
  };

  const handleRemoveFromWishlist = async (pid) => {
    try {
      const res = await authAPI.toggleWishlist(pid);
      if (res.data.success) {
        dispatch(updateWishlistSuccess(res.data.wishlist));
        setWishlistProducts(prev => prev.filter(p => p.id !== pid));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMoveToCart = (prod) => {
    dispatch(addToCart({
      productId: prod.id,
      name: prod.name,
      price: prod.salePrice || prod.price,
      image: prod.images[0],
      stock: prod.stock,
      quantity: 1
    }));
    handleRemoveFromWishlist(prod.id);
    alert(`${prod.name} moved to cart!`);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'processing': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'packed': return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case 'shipped': return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
      case 'delivered': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'cancelled': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
      
      {searchParams.get('orderPlaced') === 'true' && (
        <div className="mb-8 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-5 text-emerald-400 flex items-center gap-3">
          <FiCheckCircle className="w-6 h-6 flex-shrink-0" />
          <div>
            <h4 className="font-bold text-sm">Order Placed Successfully!</h4>
            <p className="text-xs mt-0.5">Your official PDF invoice has been generated and should have started downloading. You can also download it below.</p>
          </div>
        </div>
      )}

      <h1 className="text-3xl font-extrabold text-metallic mb-8">User Dashboard</h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Column: Menu list tabs */}
        <div className="lg:col-span-1 bg-slate-950/40 border border-slate-900 rounded-3xl p-5 glass flex flex-col gap-1.5">
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-bold transition-all text-left ${activeTab === 'orders' ? 'bg-accent text-slate-950' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'}`}
          >
            <FiPackage /> My Orders
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-bold transition-all text-left ${activeTab === 'profile' ? 'bg-accent text-slate-950' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'}`}
          >
            <FiUser /> Profile Settings
          </button>
          <button
            onClick={() => setActiveTab('addresses')}
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-bold transition-all text-left ${activeTab === 'addresses' ? 'bg-accent text-slate-950' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'}`}
          >
            <FiMapPin /> Saved Addresses
          </button>
          <button
            onClick={() => setActiveTab('wishlist')}
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-bold transition-all text-left ${activeTab === 'wishlist' ? 'bg-accent text-slate-950' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'}`}
          >
            <FiHeart /> Wishlist
          </button>
        </div>

        {/* Right 3 Columns: Active Tab Panels Content */}
        <div className="lg:col-span-3">
          
          {/* ========================================================
              MY ORDERS PANEL
             ======================================================== */}
          {activeTab === 'orders' && (
            <div className="flex flex-col gap-6">
              <h2 className="text-xl font-bold text-slate-200 uppercase tracking-wider mb-2">Order History</h2>
              
              {ordersLoading ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-accent"></div>
                </div>
              ) : orders.length === 0 ? (
                <div className="glass border border-slate-900 rounded-3xl p-12 text-center">
                  <p className="text-slate-500 text-sm">You haven't placed any orders yet.</p>
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order.orderId} className="glass border border-slate-900 rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-slate-800 transition-all">
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-sm font-bold text-slate-200">#{order.orderId}</span>
                        <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 border rounded-full ${getStatusColor(order.orderStatus)}`}>
                          {order.orderStatus}
                        </span>
                        <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 border rounded-full bg-slate-900 border-slate-800 ${order.paymentStatus === 'paid' ? 'text-emerald-400' : 'text-amber-400'}`}>
                          Payment: {order.paymentStatus}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-2 font-medium">Placed on: {new Date(order.createdAt).toLocaleDateString()}</p>
                      
                      <div className="mt-3 text-xs text-slate-400">
                        {order.items.map((item, idx) => (
                          <span key={idx}>{item.name} x{item.quantity}{idx < order.items.length - 1 ? ', ' : ''}</span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end border-t border-slate-900 md:border-none pt-3 md:pt-0">
                      <div className="text-right">
                        <span className="text-xs text-slate-500 block">Grand Total</span>
                        <span className="text-base font-black text-accent">${order.total.toFixed(2)}</span>
                      </div>
                      <a
                        href={`http://localhost:5000/invoices/invoice-${order.orderId}.pdf`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-accent rounded-xl transition-all flex items-center gap-1.5 text-xs font-semibold"
                      >
                        <FiDownload /> Invoice
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ========================================================
              PROFILE SETTINGS PANEL
             ======================================================== */}
          {activeTab === 'profile' && (
            <div className="glass border border-slate-900 rounded-3xl p-6">
              <h2 className="text-xl font-bold text-slate-200 uppercase tracking-wider mb-6 border-b border-slate-900 pb-3">Profile Settings</h2>
              
              <form onSubmit={handleUpdateProfile} className="flex flex-col gap-4 max-w-md">
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-slate-400 font-semibold uppercase">Email Address (Read-only)</label>
                  <input
                    type="email"
                    disabled
                    className="w-full bg-slate-950/60 border border-slate-900 rounded-xl p-3 text-sm text-slate-500 cursor-not-allowed"
                    value={user?.email}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs text-slate-400 font-semibold uppercase">Full Name</label>
                  <input
                    type="text"
                    required
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-sm text-slate-200 focus:outline-none"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs text-slate-400 font-semibold uppercase">Phone Number</label>
                  <input
                    type="text"
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-sm text-slate-200 focus:outline-none"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                {profileSuccess && <span className="text-xs text-emerald-400 font-semibold">{profileSuccess}</span>}

                <button
                  type="submit"
                  className="bg-accent hover:bg-accent-dark text-slate-950 font-bold py-3 rounded-full text-xs uppercase tracking-wider transition-colors max-w-[200px]"
                >
                  Save Profile
                </button>
              </form>
            </div>
          )}

          {/* ========================================================
              SAVED ADDRESSES PANEL
             ======================================================== */}
          {activeTab === 'addresses' && (
            <div className="flex flex-col gap-6">
              <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                <h2 className="text-xl font-bold text-slate-200 uppercase tracking-wider">Saved Shipping Addresses</h2>
                {!showAddressForm && (
                  <button
                    onClick={() => setShowAddressForm(true)}
                    className="text-xs font-bold text-accent hover:underline"
                  >
                    + Add Address
                  </button>
                )}
              </div>

              {showAddressForm && (
                <form onSubmit={handleAddAddress} className="glass border border-slate-900 rounded-3xl p-6 flex flex-col gap-4">
                  <h3 className="text-sm font-bold text-slate-200 uppercase">New Address Info</h3>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400 font-semibold uppercase">Street Address</label>
                    <input
                      type="text"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-slate-200"
                      placeholder="123 Rain St"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-slate-400 font-semibold uppercase">City</label>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-slate-200"
                        placeholder="Seattle"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-slate-400 font-semibold uppercase">State</label>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-slate-200"
                        placeholder="WA"
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-slate-400 font-semibold uppercase">ZIP</label>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-slate-200"
                        placeholder="98101"
                        value={zip}
                        onChange={(e) => setZip(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="flex gap-2 justify-end mt-2">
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
                      Save
                    </button>
                  </div>
                </form>
              )}

              {(!user?.addresses || user.addresses.length === 0) ? (
                <div className="glass border border-slate-900 rounded-3xl p-12 text-center">
                  <p className="text-slate-500 text-sm">No saved shipping addresses found.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {user.addresses.map((addr) => (
                    <div key={addr.id} className="border border-slate-900 rounded-2xl p-4 bg-slate-900/10 flex justify-between items-start">
                      <div className="text-xs leading-relaxed text-slate-400">
                        <p className="font-bold text-slate-200">Address {addr.isDefault && '(Default)'}</p>
                        <p className="mt-1">{addr.street}</p>
                        <p>{addr.city}, {addr.state} {addr.zip}</p>
                        <p>{addr.country}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="p-1.5 text-slate-500 hover:text-rose-400 border border-transparent hover:border-slate-850 hover:bg-slate-900 rounded-lg transition-all"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ========================================================
              WISHLIST PANEL
             ======================================================== */}
          {activeTab === 'wishlist' && (
            <div className="flex flex-col gap-6">
              <h2 className="text-xl font-bold text-slate-200 uppercase tracking-wider mb-2">My Wishlist</h2>
              
              {wishlistLoading ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-accent"></div>
                </div>
              ) : wishlistProducts.length === 0 ? (
                <div className="glass border border-slate-900 rounded-3xl p-12 text-center">
                  <p className="text-slate-500 text-sm">Your wishlist is empty.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {wishlistProducts.map((prod) => (
                    <div key={prod.id} className="glass border border-slate-900 rounded-2xl overflow-hidden p-4 flex gap-4 hover:border-slate-850 transition-all">
                      <img src={prod.images[0]} alt={prod.name} className="w-16 h-16 object-cover rounded-xl bg-slate-900 flex-shrink-0" />
                      <div className="flex-grow flex flex-col justify-between">
                        <div>
                          <h4 className="text-sm font-bold text-slate-200 line-clamp-1">{prod.name}</h4>
                          <span className="text-xs font-semibold text-accent block mt-0.5">${(prod.salePrice || prod.price).toFixed(2)}</span>
                        </div>
                        <div className="flex gap-2 mt-3 pt-3 border-t border-slate-900/60">
                          <button
                            onClick={() => handleMoveToCart(prod)}
                            className="bg-accent/10 border border-accent/20 hover:bg-accent hover:text-slate-950 text-accent font-bold px-3 py-1.5 rounded-lg text-[10px] transition-all"
                          >
                            Move to Cart
                          </button>
                          <button
                            onClick={() => handleRemoveFromWishlist(prod.id)}
                            className="border border-slate-800 text-slate-400 hover:text-rose-400 px-3 py-1.5 rounded-lg text-[10px] transition-all"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default Dashboard;
