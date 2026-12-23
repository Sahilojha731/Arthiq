import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REMEMBERED_EMAIL_KEY = 'creditlift_remembered_email';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const savedEmail = localStorage.getItem(REMEMBERED_EMAIL_KEY) || '';
  const [email, setEmail] = useState(savedEmail);
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(Boolean(savedEmail));
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();

      // Remember email preference only (never store credentials or tokens)
      if (rememberMe) {
        localStorage.setItem(REMEMBERED_EMAIL_KEY, normalizedEmail);
      } else {
        localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      }

      await login({ email: normalizedEmail, password });
      toast.success('Welcome back to CreditLift!');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      const message = error.message || 'Invalid email or password.';
      setFormError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = () => {
    toast('Password reset is coming soon. Please contact support if you need help.', {
      icon: '🔒',
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] relative flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Subtle light-blue and teal decorative accents */}
      <div
        className="pointer-events-none absolute -top-28 -left-28 h-96 w-96 rounded-full bg-blue-100/70 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-28 -right-28 h-96 w-96 rounded-full bg-teal-100/60 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md mx-auto">
        <div className="flex justify-center mb-8">
          <Logo showTagline size="md" />
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/60 p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Welcome back</h1>
            <p className="mt-1.5 text-sm text-[#64748B]">
              Sign in to continue tracking and building your credit health.
            </p>
          </div>

          {formError && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#EF4444]"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  placeholder="you@example.com"
                  className={`w-full rounded-xl border bg-white pl-10 pr-4 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 ${
                    errors.email
                      ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-red-500/15'
                      : 'border-[#E2E8F0] focus:border-[#2563EB] focus:ring-blue-500/15'
                  }`}
                />
              </div>
              {errors.email && <p className="mt-1.5 text-xs text-[#EF4444]">{errors.email}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-sm font-medium text-[#0F172A]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs font-medium text-[#2563EB] hover:text-blue-700 transition-colors cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  placeholder="Enter your password"
                  className={`w-full rounded-xl border bg-white pl-10 pr-11 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 ${
                    errors.password
                      ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-red-500/15'
                      : 'border-[#E2E8F0] focus:border-[#2563EB] focus:ring-blue-500/15'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] transition-colors p-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1.5 text-xs text-[#EF4444]">{errors.password}</p>}
            </div>

            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-sm text-[#64748B] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-[#E2E8F0] text-[#2563EB] focus:ring-[#2563EB]"
                />
                <span>Remember my email</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm py-2.5 px-4 shadow-sm shadow-blue-600/20 transition-all cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Log in</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#E2E8F0] text-center">
            <p className="text-sm text-[#64748B]">
              Don&apos;t have an account?{' '}
              <Link
                to="/signup"
                className="font-semibold text-[#2563EB] hover:text-blue-700 transition-colors"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-center gap-1.5 text-xs text-[#64748B]">
          <ShieldCheck className="w-4 h-4 text-[#14B8A6]" />
          <span>Protected with encrypted HttpOnly cookie authentication</span>
        </div>
      </div>
    </div>
  );
}

