import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, ArrowLeft } from 'lucide-react';
import { authAPI } from '../../api/auth';
import toast from 'react-hot-toast';

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await authAPI.forgotPassword(email);
      if (res.success) {
        setSent(true);
        toast.success('Reset link sent to your email.');
      } else {
        setError(res.message || 'Failed to send reset link.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md glass-panel rounded-3xl p-8 shadow-xl">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-primary transition-colors mb-6 uppercase tracking-wider"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to login
        </Link>

        <div className="mb-6">
          <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">Forgot Password?</h2>
          <p className="text-neutral-500 text-xs mt-1 leading-relaxed">
            Enter your registered email address below, and we'll forward a password recovery link to your inbox.
          </p>
        </div>

        {sent ? (
          <div className="bg-primary-50/20 border border-primary-200 rounded-2xl p-5 text-center space-y-3">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary">
              <Mail className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-sm text-neutral-800">Check Your Inbox</h3>
            <p className="text-xs text-neutral-500 leading-relaxed">
              We have dispatched a password recovery instruction link to <strong>{email}</strong>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  className={`w-full pl-10 pr-4 py-3 bg-white border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all ${
                    error ? 'border-red-400 bg-red-50/20' : 'border-neutral-200'
                  }`}
                  placeholder="name@company.com"
                />
              </div>
              {error && <span className="text-xs text-red-500 font-semibold mt-1.5 block">{error}</span>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3.5 text-xs uppercase tracking-wider font-bold"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Sending Link...
                </>
              ) : (
                'Request Reset Link'
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
