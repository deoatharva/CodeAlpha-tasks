import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FiTrendingUp, FiBox, FiShoppingBag, FiUsers, FiAlertTriangle, FiPlus, FiTrash2, FiEdit2, FiCheck, FiX } from 'react-icons/fi';
import { adminAPI } from '../../services/api';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector(state => state.auth);

  // Security check
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      navigate('/login');
    }
  }, [isAuthenticated, user, navigate]);

  const [activeSubTab, setActiveSubTab] = useState('analytics'); // analytics | products | orders | coupons
  const [loading, setLoading] = useState(true);

  // Data states
  const [summary, setSummary] = useState({});
  const [stockAlerts, setStockAlerts] = useState([]);
  const [salesTrend, setSalesTrend] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [productsList, setProductsList] = useState([]);
  const [ordersList, setOrdersList] = useState([]);
  const [couponsList, setCouponsList] = useState([]);

  // CRUD Form states
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null); // null for create, ID for edit
  const [prodForm, setProdForm] = useState({
    name: '', category: 'windproof', brand: '', price: '', salePrice: '',
    stock: '', color: '', size: '', material: '', windproofRating: '5',
    waterproofRating: '5', description: '', imageStr: ''
  });

  const [showCouponModal, setShowCouponModal] = useState(false);
  const [coupForm, setCoupForm] = useState({
    code: '', discountType: 'percentage', discountValue: '', expiryDate: '', usageLimit: ''
  });

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getAnalytics();
      if (res.data.success) {
        setSummary(res.data.summary);
        setStockAlerts(res.data.stockAlerts);
        setSalesTrend(res.data.salesTrend);
        setTopProducts(res.data.topProducts);
      }

      // Load products list
      const pRes = await adminAPI.getCustomers(); // Wait, let's load products list from public products api
      const prodRes = await adminAPI.getAllReviews(); // We can fetch reviews or products
      // Let's fetch all orders
      const ordRes = await adminAPI.getOrders();
      if (ordRes.data.success) setOrdersList(ordRes.data.orders);
      
      // Let's fetch coupons
      const cpRes = await adminAPI.getAllCoupons();
      if (cpRes.data.success) setCouponsList(cpRes.data.coupons);

      // Load all products list
      const allProd = await adminAPI.getAnalytics(); // Wait, we can fetch public products
      // To get full products, let's call the public products endpoint with limit 100
      const allP = await adminAPI.getAllReviews(); // Just helper, let's fetch products using Public API:
      const publicProductsRes = await adminAPI.getAnalytics(); // Let's create helper
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Helper to load products for management
  const loadManageProducts = async () => {
    try {
      // In db.js, the products collection contains the products list
      // Let's fetch products list from public API with high limit
      const xhr = await adminAPI.getAnalytics(); // triggers backend check
      // Let's use axios directly or create endpoint
      const axios = require('axios');
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/products?limit=100', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setProductsList(res.data.products);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAnalytics();
      loadManageProducts();
    }
  }, [user]);

  if (!isAuthenticated || user?.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto px-4 pt-40 pb-20 text-center">
        <h2 className="text-xl font-bold text-rose-500">Access Denied</h2>
        <p className="text-xs text-slate-500 mt-2">Only administrators can access this control panel.</p>
      </div>
    );
  }

  // --- PRODUCT CRUD ACTIONS ---
  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...prodForm,
      images: prodForm.imageStr ? prodForm.imageStr.split(',').map(s => s.trim()) : undefined
    };
    
    try {
      if (editingProductId) {
        const res = await adminAPI.updateProduct(editingProductId, payload);
        if (res.data.success) alert('Product updated successfully!');
      } else {
        const res = await adminAPI.createProduct(payload);
        if (res.data.success) alert('Product created successfully!');
      }
      setShowProductModal(false);
      loadManageProducts();
      fetchAnalytics();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit product.');
    }
  };

  const handleEditProductClick = (p) => {
    setEditingProductId(p.id);
    setProdForm({
      name: p.name,
      category: p.category,
      brand: p.brand || '',
      price: p.price,
      salePrice: p.salePrice || '',
      stock: p.stock,
      color: p.color || '',
      size: p.size || '',
      material: p.material || '',
      windproofRating: p.windproofRating || '5',
      waterproofRating: p.waterproofRating || '5',
      description: p.description || '',
      imageStr: p.images.join(', ')
    });
    setShowProductModal(true);
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product? This will clear all its reviews.')) return;
    try {
      const res = await adminAPI.deleteProduct(id);
      if (res.data.success) {
        alert('Product deleted successfully');
        loadManageProducts();
        fetchAnalytics();
      }
    } catch (err) {
      alert('Delete failed');
    }
  };

  // --- ORDER STATUS ACTIONS ---
  const handleOrderStatusUpdate = async (orderId, orderStatus, paymentStatus) => {
    try {
      const res = await adminAPI.updateOrderStatus(orderId, { orderStatus, paymentStatus });
      if (res.data.success) {
        alert('Order status updated!');
        setOrdersList(prev => prev.map(o => o.orderId === orderId ? { ...o, orderStatus: orderStatus || o.orderStatus, paymentStatus: paymentStatus || o.paymentStatus } : o));
      }
    } catch (err) {
      alert('Update failed');
    }
  };

  // --- COUPON ACTIONS ---
  const handleCouponSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await adminAPI.createCoupon(coupForm);
      if (res.data.success) {
        alert('Coupon created successfully!');
        setShowCouponModal(false);
        setCouponsList(prev => [res.data.coupon, ...prev]);
        setCoupForm({ code: '', discountType: 'percentage', discountValue: '', expiryDate: '', usageLimit: '' });
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create coupon.');
    }
  };

  const handleDeleteCoupon = async (code) => {
    if (!window.confirm(`Delete coupon "${code}"?`)) return;
    try {
      const res = await adminAPI.deleteCoupon(code);
      if (res.data.success) {
        alert('Coupon deleted successfully.');
        setCouponsList(prev => prev.filter(c => c.code !== code));
      }
    } catch (err) {
      alert('Delete failed');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
      
      {/* Admin Title Banner */}
      <div className="flex justify-between items-center mb-8 border-b border-slate-900 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-metallic">Control Panel</h1>
          <p className="text-xs text-slate-400 mt-1">Hello, Administrator. Manage catalog and review aggregates.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        
        {/* Left Sub-tabs Menu */}
        <div className="lg:col-span-1 bg-slate-950/40 border border-slate-900 rounded-3xl p-5 glass flex flex-col gap-1.5">
          <button
            onClick={() => setActiveSubTab('analytics')}
            className={`px-4 py-3 rounded-xl text-xs font-bold text-left transition-all ${activeSubTab === 'analytics' ? 'bg-accent text-slate-950' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'}`}
          >
            Dashboard Analytics
          </button>
          <button
            onClick={() => setActiveSubTab('products')}
            className={`px-4 py-3 rounded-xl text-xs font-bold text-left transition-all ${activeSubTab === 'products' ? 'bg-accent text-slate-950' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'}`}
          >
            Manage Products
          </button>
          <button
            onClick={() => setActiveSubTab('orders')}
            className={`px-4 py-3 rounded-xl text-xs font-bold text-left transition-all ${activeSubTab === 'orders' ? 'bg-accent text-slate-950' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'}`}
          >
            Manage Orders
          </button>
          <button
            onClick={() => setActiveSubTab('coupons')}
            className={`px-4 py-3 rounded-xl text-xs font-bold text-left transition-all ${activeSubTab === 'coupons' ? 'bg-accent text-slate-950' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'}`}
          >
            Manage Coupons
          </button>
        </div>

        {/* Right Content Area */}
        <div className="lg:col-span-4 flex flex-col gap-8">
          
          {/* ========================================================
              ANALYTICS SUB-TAB
             ======================================================== */}
          {activeSubTab === 'analytics' && (
            <>
              {/* Summary counters */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                
                <div className="glass border border-slate-900 p-5 rounded-2xl flex items-center gap-4">
                  <div className="p-3 bg-accent/10 rounded-xl text-accent"><FiTrendingUp className="w-5 h-5" /></div>
                  <div>
                    <span className="text-[10px] text-slate-500 block font-bold uppercase">Total Revenue</span>
                    <span className="text-lg font-black text-slate-200">${summary.totalRevenue?.toFixed(2) || '0.00'}</span>
                  </div>
                </div>

                <div className="glass border border-slate-900 p-5 rounded-2xl flex items-center gap-4">
                  <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400"><FiShoppingBag className="w-5 h-5" /></div>
                  <div>
                    <span className="text-[10px] text-slate-500 block font-bold uppercase">Orders Count</span>
                    <span className="text-lg font-black text-slate-200">{summary.ordersCount || 0}</span>
                  </div>
                </div>

                <div className="glass border border-slate-900 p-5 rounded-2xl flex items-center gap-4">
                  <div className="p-3 bg-teal-500/10 rounded-xl text-teal-400"><FiUsers className="w-5 h-5" /></div>
                  <div>
                    <span className="text-[10px] text-slate-500 block font-bold uppercase">Customers</span>
                    <span className="text-lg font-black text-slate-200">{summary.customersCount || 0}</span>
                  </div>
                </div>

                <div className="glass border border-slate-900 p-5 rounded-2xl flex items-center gap-4">
                  <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400"><FiBox className="w-5 h-5" /></div>
                  <div>
                    <span className="text-[10px] text-slate-500 block font-bold uppercase">Catalog Size</span>
                    <span className="text-lg font-black text-slate-200">{summary.productsCount || 0}</span>
                  </div>
                </div>

              </div>

              {/* Area Chart: Sales Trend & Revenue */}
              {salesTrend.length > 0 && (
                <div className="glass border border-slate-900 p-6 rounded-3xl h-80 flex flex-col gap-4">
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Revenue Reports (Current Year)</h3>
                  <div className="w-full h-full">
                    <ResponsiveContainer width="100%" height="90%">
                      <AreaChart data={salesTrend}>
                        <defs>
                          <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="month" stroke="#475569" fontSize={10} tickLine={false} />
                        <YAxis stroke="#475569" fontSize={10} tickLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b' }} labelStyle={{ color: '#94a3b8' }} />
                        <Area type="monotone" dataKey="revenue" stroke="#38bdf8" fillOpacity={1} fill="url(#colorRev)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Inventory Stock Alerts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Stock Warning Box */}
                <div className="glass border border-slate-900 rounded-3xl p-6 flex flex-col gap-4">
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5 text-rose-400">
                    <FiAlertTriangle /> Low Stock Warnings
                  </h3>
                  
                  {stockAlerts.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">All products are healthy. Zero stock shortages.</p>
                  ) : (
                    <div className="flex flex-col gap-2 max-h-52 overflow-y-auto pr-1">
                      {stockAlerts.map(p => (
                        <div key={p.id} className="flex justify-between items-center bg-rose-500/5 border border-rose-500/10 p-3 rounded-xl text-xs">
                          <span className="text-slate-300 font-semibold">{p.name}</span>
                          <span className="bg-rose-500 text-slate-950 font-bold px-2 py-0.5 rounded text-[10px]">Stock: {p.stock}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Top Selling Products List */}
                <div className="glass border border-slate-900 rounded-3xl p-6 flex flex-col gap-4">
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Top Performing Products</h3>
                  
                  {topProducts.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">No paid order item records found yet.</p>
                  ) : (
                    <div className="flex flex-col gap-2 max-h-52 overflow-y-auto pr-1">
                      {topProducts.map(p => (
                        <div key={p.id} className="flex justify-between items-center bg-slate-900/40 border border-slate-800 p-3 rounded-xl text-xs">
                          <span className="text-slate-300 font-semibold line-clamp-1">{p.name}</span>
                          <div className="flex gap-2">
                            <span className="text-slate-500 text-[10px]">Sales: {p.salesVolume}</span>
                            <span className="text-accent font-bold text-[10px]">${p.revenue.toFixed(2)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </>
          )}

          {/* ========================================================
              PRODUCTS MANAGER SUB-TAB
             ======================================================== */}
          {activeSubTab === 'products' && (
            <div className="flex flex-col gap-6">
              <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                <h2 className="text-xl font-bold text-slate-200 uppercase tracking-wider">Product Catalog CRUD</h2>
                <button
                  onClick={() => {
                    setEditingProductId(null);
                    setProdForm({
                      name: '', category: 'windproof', brand: '', price: '', salePrice: '',
                      stock: '', color: '', size: '', material: '', windproofRating: '5',
                      waterproofRating: '5', description: '', imageStr: ''
                    });
                    setShowProductModal(true);
                  }}
                  className="bg-accent hover:bg-accent-dark text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5"
                >
                  <FiPlus /> Add Umbrella
                </button>
              </div>

              {/* Add/Edit Product Form Modal Backdrop */}
              {showProductModal && (
                <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
                  <form onSubmit={handleProductSubmit} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full max-h-[85vh] overflow-y-auto flex flex-col gap-4 shadow-premium">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                      <h3 className="font-bold text-slate-200 text-sm uppercase">{editingProductId ? 'Edit Product' : 'Create Product'}</h3>
                      <button type="button" onClick={() => setShowProductModal(false)} className="text-slate-400 hover:text-white">
                        <FiX />
                      </button>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-slate-400 uppercase font-semibold">Name *</label>
                      <input
                        type="text" required
                        className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200"
                        value={prodForm.name}
                        onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-slate-400 uppercase font-semibold">Category *</label>
                        <select
                          className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 capitalize"
                          value={prodForm.category}
                          onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                        >
                          <option value="windproof">Windproof</option>
                          <option value="luxury">Luxury</option>
                          <option value="compact">Compact</option>
                          <option value="automatic">Automatic</option>
                          <option value="golf">Golf</option>
                          <option value="travel">Travel</option>
                          <option value="kids">Kids</option>
                          <option value="transparent">Transparent</option>
                          <option value="patio">Patio</option>
                          <option value="raincoats">Raincoats</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-slate-400 uppercase font-semibold">Brand</label>
                        <input
                          type="text"
                          className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200"
                          value={prodForm.brand}
                          onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-slate-400 uppercase font-semibold">Price ($) *</label>
                        <input
                          type="number" step="0.01" required
                          className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200"
                          value={prodForm.price}
                          onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-slate-400 uppercase font-semibold">Sale Price ($)</label>
                        <input
                          type="number" step="0.01"
                          className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200"
                          value={prodForm.salePrice}
                          onChange={(e) => setProdForm({ ...prodForm, salePrice: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-slate-400 uppercase font-semibold">Stock Inventory *</label>
                        <input
                          type="number" required
                          className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200"
                          value={prodForm.stock}
                          onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-slate-400 uppercase font-semibold">Color</label>
                        <input
                          type="text"
                          className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200"
                          value={prodForm.color}
                          onChange={(e) => setProdForm({ ...prodForm, color: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-slate-400 uppercase font-semibold">Canopy Images URLs (Comma separated)</label>
                      <input
                        type="text" placeholder="http://url-image-1, http://url-image-2"
                        className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200"
                        value={prodForm.imageStr}
                        onChange={(e) => setProdForm({ ...prodForm, imageStr: e.target.value })}
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-slate-400 uppercase font-semibold">Description</label>
                      <textarea
                        rows="3"
                        className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200"
                        value={prodForm.description}
                        onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                      />
                    </div>

                    <div className="flex gap-2 justify-end border-t border-slate-850 pt-3">
                      <button type="button" onClick={() => setShowProductModal(false)} className="px-4 py-2 border border-slate-800 text-slate-400 text-xs rounded-xl font-bold">
                        Cancel
                      </button>
                      <button type="submit" className="px-4 py-2 bg-accent hover:bg-accent-dark text-slate-950 text-xs rounded-xl font-bold">
                        {editingProductId ? 'Update' : 'Create'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Products Table list */}
              <div className="glass border border-slate-900 rounded-2xl overflow-hidden text-xs">
                <div className="grid grid-cols-12 gap-2 bg-slate-950/60 p-4 font-bold border-b border-slate-900 text-slate-300">
                  <div className="col-span-5">Product Name</div>
                  <div className="col-span-2">Category</div>
                  <div className="col-span-2 text-right">Price</div>
                  <div className="col-span-1 text-center">Stock</div>
                  <div className="col-span-2 text-center">Actions</div>
                </div>

                <div className="max-h-[50vh] overflow-y-auto">
                  {productsList.map((p) => (
                    <div key={p.id} className="grid grid-cols-12 gap-2 p-4 items-center border-b border-slate-900 last:border-0 hover:bg-slate-900/10">
                      <div className="col-span-5 font-semibold text-slate-200 line-clamp-1">{p.name}</div>
                      <div className="col-span-2 capitalize text-slate-400">{p.category}</div>
                      <div className="col-span-2 text-right text-slate-200">${(p.salePrice || p.price).toFixed(2)}</div>
                      <div className="col-span-1 text-center text-slate-200">{p.stock}</div>
                      <div className="col-span-2 flex justify-center gap-2">
                        <button
                          onClick={() => handleEditProductClick(p)}
                          className="p-1.5 border border-slate-800 hover:border-accent text-slate-400 hover:text-accent rounded-lg"
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-1.5 border border-slate-800 hover:border-rose-500 text-slate-400 hover:text-rose-500 rounded-lg"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================
              ORDERS MANAGER SUB-TAB
             ======================================================== */}
          {activeTab === 'orders' && activeSubTab === 'orders' && (
            <div className="flex flex-col gap-6">
              <h2 className="text-xl font-bold text-slate-200 uppercase tracking-wider mb-2">Orders Management</h2>
              
              <div className="glass border border-slate-900 rounded-2xl overflow-hidden text-xs">
                <div className="grid grid-cols-12 gap-2 bg-slate-950/60 p-4 font-bold border-b border-slate-900 text-slate-300">
                  <div className="col-span-2">Order ID</div>
                  <div className="col-span-3">Customer ID</div>
                  <div className="col-span-2 text-right">Total Paid</div>
                  <div className="col-span-3 text-center">Delivery Status</div>
                  <div className="col-span-2 text-center">Payment Status</div>
                </div>

                <div className="max-h-[50vh] overflow-y-auto">
                  {ordersList.map((order) => (
                    <div key={order.orderId} className="grid grid-cols-12 gap-2 p-4 items-center border-b border-slate-900 last:border-0 hover:bg-slate-900/10">
                      <div className="col-span-2 font-semibold text-slate-200">#{order.orderId}</div>
                      <div className="col-span-3 text-slate-500 line-clamp-1">{order.userId}</div>
                      <div className="col-span-2 text-right text-slate-200 font-bold">${order.total.toFixed(2)}</div>
                      
                      <div className="col-span-3 text-center">
                        <select
                          className="bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-[10px] text-slate-200 font-bold focus:outline-none"
                          value={order.orderStatus}
                          onChange={(e) => handleOrderStatusUpdate(order.orderId, e.target.value, null)}
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="packed">Packed</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>

                      <div className="col-span-2 text-center">
                        <select
                          className="bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-[10px] text-slate-200 font-bold focus:outline-none"
                          value={order.paymentStatus}
                          onChange={(e) => handleOrderStatusUpdate(order.orderId, null, e.target.value)}
                        >
                          <option value="pending">Pending</option>
                          <option value="paid">Paid</option>
                          <option value="failed">Failed</option>
                        </select>
                      </div>

                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================
              COUPONS MANAGER SUB-TAB
             ======================================================== */}
          {activeSubTab === 'coupons' && (
            <div className="flex flex-col gap-6">
              <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                <h2 className="text-xl font-bold text-slate-200 uppercase tracking-wider">Coupons & Promotions</h2>
                <button
                  onClick={() => setShowCouponModal(true)}
                  className="bg-accent hover:bg-accent-dark text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5"
                >
                  <FiPlus /> Create Coupon
                </button>
              </div>

              {/* Coupon Form Modal */}
              {showCouponModal && (
                <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
                  <form onSubmit={handleCouponSubmit} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full flex flex-col gap-4 shadow-premium">
                    <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                      <h3 className="font-bold text-slate-200 text-sm uppercase">Create Promo Code</h3>
                      <button type="button" onClick={() => setShowCouponModal(false)} className="text-slate-400 hover:text-white">
                        <FiX />
                      </button>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-slate-400 uppercase font-semibold">Coupon Code *</label>
                      <input
                        type="text" required placeholder="E.g. AUTUMN30"
                        className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200"
                        value={coupForm.code}
                        onChange={(e) => setCoupForm({ ...coupForm, code: e.target.value })}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-slate-400 uppercase font-semibold">Discount Type *</label>
                        <select
                          className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200"
                          value={coupForm.discountType}
                          onChange={(e) => setCoupForm({ ...coupForm, discountType: e.target.value })}
                        >
                          <option value="percentage">Percentage</option>
                          <option value="flat">Flat ($)</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-slate-400 uppercase font-semibold">Value *</label>
                        <input
                          type="number" required
                          className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200"
                          value={coupForm.discountValue}
                          onChange={(e) => setCoupForm({ ...coupForm, discountValue: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-slate-400 uppercase font-semibold">Expiry Date *</label>
                      <input
                        type="datetime-local" required
                        className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200"
                        value={coupForm.expiryDate}
                        onChange={(e) => setCoupForm({ ...coupForm, expiryDate: e.target.value })}
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-slate-400 uppercase font-semibold">Usage Limit *</label>
                      <input
                        type="number" required
                        className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200"
                        value={coupForm.usageLimit}
                        onChange={(e) => setCoupForm({ ...coupForm, usageLimit: e.target.value })}
                      />
                    </div>

                    <div className="flex gap-2 justify-end border-t border-slate-850 pt-3">
                      <button type="button" onClick={() => setShowCouponModal(false)} className="px-4 py-2 border border-slate-800 text-slate-400 text-xs rounded-xl font-bold">
                        Cancel
                      </button>
                      <button type="submit" className="px-4 py-2 bg-accent hover:bg-accent-dark text-slate-950 text-xs rounded-xl font-bold">
                        Create
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Coupons List Table */}
              <div className="glass border border-slate-900 rounded-2xl overflow-hidden text-xs">
                <div className="grid grid-cols-12 gap-2 bg-slate-950/60 p-4 font-bold border-b border-slate-900 text-slate-300">
                  <div className="col-span-3">Coupon Code</div>
                  <div className="col-span-2">Type</div>
                  <div className="col-span-2 text-right">Value</div>
                  <div className="col-span-2 text-center">Usage count</div>
                  <div className="col-span-2 text-center">Expiry</div>
                  <div className="col-span-1 text-center">Action</div>
                </div>

                <div className="max-h-[50vh] overflow-y-auto">
                  {couponsList.map((c) => (
                    <div key={c.code} className="grid grid-cols-12 gap-2 p-4 items-center border-b border-slate-900 last:border-0 hover:bg-slate-900/10">
                      <div className="col-span-3 font-semibold text-slate-200 uppercase">{c.code}</div>
                      <div className="col-span-2 capitalize text-slate-400">{c.discountType}</div>
                      <div className="col-span-2 text-right text-slate-200">
                        {c.discountType === 'percentage' ? `${c.discountValue}%` : `$${c.discountValue.toFixed(2)}`}
                      </div>
                      <div className="col-span-2 text-center text-slate-200">{c.usageCount} / {c.usageLimit}</div>
                      <div className="col-span-2 text-center text-slate-400">{new Date(c.expiryDate).toLocaleDateString()}</div>
                      <div className="col-span-1 flex justify-center">
                        <button
                          onClick={() => handleDeleteCoupon(c.code)}
                          className="p-1.5 border border-slate-800 hover:border-rose-500 text-slate-400 hover:text-rose-500 rounded-lg"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
