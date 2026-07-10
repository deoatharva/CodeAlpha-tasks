import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0B0A0F] text-white flex flex-col items-center justify-center p-6 text-center font-sans">
      <AlertCircle className="w-16 h-16 text-purple-400 animate-bounce mb-6" />
      <h1 className="text-4xl font-extrabold tracking-tight mb-2">404 - Vibe Lost</h1>
      <p className="text-slate-400 text-xs max-w-sm mb-6 uppercase tracking-wider font-bold">
        The page you are looking for has either expired, been deleted, or never existed in the first place.
      </p>
      <Link
        to="/feed"
        className="px-6 py-3 bg-gradient-to-tr from-indigo-500 to-pink-500 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all shadow-md shadow-purple-500/20"
      >
        Return to Feed
      </Link>
    </div>
  );
}
