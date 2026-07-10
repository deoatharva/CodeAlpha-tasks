import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import RainCanvas from '../components/common/RainCanvas';
import ProductCard from '../components/common/ProductCard';
import { productAPI } from '../services/api';
import { productsStart, productsSuccess, productsFailure } from '../redux/slices/productSlice';
import { motion } from 'framer-motion';
import { FiWind, FiShield, FiTrendingUp, FiCheckCircle } from 'react-icons/fi';

const Home = () => {
  const dispatch = useDispatch();
  const { products, loading } = useSelector(state => state.products);

  useEffect(() => {
    const fetchHomeProducts = async () => {
      dispatch(productsStart());
      try {
        const res = await productAPI.getProducts({ limit: 8 });
        if (res.data.success) {
          dispatch(productsSuccess(res.data));
        }
      } catch (err) {
        dispatch(productsFailure(err.message));
      }
    };
    fetchHomeProducts();
  }, [dispatch]);

  const featuredProducts = products.filter(p => p.featured).slice(0, 4);
  const bestsellers = products.filter(p => p.bestseller).slice(0, 4);

  return (
    <div className="relative min-h-screen pt-20 overflow-hidden">
      
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[85vh] flex items-center justify-center py-20 px-4 md:px-8 border-b border-slate-900 bg-gradient-to-b from-slate-950 to-slate-900">
        <RainCanvas opacity={0.3} />
        <div className="max-w-5xl mx-auto text-center relative z-10 flex flex-col items-center">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-xs uppercase tracking-[0.3em] font-extrabold text-accent bg-accent/10 px-4 py-1.5 rounded-full border border-accent/20 mb-6"
          >
            Engineered for the Storm
          </motion.span>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-7xl font-extrabold text-metallic tracking-tight mb-8 leading-tight max-w-4xl"
          >
            Premium Rain Protection <br className="hidden sm:inline" />
            <span className="text-rain font-black">Without Compromise</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-slate-400 text-base sm:text-lg md:text-xl leading-relaxed max-w-2xl mb-10"
          >
            Discover our collection of high-performance, windproof, and handcrafted luxury umbrellas, engineered with aviation-grade carbon frames and Teflon-shielded canopies.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link
              to="/shop"
              className="bg-accent hover:bg-accent-dark text-slate-950 font-bold px-8 py-3.5 rounded-full text-base transition-all duration-300 shadow shadow-accent/20 hover:scale-105"
            >
              Shop the Collection
            </Link>
            <Link
              to="/about"
              className="glass hover:bg-slate-900 border border-slate-700/60 text-slate-200 font-bold px-8 py-3.5 rounded-full text-base transition-all duration-300 hover:scale-105"
            >
              Our Craftsmanship
            </Link>
          </motion.div>
        </div>
      </section>

      {/* 2. VALUE PROPOSITIONS */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-slate-900/60">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-extrabold text-metallic mb-4">Precision Engineering</h2>
          <p className="text-slate-400 max-w-xl mx-auto text-sm">Every UmbrellaHub shield is built using premium components tested to defy the harshest wet-weather conditions.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="glass p-8 rounded-2xl border border-slate-800/80 flex flex-col items-center text-center">
            <div className="p-4 bg-accent/10 border border-accent/20 rounded-2xl text-accent mb-6">
              <FiWind className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-200 mb-3">60+ MPH Windproof</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Aerodynamic double-canopy venting systems release wind pressure from underneath, preventing flips in strong gales.
            </p>
          </div>

          <div className="glass p-8 rounded-2xl border border-slate-800/80 flex flex-col items-center text-center">
            <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 mb-6">
              <FiShield className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-200 mb-3">Teflon Eco Shield</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Durable water repellent canopy treatment causes rain to bead up and run off immediately. Shakes completely dry in one movement.
            </p>
          </div>

          <div className="glass p-8 rounded-2xl border border-slate-800/80 flex flex-col items-center text-center">
            <div className="p-4 bg-teal-500/10 border border-teal-500/20 rounded-2xl text-teal-400 mb-6">
              <FiTrendingUp className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-200 mb-3">Lifetime Guarantee</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              We stand behind our materials. If your frame breaks or canopy fails due to craftsmanship, we will replace it under warranty.
            </p>
          </div>

        </div>
      </section>

      {/* 3. FEATURED PRODUCTS */}
      {featuredProducts.length > 0 && (
        <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-slate-900/60">
          <div className="flex justify-between items-end mb-12">
            <div>
              <span className="text-accent text-xs font-bold tracking-wider uppercase">Handpicked Highlights</span>
              <h2 className="text-3xl font-extrabold text-metallic mt-2">Featured Shields</h2>
            </div>
            <Link to="/shop" className="text-sm font-semibold text-accent hover:text-accent-dark transition-colors">
              View All Shop →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* 4. BEST SELLERS */}
      {bestsellers.length > 0 && (
        <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <span className="text-rose-400 text-xs font-bold tracking-wider uppercase">Most Popular Choice</span>
              <h2 className="text-3xl font-extrabold text-metallic mt-2">Best Sellers</h2>
            </div>
            <Link to="/shop?sort=best-selling" className="text-sm font-semibold text-accent hover:text-accent-dark transition-colors">
              Shop Bestselling →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestsellers.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* 5. TESTIMONIALS */}
      <section className="py-20 bg-slate-950/40 border-y border-slate-900">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <span className="text-accent text-xs font-bold tracking-wider uppercase">Customer Experience</span>
          <h2 className="text-3xl font-extrabold text-metallic mt-2 mb-12">What Storm Chasers Say</h2>
          
          <div className="glass p-8 md:p-12 rounded-3xl border border-slate-800/80 relative">
            <p className="text-slate-300 text-base md:text-lg italic leading-relaxed mb-8">
              "The StormGuard Classic is a revelation. I live in Edinburgh where winds are brutal during rainstorms. Standard umbrellas last about two minutes here. This one felt rock-solid, and when I folded it, one shake left it bone-dry."
            </p>
            <div>
              <h4 className="font-bold text-slate-200 text-sm">Alastair K.</h4>
              <span className="text-slate-500 text-xs uppercase">Verified Customer — Edinburgh</span>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;
