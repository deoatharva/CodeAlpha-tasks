import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiUser, FiMail, FiLock, FiPhone, FiAlertCircle } from 'react-icons/fi';
import { authAPI } from '../../src/services/api';
import { authStart, authSuccess, authFailure } from '../../src/redux/slices/authSlice';

const Register = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { loading, error } = useSelector(state => state.auth);
  
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!fullName || !email || !password) {
      setFormError('Please fill out all required fields.');
      return;
    }

    dispatch(authStart());
    try {
      const res = await authAPI.register({ fullName, email, phone, password });
      if (res.data.success) {
        dispatch(authSuccess({
          token: res.data.token,
          user: res.data.user
        }));
        navigate('/');
      }
    } catch (err) {
      dispatch(authFailure(err.response?.data?.message || 'Registration failed. Please try again.'));
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 pt-40 pb-20">
      <div className="glass border border-slate-900 rounded-3xl p-8 shadow-premium">
        
        <div className="text-center mb-8">
          <h2 className="text-2xl font-extrabold text-metallic tracking-tight">Create Account</h2>
          <p className="text-xs text-slate-400 mt-2">Join UmbrellaHub and claim your lifetime warranty benefits.</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {/* Full Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-slate-400 font-semibold uppercase">Full Name *</label>
            <div className="relative">
              <input
                type="text"
                placeholder="John Doe"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-200 focus:outline-none focus:border-accent"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
              <FiUser className="absolute left-3.5 top-3.5 text-slate-500 w-4 h-4" />
            </div>
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-slate-400 font-semibold uppercase">Email Address *</label>
            <div className="relative">
              <input
                type="email"
                placeholder="john@example.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-200 focus:outline-none focus:border-accent"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <FiMail className="absolute left-3.5 top-3.5 text-slate-500 w-4 h-4" />
            </div>
          </div>

          {/* Phone */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-slate-400 font-semibold uppercase">Phone Number</label>
            <div className="relative">
              <input
                type="text"
                placeholder="+1 555-0199"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-200 focus:outline-none focus:border-accent"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <FiPhone className="absolute left-3.5 top-3.5 text-slate-500 w-4 h-4" />
            </div>
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-slate-400 font-semibold uppercase">Password *</label>
            <div className="relative">
              <input
                type="password"
                placeholder="Min 6 characters"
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
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-500 mt-6">
          Already have an account? <Link to="/login" className="text-accent font-bold hover:underline">Sign in here</Link>
        </p>

      </div>
    </div>
  );
};

export default Register;
