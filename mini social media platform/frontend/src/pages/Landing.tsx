import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Sparkles, MessageSquare } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#0B0A0F] text-white relative overflow-hidden flex flex-col justify-between">
      {/* Aurora style glowing blobs */}
      <div className="absolute top-[-15%] left-[-10%] w-[55%] h-[55%] rounded-full bg-indigo-500/10 blur-[130px] animate-pulse" />
      <div className="absolute bottom-[-15%] right-[-10%] w-[55%] h-[55%] rounded-full bg-pink-500/10 blur-[130px] animate-pulse" />

      {/* Header */}
      <header className="max-w-7xl w-full mx-auto px-6 h-20 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center font-black text-xl shadow-lg shadow-purple-500/25">
            V
          </span>
          <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
            VibeSpace
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white transition-colors">
            Sign In
          </Link>
          <Link
            to="/register"
            className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 hover:opacity-95 rounded-xl transition-all shadow-lg shadow-purple-500/25"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Body */}
      <main className="max-w-7xl w-full mx-auto px-6 py-12 flex flex-col lg:flex-row items-center gap-12 z-10 my-auto">
        {/* Left column */}
        <div className="flex-1 flex flex-col gap-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full text-purple-400 text-[10px] uppercase font-bold self-center lg:self-start tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-pink-400" />
            <span>Modern Social Canvas</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-none text-white">
            Express Your Vibe. <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Share in Real Time.
            </span>
          </h1>
          <p className="text-slate-400 text-sm md:text-base max-w-xl mx-auto lg:mx-0 leading-relaxed font-light">
            Welcome to VibeSpace—a trendy, frosted glass platform for creators. Share visual feeds, publish stories that self-destruct in 24 hours, generate descriptions with an AI assistant, and chat through a sleek message system.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start mt-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 hover:opacity-95 font-bold rounded-xl flex items-center justify-center gap-2 text-xs uppercase tracking-wider shadow-lg shadow-purple-500/30"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-6 py-3.5 bg-white/5 border border-white/10 hover:bg-white/10 font-bold rounded-xl text-xs uppercase tracking-wider flex items-center justify-center"
            >
              Explore Feed
            </Link>
          </div>
        </div>

        {/* Right column (Mock Glass Card Deck) */}
        <div className="flex-1 w-full max-w-lg relative select-none">
          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 to-pink-500 rounded-3xl blur-[40px] opacity-15 animate-pulse" />
          <div className="bg-white/5 border border-white/10 rounded-3xl p-5 relative flex flex-col gap-4 backdrop-blur-lg">
            
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-pink-500 flex items-center justify-center font-bold text-white text-xs">
                  JD
                </div>
                <div>
                  <div className="text-xs font-bold text-white">John Doe</div>
                  <span className="text-[9px] text-slate-500">Creator Node</span>
                </div>
              </div>
              <span className="text-[10px] text-purple-400 font-bold tracking-wider">ACTIVE</span>
            </div>

            {/* Mock Visual Content */}
            <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-slate-950/20">
              <div className="h-48 w-full bg-gradient-to-br from-indigo-900/40 via-purple-900/40 to-pink-900/40 flex items-center justify-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">[Visual Gallery Showcase]</span>
              </div>
              
              {/* Glass overlay details badge */}
              <div className="absolute bottom-3 left-3 right-3 bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-3 flex justify-between items-center">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] font-bold text-white">Project Moodboard</span>
                  <span className="text-[8px] text-slate-400">#design #uidesign</span>
                </div>
                <span className="text-[10px] font-bold text-pink-400">❤️ 124</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Feature section */}
      <footer className="bg-[#0B0A0F]/80 border-t border-white/5 z-10 py-12">
        <div className="max-w-7xl w-full mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 flex-shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-xs uppercase tracking-wider mb-1 text-white">Instant Messenger Shell</h3>
              <p className="text-slate-400 text-xs leading-relaxed font-light">Direct messaging with active chat logs, typing bubbles, and live online chips.</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 flex-shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-xs uppercase tracking-wider mb-1 text-white">Editorial Vibe Decks</h3>
              <p className="text-slate-400 text-xs leading-relaxed font-light">Explore trending creators using elegant layouts with card metadata overlays.</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400 flex-shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-xs uppercase tracking-wider mb-1 text-white">AI caption deck</h3>
              <p className="text-slate-400 text-xs leading-relaxed font-light">Leverage integrated natural language models to auto-draft post details.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
