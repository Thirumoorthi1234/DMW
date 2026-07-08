import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Shield, Users, Briefcase, GraduationCap, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import OJTLogoSVG from '../../components/common/OJTLogoSVG';

const Particle = ({ x, y, size, color, duration, delay }) => (
  <div
    className="absolute rounded-full pointer-events-none"
    style={{
      left: `${x}%`, top: `${y}%`,
      width: size, height: size,
      background: color,
      opacity: 0.15,
      animation: `float-particle ${duration}s ease-in-out ${delay}s infinite alternate`,
    }}
  />
);

const particles = [
  { x: 10, y: 20, size: 80, color: '#f97316', duration: 6, delay: 0 },
  { x: 75, y: 10, size: 50, color: '#f97316', duration: 8, delay: 1 },
  { x: 20, y: 70, size: 120, color: '#ea580c', duration: 7, delay: 2 },
  { x: 60, y: 60, size: 40, color: '#fff', duration: 5, delay: 0.5 },
  { x: 85, y: 80, size: 70, color: '#f97316', duration: 9, delay: 1.5 },
  { x: 40, y: 40, size: 30, color: '#fff', duration: 4, delay: 3 },
];

const roles = [
  { label: 'Admin', Icon: Shield, color: 'text-red-400', bg: 'bg-red-500/10' },
  { label: 'Manager', Icon: Briefcase, color: 'text-purple-400', bg: 'bg-purple-500/10' },
  { label: 'Trainer', Icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  { label: 'Trainee', Icon: GraduationCap, color: 'text-orange-400', bg: 'bg-orange-500/10' },
];

export const LoginPage = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [activeRole, setActiveRole] = useState(0);

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => setActiveRole(r => (r + 1) % roles.length), 2200);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (user) {
      const map = { admin: '/admin/dashboard', manager: '/manager/dashboard', trainer: '/trainer/dashboard' };
      navigate(map[user.role] || '/user/dashboard');
    }
    const saved = localStorage.getItem('ojt_remembered_email');
    if (saved) { setEmail(saved); setRememberMe(true); }
    if (searchParams.get('expired')) toast.error('Session expired. Please sign in again.');
  }, [user, navigate, searchParams]);

  useEffect(() => {
    if (failedAttempts >= 5) {
      setIsLocked(true);
      toast.error('Account temporarily locked. Try again in 1 minute.');
      const t = setTimeout(() => { setFailedAttempts(0); setIsLocked(false); }, 60000);
      return () => clearTimeout(t);
    }
  }, [failedAttempts]);

  const validate = () => {
    const e = {};
    if (!email) e.email = 'Email address is required.';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Please enter a valid email address.';
    if (!password) e.password = 'Password is required.';
    else if (password.length < 6) e.password = 'Password must be at least 6 characters.';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLocked) { toast.error('Login disabled. Please wait.'); return; }
    if (!validate()) return;
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (res.success) {
      if (rememberMe) localStorage.setItem('ojt_remembered_email', email);
      else localStorage.removeItem('ojt_remembered_email');
    } else {
      setFailedAttempts(p => p + 1);
      toast.error(res.message || 'Invalid credentials.');
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col md:flex-row bg-white overflow-hidden">
      <style>{`
        @keyframes float-particle {
          0%   { transform: translateY(0px) scale(1); }
          100% { transform: translateY(-30px) scale(1.1); }
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(32px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-right {
          from { opacity: 0; transform: translateX(-32px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes slide-left {
          from { opacity: 0; transform: translateX(32px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }
        @keyframes badge-pop {
          0%   { transform: scale(0.8); opacity: 0; }
          60%  { transform: scale(1.1); }
          100% { transform: scale(1);   opacity: 1; }
        }
      `}</style>

      {/* ── Left Branding Panel ── */}
      <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-neutral-900 via-neutral-950 to-orange-950 p-6 lg:p-10 xl:p-12 text-white flex-col justify-between relative overflow-hidden h-full">
        {particles.map((p, i) => <Particle key={i} {...p} />)}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff04_1px,transparent_1px),linear-gradient(to_bottom,#ffffff04_1px,transparent_1px)] bg-[size:40px_40px]" />
        <div className="absolute top-1/4 -left-10 w-80 h-80 bg-primary/25 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 -right-10 w-80 h-80 bg-orange-600/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }} />
        <div className="absolute top-3/4 left-1/3 w-40 h-40 bg-orange-400/10 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '3s' }} />

        {/* Logo */}
        <div
          className="relative z-10 flex items-center gap-3"
          style={{ opacity: 0, animation: mounted ? 'slide-right 0.6s 0.1s  forwards' : 'none' }}
        >
          <div>
            <span className="font-extrabold text-lg tracking-tight uppercase block">
              On-the-Job Training <span className="text-primary">Portal</span>
            </span>
          </div>
        </div>

        {/* Main copy */}
        <div className="relative z-10 max-w-lg my-auto space-y-4 lg:space-y-6 xl:space-y-7">
          <div
            className="inline-flex items-center gap-2 bg-primary/20 border border-primary/30 text-primary rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-widest"
            style={{ opacity: 0, animation: mounted ? 'badge-pop 0.5s 0.2s cubic-bezier(0.16,1,0.3,1) forwards' : 'none' }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Unified Training Platform
          </div>

          <h1
            className="text-2xl lg:text-3xl xl:text-4xl font-extrabold leading-tight tracking-tight"
            style={{ opacity: 0, animation: mounted ? 'slide-up 0.7s 0.35s cubic-bezier(0.16,1,0.3,1) forwards' : 'none' }}
          >
            Accelerate your professional growth with structured{' '}
            <span className="text-gradient-orange">OJT track logs</span>.
          </h1>

          <p
            className="text-neutral-400 text-xs lg:text-sm leading-relaxed"
            style={{ opacity: 0, animation: mounted ? 'slide-up 0.7s 0.5s cubic-bezier(0.16,1,0.3,1) forwards' : 'none' }}
          >
            A secure unified environment enabling admins, managers, supervisors, and trainees to
            collaborate, build modules, verify hours rendered, grade assessments, and issue digital
            completion certificates seamlessly.
          </p>

          {/* Role cards */}
          <div
            className="grid grid-cols-4 gap-2 lg:gap-3"
            style={{ opacity: 0, animation: mounted ? 'slide-up 0.7s 0.65s cubic-bezier(0.16,1,0.3,1) forwards' : 'none' }}
          >
            {roles.map(({ label, Icon, color, bg }, i) => (
              <div
                key={label}
                className={`border rounded-2xl p-2 lg:p-3 xl:p-4 text-center transition-all duration-500 cursor-default ${activeRole === i
                  ? `${bg} border-orange-500/40 scale-105 shadow-lg shadow-orange-500/10`
                  : 'bg-white/5 border-white/10 hover:bg-white/10'
                  }`}
              >
                <Icon className={`w-5 h-5 lg:w-6 h-6 mx-auto mb-1.5 lg:mb-2 transition-colors duration-500 ${activeRole === i ? color : 'text-neutral-500'}`} />
                <span className={`text-[9px] lg:text-[10px] font-bold uppercase tracking-wider block transition-colors duration-500 ${activeRole === i ? 'text-white' : 'text-neutral-500'}`}>
                  {label}
                </span>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div
            className="flex gap-4 lg:gap-6"
            style={{ opacity: 0, animation: mounted ? 'slide-up 0.7s 0.8s cubic-bezier(0.16,1,0.3,1) forwards' : 'none' }}
          >
            {[['Roles', '4'], ['Modules', '∞'], ['Secure', '100%']].map(([k, v]) => (
              <div key={k} className="text-center">
                <div className="text-primary font-extrabold text-base lg:text-lg leading-none">{v}</div>
                <div className="text-neutral-500 text-[9px] lg:text-[10px] uppercase tracking-widest mt-0.5">{k}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-neutral-600 text-xs flex justify-between">
          <span>© {new Date().getFullYear()} OJT Web Application</span>
          <span>Version 2.0.0</span>
        </div>
      </div>

      {/* ── Right Login Panel ── */}
      <div
        className="flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-20 py-8 bg-neutral-50 h-full overflow-hidden"
        style={{ opacity: 0, animation: mounted ? 'slide-left 0.7s 0.2s cubic-bezier(0.16,1,0.3,1) forwards' : 'none' }}
      >
        <div className="w-full max-w-md mx-auto">
          {/* Centered Logo */}
          <div className="flex flex-col items-center justify-center mb-8 pb-6 border-b border-neutral-100 text-center">
            <OJTLogoSVG size={72} className="flex-shrink-0 animate-pulse-glow rounded-xl" />
            <h2 className="text-2xl font-black text-neutral-900 tracking-[0.2em] mt-3 uppercase">
              INDIA
            </h2>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Sign In</h2>
            <p className="text-neutral-500 text-sm mt-1.5">Enter your credentials to access your OJT dashboard.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="email" type="email" value={email}
                  onChange={e => setEmail(e.target.value)}
                  disabled={loading || isLocked}
                  className={`w-full pl-10 pr-4 py-3 bg-white border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all ${errors.email ? 'border-red-400 bg-red-50/20' : 'border-neutral-200'}`}
                  placeholder="name@company.com"
                />
              </div>
              {errors.email && <span className="text-xs text-red-500 font-semibold mt-1 block">{errors.email}</span>}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="password" className="block text-xs font-bold text-neutral-700 uppercase tracking-wider">Password</label>
                <button type="button" onClick={() => navigate('/forgot-password')} tabIndex="-1" className="text-xs font-bold text-primary hover:text-primary-600 transition-colors">
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="password" type={showPassword ? 'text' : 'password'} value={password}
                  onChange={e => setPassword(e.target.value)}
                  disabled={loading || isLocked}
                  className={`w-full pl-10 pr-10 py-3 bg-white border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all ${errors.password ? 'border-red-400 bg-red-50/20' : 'border-neutral-200'}`}
                  placeholder="••••••••"
                />
                <button type="button" onClick={() => setShowPassword(s => !s)} className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-neutral-400 hover:text-neutral-600">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <span className="text-xs text-red-500 font-semibold mt-1 block">{errors.password}</span>}
            </div>

            {/* Remember me */}
            <div className="flex items-center py-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)} disabled={loading || isLocked} className="w-4 h-4 rounded text-primary focus:ring-primary border-neutral-300" />
                <span className="text-xs text-neutral-600 font-medium select-none">Remember email</span>
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit" disabled={loading || isLocked}
              className={`w-full btn-primary py-3.5 text-sm uppercase tracking-wider font-bold transition-all duration-300 ${isLocked ? 'bg-neutral-400 cursor-not-allowed shadow-none hover:bg-neutral-400' : 'hover:scale-[1.01] active:scale-[0.99]'}`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Verifying account...
                </span>
              ) : isLocked ? 'Account locked' : 'Access Portal'}
            </button>
          </form>

          {isLocked && (
            <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-xl text-center">
              <p className="text-xs font-semibold text-red-600">Security block active. System has restricted sign-ins.</p>
            </div>
          )}
          <div className="pt-6 border-t border-neutral-50 flex justify-center mt-6">
            <div className="backdrop-blur-md bg-white/40 border border-white/60 rounded-2xl px-3 py-1 flex flex-col items-center gap-2 shadow-sm hover:shadow-md hover:bg-white/60 transition-all duration-300">
              <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest block">
                Powered By
              </span>
              <img
                src={process.env.PUBLIC_URL + '/logo-big.svg'}
                alt="LearnLink Logo"
                className="h-12 w-auto opacity-80 hover:opacity-100 transition-opacity duration-300"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
