import React from 'react';
import { FiWind, FiHeart, FiGlobe, FiEye } from 'react-icons/fi';

const AboutUs = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
      
      {/* 1. Intro Banner */}
      <div className="text-center mb-20 max-w-3xl mx-auto">
        <span className="text-accent text-xs font-bold uppercase tracking-[0.25em]">Our Story</span>
        <h1 className="text-4xl sm:text-6xl font-extrabold text-metallic mt-2 mb-6">Designed to Defy the Storm</h1>
        <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
          UmbrellaHub was founded with a single mission: to end the era of cheap, disposable plastic umbrellas that end up in landfills after a single windy day.
        </p>
      </div>

      {/* 2. Grid Story */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
        <div className="aspect-video w-full rounded-3xl overflow-hidden bg-slate-900 border border-slate-900 shadow-premium">
          <img
            src="https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=800&q=80"
            alt="Umbrella crafting"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex flex-col gap-5 text-sm text-slate-400 leading-relaxed">
          <h2 className="text-2xl font-bold text-slate-200">The Problem with Disposable Culture</h2>
          <p>
            Every year, over 30 million umbrellas are thrown away globally. Built from thin aluminum ribs and cheap nylon, they flip inside out in minor winds, snap at the joints, and fail to keep rain out.
          </p>
          <p>
            We set out to re-engineer rain gear from the ground up. By using structural aerospace materials like flexible fiberglass and carbon fiber alongside high-density Teflon coatings, we created shields that resist forces, dry instantly, and carry a lifetime warranty.
          </p>
        </div>
      </div>

      {/* 3. Core Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-20">
        
        <div className="glass p-6 rounded-2xl border border-slate-900 flex flex-col gap-4 text-center items-center">
          <div className="p-3 bg-accent/10 border border-accent/20 rounded-xl text-accent">
            <FiWind className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Aero-Frame Design</h3>
          <p className="text-xs text-slate-400">Canopy vents release upward air currents, avoiding structural buckling under heavy wind pressures.</p>
        </div>

        <div className="glass p-6 rounded-2xl border border-slate-900 flex flex-col gap-4 text-center items-center">
          <div className="p-3 bg-teal-500/10 border border-teal-500/20 rounded-xl text-teal-400">
            <FiGlobe className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Eco-Fabric Canopy</h3>
          <p className="text-xs text-slate-400">Our canopies are crafted from 100% recycled PET bottles, reducing plastic waste while preserving high-density weaves.</p>
        </div>

        <div className="glass p-6 rounded-2xl border border-slate-900 flex flex-col gap-4 text-center items-center">
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400">
            <FiHeart className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Crafted Handles</h3>
          <p className="text-xs text-slate-400">From FSC-certified chestnut woods to ergonomic slip-free rubbers, our handles provide secure grips.</p>
        </div>

        <div className="glass p-6 rounded-2xl border border-slate-900 flex flex-col gap-4 text-center items-center">
          <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
            <FiEye className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Teflon Shield</h3>
          <p className="text-xs text-slate-400">Canopies are treated with dry-shield Teflon coat which causes rain to slide off, shaking dry instantly.</p>
        </div>

      </div>

    </div>
  );
};

export default AboutUs;
