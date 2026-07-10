import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiMail, FiLock, FiAlertCircle } from 'react-icons/fi';
import { authAPI } from '../../src/services/api';
import { authStart, authSuccess, authFailure } from '../../src/redux/slices/authSlice';

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();

  const { loading, error } = useSelector(state => state.auth);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');

  const redirectPath = searchParams.get('redirect') || '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!email || !password) {
      setFormError('Please enter email and password.');
      return;
    }

    dispatch(authStart());
    try {
      const res = await authAPI.login({ email, password });
      if (res.data.success) {
        dispatch(authSuccess({
          token: res.data.token,
          user: res.data.user
        }));
        // Navigate
        navigate(redirectPath ? `/${redirectPath}` : '/');
      }
    } catch (err) {
      dispatch(authFailure(err.response?.data?.message || 'Login failed. Please check credentials.'));
    }
  };

  const handleGoogleLogin = async () => {
    dispatch(authStart());
    try {
      // In mock mode, we pass a mocked profile. In production, this would trigger Firebase sign-in popups.
      const mockGoogleProfile = {
        uid: 'google_user_' + Math.random().toString(36).substring(2, 10),
        email: 'google_customer@example.com',
        fullName: 'Alex Rainseeker',
        token: 'mock_google_token_12345'
      };

      const res = await authAPI.googleLogin(mockGoogleProfile);
      if (res.data.success) {
        dispatch(authSuccess({
          token: res.data.token,
          user: res.data.user
        }));
        navigate(redirectPath ? `/${redirectPath}` : '/');
      }
    } catch (err) {
      dispatch(authFailure('Google Authentication failed.'));
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 pt-40 pb-20">
      <div className="glass border border-slate-900 rounded-3xl p-8 shadow-premium">
        
        <div className="text-center mb-8">
          <h2 className="text-2xl font-extrabold text-metallic tracking-tight">Welcome Back</h2>
          <p className="text-xs text-slate-400 mt-2">Sign in to manage your orders and wishlist.</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-slate-400 font-semibold uppercase">Email Address</label>
            <div className="relative">
              <input
                type="email"
                placeholder="customer@umbrellahub.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-200 focus:outline-none focus:border-accent"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <FiMail className="absolute left-3.5 top-3.5 text-slate-500 w-4 h-4" />
            </div>
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-slate-400 font-semibold uppercase">Password</label>
            <div className="relative">
              <input
                type="password"
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-200 focus:outline-none focus:border-accent"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <FiLock className="absolute left-3.5 top-3.5 text-slate-500 w-4 h-4" />
            </div>
          </div>

          {(formError || error) && (
            <div className="flex items-center gap-1.5 text-rose-400 text-xs font-semibold bg-rose-500/5 border border-rose-500/10 p-2.5 rounded-xl">
              <FiAlertCircle />
              <span>{formError || error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accent hover:bg-accent-dark text-slate-950 font-bold py-3 rounded-full text-xs uppercase tracking-wider transition-colors shadow"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center my-6 text-slate-600 text-xs uppercase tracking-wider font-semibold">
          <div className="flex-grow border-t border-slate-900"></div>
          <span className="px-3">or</span>
          <div className="flex-grow border-t border-slate-900"></div>
        </div>

        {/* Google SSO */}
        <button
          onClick={handleGoogleLogin}
          className="w-full bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 font-semibold py-3 rounded-full text-xs flex items-center justify-center gap-2 transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
            <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Continue with Google
        </button>

        <p className="text-center text-xs text-slate-500 mt-6">
          Don't have an account? <Link to="/register" className="text-accent font-bold hover:underline">Register here</Link>
        </p>

        {/* Demo Credentials Alert */}
        <div className="mt-8 bg-accent/5 border border-accent/10 rounded-2xl p-4 text-[10px] text-slate-400 leading-normal">
          <p className="font-bold text-accent mb-1 uppercase tracking-wider">Demo User Credentials:</p>
          <p><strong>Customer</strong>: customer@umbrellahub.com / User@hub123</p>
          <p className="mt-1"><strong>Admin</strong>: admin@umbrellahub.com / Admin@hub123</p>
        </div>

      </div>
    </div>
  );
};

export default Login;
