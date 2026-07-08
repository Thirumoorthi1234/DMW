import React, { useState } from 'react';
import { useNavigate, useParams, useSearchParams, Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, ArrowLeft, ShieldCheck } from 'lucide-react';
import { authAPI } from '../../api/auth';
import toast from 'react-hot-toast';

export const ResetPasswordPage = () => {
  const { token } = useParams();
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email') || '';
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const tempErrors = {};
    const hasUppercase = /[A-Z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecial = /[@$!%*?&]/.test(password);

    if (!password) {
      tempErrors.password = 'Password is required.';
    } else if (password.length < 8) {
      tempErrors.password = 'Password must be at least 8 characters long.';
    } else if (!hasUppercase || !hasNumber || !hasSpecial) {
      tempErrors.password = 'Must contain at least 1 uppercase letter, 1 number, and 1 special character.';
    }

    if (!confirmPassword) {
      tempErrors.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      tempErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await authAPI.resetPassword(token, email, password, confirmPassword);
      if (res.success) {
        setSuccess(true);
        toast.success(res.message || 'Password reset successfully!');
      } else {
        toast.error(res.message || 'Failed to reset password.');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid or expired token.';
      toast.error(msg);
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
          <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">Reset Password</h2>
          <p className="text-neutral-500 text-xs mt-1 leading-relaxed">
            Please enter your new password below. Make sure it meets all security guidelines.
          </p>
        </div>

        {success ? (
          <div className="bg-green-50/20 border border-green-200 rounded-2xl p-5 text-center space-y-4">
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-sm text-neutral-800">Password Reset Completed</h3>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Your security password credentials have been successfully updated. You may now proceed to sign in.
            </p>
            <button
              onClick={() => navigate('/login')}
              className="w-full btn-primary py-3"
            >
              Log In Now
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* New Password */}
            <div>
              <label htmlFor="password" className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-2">
                New Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className={`w-full pl-10 pr-10 py-3 bg-white border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all ${
                    errors.password ? 'border-red-400 bg-red-50/20' : 'border-neutral-200'
                  }`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-neutral-400 hover:text-neutral-600 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <span className="text-xs text-red-500 font-semibold mt-1.5 block">{errors.password}</span>}
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  className={`w-full pl-10 pr-10 py-3 bg-white border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all ${
                    errors.confirmPassword ? 'border-red-400 bg-red-50/20' : 'border-neutral-200'
                  }`}
                  placeholder="••••••••"
                />
              </div>
              {errors.confirmPassword && (
                <span className="text-xs text-red-500 font-semibold mt-1.5 block">{errors.confirmPassword}</span>
              )}
            </div>

            {/* Password Hint Block */}
            <div className="bg-neutral-100/80 rounded-xl p-3 border border-neutral-200/50">
              <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider block mb-1">
                Password Criteria
              </span>
              <ul className="text-[10px] text-neutral-500 space-y-1 list-disc list-inside">
                <li>Minimum 8 characters length</li>
                <li>At least 1 uppercase letter</li>
                <li>At least 1 numerical digit</li>
                <li>At least 1 special symbol (@$!%*?&)</li>
              </ul>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3.5 text-xs uppercase tracking-wider font-bold"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Updating Password...
                </>
              ) : (
                'Save Changes & Sign In'
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPasswordPage;
