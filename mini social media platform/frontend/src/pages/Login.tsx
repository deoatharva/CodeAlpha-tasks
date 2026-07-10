import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { API } from '../api/axios';

export default function Login() {
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await API.post('/auth/login', { email, password });
      const { user, profile, accessToken } = res.data;
      setAuth(user, profile, accessToken);
      navigate('/feed');
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0B0A0F] p-6 relative overflow-hidden font-sans">
      {/* Decorative Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-pink-500/10 blur-[130px] pointer-events-none" />

      <div className="w-full max-w-md bg-[#13111A]/60 border border-white/5 rounded-3xl p-8 relative flex flex-col gap-6 backdrop-blur-xl shadow-2xl">
        {/* Title */}
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <span className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-purple-500/25">
              V
            </span>
            <span className="font-extrabold text-lg text-white tracking-tight">VibeSpace</span>
          </Link>
          <h2 className="text-2xl font-extrabold text-white">Welcome Back</h2>
          <p className="text-xs text-slate-500 mt-1 uppercase font-bold tracking-wider">Please enter your credentials to login</p>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-red-500 text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="name@example.com"
              className="w-full bg-slate-950 border border-white/5 focus:border-purple-500/50 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-700 outline-none transition-all"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Password</label>
              <button
                type="button"
                onClick={async () => {
                  if (!email) {
                    setError('Please enter your email to request a reset link.');
                    return;
                  }
                  try {
                    const res = await API.post('/auth/forgot-password', { email });
                    alert(`Reset Link: ${res.data.resetToken} (Demo purposes)`);
                  } catch (err: any) {
                    setError(err.response?.data?.message || 'Error requesting reset.');
                  }
                }}
                className="text-[10px] font-bold text-purple-400 hover:underline uppercase tracking-wider"
              >
                Forgot Password?
              </button>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="w-full bg-slate-950 border border-white/5 focus:border-purple-500/50 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-700 outline-none transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 disabled:opacity-50 text-white font-bold rounded-xl py-3 text-sm mt-2 transition-all shadow-lg shadow-purple-500/20 flex items-center justify-center uppercase tracking-wider"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="text-center text-xs text-slate-400 pt-3 border-t border-white/5 uppercase font-bold tracking-wider">
          Don't have an account?{' '}
          <Link to="/register" className="font-bold text-purple-400 hover:underline ml-1">
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}
