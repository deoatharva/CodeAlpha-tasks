import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { FiSearch, FiShoppingCart, FiHeart, FiUser, FiMenu, FiX, FiLogOut, FiLayout } from 'react-icons/fi';
import { logout } from '../../redux/slices/authSlice';
import { productAPI } from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const { items } = useSelector(state => state.cart);
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  
  const searchRef = useRef(null);
  const profileRef = useRef(null);

  // Cart item count sum
  const cartItemsCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = user?.wishlist?.length || 0;

  // Fetch search suggestions
  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      if (searchQuery.trim().length >= 2) {
        try {
          const res = await productAPI.getSuggestions(searchQuery);
          if (res.data.success) {
            setSuggestions(res.data.suggestions);
          }
        } catch (e) {
          setSuggestions([]);
        }
      } else {
        setSuggestions([]);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // Click outside to close search/dropdowns
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchFocused(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery)}`);
      setSearchFocused(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    setProfileDropdownOpen(false);
    navigate('/');
  };

  return (
    <nav className="glass-nav fixed top-0 left-0 w-full z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <span className="text-2xl font-extrabold tracking-tight font-sans text-metallic">
              Umbrella<span className="text-accent">Hub</span>
            </span>
          </Link>

          {/* Desktop Search Bar */}
          <div className="hidden md:block flex-grow max-w-md mx-6" ref={searchRef}>
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                placeholder="Search premium umbrellas..."
                className="w-full bg-slate-900/60 border border-slate-700/60 rounded-full py-2 pl-4 pr-10 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all duration-300"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
              />
              <button type="submit" className="absolute right-3 top-2.5 text-slate-400 hover:text-accent">
                <FiSearch className="w-4 h-4" />
              </button>

              {/* Autocomplete Suggestions */}
              <AnimatePresence>
                {searchFocused && suggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-12 left-0 w-full bg-slate-900/95 border border-slate-700/80 rounded-2xl shadow-premium overflow-hidden z-50 backdrop-blur-md"
                  >
                    {suggestions.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          navigate(`/product/${item.id}`);
                          setSearchFocused(false);
                          setSearchQuery('');
                        }}
                        className="flex items-center gap-3 p-3 hover:bg-slate-800/80 cursor-pointer transition-all duration-200 border-b border-slate-800 last:border-0"
                      >
                        <img src={item.image} alt={item.name} className="w-10 h-10 object-cover rounded-lg" />
                        <div className="flex-grow">
                          <h4 className="text-sm font-semibold text-slate-200 line-clamp-1">{item.name}</h4>
                          <span className="text-xs text-slate-400 capitalize">{item.category}</span>
                        </div>
                        <span className="text-sm font-semibold text-accent">${item.price.toFixed(2)}</span>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-6 text-sm font-medium">
            <NavLink to="/" className={({ isActive }) => isActive ? 'nav-link-active text-slate-200' : 'text-slate-300 hover:text-accent transition-colors'}>Home</NavLink>
            <NavLink to="/shop" className={({ isActive }) => isActive ? 'nav-link-active text-slate-200' : 'text-slate-300 hover:text-accent transition-colors'}>Shop</NavLink>
            <NavLink to="/about" className={({ isActive }) => isActive ? 'nav-link-active text-slate-200' : 'text-slate-300 hover:text-accent transition-colors'}>About</NavLink>
            <NavLink to="/blog" className={({ isActive }) => isActive ? 'nav-link-active text-slate-200' : 'text-slate-300 hover:text-accent transition-colors'}>Blog</NavLink>
            <NavLink to="/contact" className={({ isActive }) => isActive ? 'nav-link-active text-slate-200' : 'text-slate-300 hover:text-accent transition-colors'}>Contact</NavLink>
          </div>

          {/* Actions Icons */}
          <div className="flex items-center gap-4">
            
            {/* Wishlist */}
            <Link to="/wishlist" className="relative p-2 text-slate-300 hover:text-accent transition-colors">
              <FiHeart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link to="/cart" className="relative p-2 text-slate-300 hover:text-accent transition-colors">
              <FiShoppingCart className="w-5 h-5" />
              {cartItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-accent text-slate-900 text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {cartItemsCount}
                </span>
              )}
            </Link>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              {isAuthenticated ? (
                <>
                  <button
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className="flex items-center gap-1 p-2 text-slate-300 hover:text-accent transition-colors focus:outline-none"
                  >
                    <FiUser className="w-5 h-5" />
                  </button>
                  <AnimatePresence>
                    {profileDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 mt-3 w-52 bg-slate-900 border border-slate-700/80 rounded-2xl shadow-premium overflow-hidden z-50 backdrop-blur-md"
                      >
                        <div className="p-3 border-b border-slate-800">
                          <p className="text-sm font-semibold text-slate-200 line-clamp-1">{user?.fullName}</p>
                          <p className="text-xs text-slate-400 line-clamp-1">{user?.email}</p>
                        </div>
                        {user?.role === 'admin' && (
                          <Link
                            to="/admin"
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800/80 hover:text-accent transition-all duration-200"
                          >
                            <FiLayout className="w-4 h-4" /> Admin Panel
                          </Link>
                        )}
                        <Link
                          to="/dashboard"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800/80 hover:text-accent transition-all duration-200"
                        >
                          <FiUser className="w-4 h-4" /> User Dashboard
                        </Link>
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-rose-400 hover:bg-rose-500/10 transition-all duration-200 text-left"
                        >
                          <FiLogOut className="w-4 h-4" /> Logout
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                <Link to="/login" className="flex items-center gap-1 p-2 text-slate-300 hover:text-accent transition-colors">
                  <FiUser className="w-5 h-5" />
                </Link>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-300 hover:text-accent transition-colors focus:outline-none"
            >
              {mobileMenuOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-slate-800 bg-slate-950/95 overflow-hidden backdrop-blur-lg"
          >
            <div className="p-4 flex flex-col gap-4">
              {/* Mobile search */}
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  placeholder="Search premium umbrellas..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-full py-2 pl-4 pr-10 text-sm focus:outline-none focus:border-accent"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="absolute right-3 top-2.5 text-slate-400">
                  <FiSearch className="w-4 h-4" />
                </button>
              </form>
              
              <div className="flex flex-col gap-3 font-medium text-slate-300 pl-2">
                <Link to="/" onClick={() => setMobileMenuOpen(false)} className="hover:text-accent py-1">Home</Link>
                <Link to="/shop" onClick={() => setMobileMenuOpen(false)} className="hover:text-accent py-1">Shop</Link>
                <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="hover:text-accent py-1">About</Link>
                <Link to="/blog" onClick={() => setMobileMenuOpen(false)} className="hover:text-accent py-1">Blog</Link>
                <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="hover:text-accent py-1">Contact</Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
