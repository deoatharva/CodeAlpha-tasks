import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Mail, Lock, LogIn, ArrowLeft } from 'lucide-react';
import type { RootState } from '../redux/store';
import { authStart, authSuccess, authFailure, clearError } from '../redux/slices/authSlice';
import { login } from '../services/authService';
import { Button } from '../components/Shared/Button';
import { Input } from '../components/Shared/Input';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { loading, error, isAuthenticated } = useSelector((state: RootState) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    // If already authenticated, go to dashboard
    if (isAuthenticated) {
      navigate('/dashboard');
    }
    // Clean up slice errors when mounting
    dispatch(clearError());
  }, [isAuthenticated, navigate, dispatch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!email || !password) {
      setFormError('Please fill in all fields');
      return;
    }

    dispatch(authStart());
    try {
      const data = await login(email, password);
      if (data.success) {
        dispatch(authSuccess({
          user: {
            _id: data._id,
            name: data.name,
            email: data.email,
            avatar: data.avatar,
          },
          token: data.token,
        }));
        navigate('/dashboard');
      } else {
        dispatch(authFailure(data.message || 'Login failed'));
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Invalid email or password';
      dispatch(authFailure(msg));
    }
  };

  return (
    <div className="relative min-h-screen bg-dark-900 flex flex-col justify-center items-center px-4 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[20%] left-[10%] w-[30%] h-[30%] bg-blue-500/5 rounded-full blur-[100px]" />
      <div className="absolute bottom-[20%] right-[10%] w-[30%] h-[30%] bg-indigo-500/5 rounded-full blur-[100px]" />

      <div className="w-full max-w-md z-10">
        {/* Back Link */}
        <Link to="/" className="inline-flex items-center text-sm text-slate-400 hover:text-white gap-2 mb-6 group transition-colors">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Home
        </Link>

        {/* Card */}
        <div className="glass-panel p-8 rounded-3xl shadow-2xl border border-slate-800/80">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white tracking-tight font-sans">Welcome Back</h2>
            <p className="text-sm text-slate-400 mt-2">Log in to enter collaboration rooms</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              id="email"
              type="email"
              label="Email Address"
              placeholder="you@example.com"
              icon={<Mail className="w-5 h-5 text-slate-500" />}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              id="password"
              type="password"
              label="Password"
              placeholder="••••••••"
              icon={<Lock className="w-5 h-5 text-slate-500" />}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {/* Error notifications */}
            {(formError || error) && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm font-medium">
                {formError || error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full py-3 mt-2"
              loading={loading}
              icon={<LogIn className="w-5 h-5 ml-1" />}
            >
              Sign In
            </Button>
          </form>

          <div className="text-center mt-6 text-sm text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
              Sign Up for free
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Login;
