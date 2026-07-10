import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMail, FiPhone, FiMapPin, FiTwitter, FiInstagram, FiFacebook } from 'react-icons/fi';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <footer className="bg-slate-950/80 border-t border-slate-900 mt-20 pt-16 pb-8 backdrop-blur-md relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          
          {/* Brand Info */}
          <div>
            <span className="text-xl font-extrabold tracking-tight font-sans text-metallic">
              Umbrella<span className="text-accent">Hub</span>
            </span>
            <p className="mt-4 text-sm text-slate-400 leading-relaxed">
              Engineered to defy the elements. We craft premium, high-performance rain protection gear and luxury umbrellas designed to stand the test of time and weather.
            </p>
            <div className="flex gap-4 mt-6">
              <a href="#" className="p-2 bg-slate-900 border border-slate-800 rounded-full text-slate-400 hover:text-accent hover:border-accent transition-colors">
                <FiTwitter className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 bg-slate-900 border border-slate-800 rounded-full text-slate-400 hover:text-accent hover:border-accent transition-colors">
                <FiInstagram className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 bg-slate-900 border border-slate-800 rounded-full text-slate-400 hover:text-accent hover:border-accent transition-colors">
                <FiFacebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Shop Links */}
          <div>
            <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-4">Shop Collections</h4>
            <ul className="flex flex-col gap-2.5 text-sm text-slate-400">
              <li><Link to="/shop?category=windproof" className="hover:text-accent transition-colors">Windproof Umbrellas</Link></li>
              <li><Link to="/shop?category=luxury" className="hover:text-accent transition-colors">Handcrafted Luxury</Link></li>
              <li><Link to="/shop?category=compact" className="hover:text-accent transition-colors">Compact & Travel</Link></li>
              <li><Link to="/shop?category=golf" className="hover:text-accent transition-colors">Oversized Golf</Link></li>
              <li><Link to="/shop?category=transparent" className="hover:text-accent transition-colors">Transparent Domes</Link></li>
              <li><Link to="/shop?category=patio" className="hover:text-accent transition-colors">Outdoor Patio & Beach</Link></li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-4">Support & Care</h4>
            <ul className="flex flex-col gap-2.5 text-sm text-slate-400">
              <li><Link to="/contact" className="hover:text-accent transition-colors">Contact Support</Link></li>
              <li><Link to="/contact#faq" className="hover:text-accent transition-colors">Frequently Asked Questions</Link></li>
              <li><Link to="/about" className="hover:text-accent transition-colors">Sustainability & Quality</Link></li>
              <li><span className="cursor-not-allowed text-slate-500">Shipping & Returns policy</span></li>
              <li><span className="cursor-not-allowed text-slate-500">Lifetime Warranty Terms</span></li>
            </ul>
          </div>

          {/* Newsletter Signup */}
          <div>
            <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-4">Join the Hub</h4>
            <p className="text-sm text-slate-400 mb-4 leading-relaxed">
              Subscribe to receive seasonal collections launches, buying guides, and exclusive discounts.
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col gap-2">
              <div className="relative">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 pl-3 pr-10 text-sm text-slate-200 focus:outline-none focus:border-accent"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <button type="submit" className="absolute right-3 top-3 text-slate-400 hover:text-accent">
                  <FiMail className="w-4.5 h-4.5" />
                </button>
              </div>
              {subscribed && (
                <span className="text-xs font-semibold text-emerald-400 mt-1">
                  Thank you! You have successfully subscribed to the newsletter.
                </span>
              )}
            </form>
          </div>
        </div>

        {/* Bottom divider and info */}
        <div className="border-t border-slate-900/60 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500 gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <span>© 2026 UmbrellaHub Inc. All rights reserved.</span>
            <span className="hidden sm:inline">|</span>
            <span className="flex items-center gap-1"><FiMapPin /> Seattle, WA, USA</span>
          </div>
          <div className="flex gap-6">
            <span className="cursor-not-allowed">Terms of Service</span>
            <span className="cursor-not-allowed">Privacy Policy</span>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
