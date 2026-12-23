import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User, ArrowRight, Check, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getPasswordStrength(password) {
  const checks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  const score = Object.values(checks).filter(Boolean).length;

  if (!password) {
    return { score: 0, label: '', barColor: 'bg-[#E2E8F0]', textColor: 'text-[#64748B]', checks };
  }
  if (score <= 2) {
    return { score: 1, label: 'Weak', barColor: 'bg-[#EF4444]', textColor: 'text-[#EF4444]', checks };
  }
  if (score === 3) {
    return { score: 2, label: 'Fair', barColor: 'bg-[#F59E0B]', textColor: 'text-[#F59E0B]', checks };
  }
  if (score === 4) {
    return { score: 3, label: 'Good', barColor: 'bg-[#14B8A6]', textColor: 'text-[#14B8A6]', checks };
  }
  return { score: 4, label: 'Strong', barColor: 'bg-[#16A34A]', textColor: 'text-[#16A34A]', checks };
}

export default function SignupPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  const validate = () => {
    const nextErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      nextErrors.name = 'Full name is required.';
    } else if (trimmedName.length < 2) {
      nextErrors.name = 'Full name must be at least 2 characters.';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters long.';
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (!acceptedTerms) {
      nextErrors.acceptedTerms = 'You must accept the Terms and Conditions to continue.';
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
      await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      toast.success('Account created! Welcome to CreditLift.');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      const message = error.message || 'Unable to create account. Please try again.';
      setFormError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] relative flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div
        className="pointer-events-none absolute -top-28 -right-28 h-96 w-96 rounded-full bg-blue-100/70 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-28 -left-28 h-96 w-96 rounded-full bg-teal-100/60 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md mx-auto">
        <div className="flex justify-center mb-7">
          <Logo showTagline size="md" />
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/60 p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Create your account</h1>
            <p className="mt-1.5 text-sm text-[#64748B]">
              Start your journey to understanding and improving your credit.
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

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  placeholder="Alex Morgan"
                  className={`w-full rounded-xl border bg-white pl-10 pr-4 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 ${
                    errors.name
                      ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-red-500/15'
                      : 'border-[#E2E8F0] focus:border-[#2563EB] focus:ring-blue-500/15'
                  }`}
                />
              </div>
              {errors.name && <p className="mt-1.5 text-xs text-[#EF4444]">{errors.name}</p>}
            </div>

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
              <label htmlFor="password" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  placeholder="Minimum 8 characters"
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

              {password && (
                <div className="mt-2.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#64748B]">Password strength</span>
                    <span className={`font-semibold ${strength.textColor}`}>{strength.label}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={`h-1.5 rounded-full transition-colors ${
                          strength.score >= level ? strength.barColor : 'bg-[#E2E8F0]'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] text-[#64748B] pt-0.5">
                    <span className={`inline-flex items-center gap-1 ${strength.checks.length ? 'text-[#16A34A]' : ''}`}>
                      <Check className="w-3 h-3" /> 8+ characters
                    </span>
                    <span className={`inline-flex items-center gap-1 ${strength.checks.uppercase ? 'text-[#16A34A]' : ''}`}>
                      <Check className="w-3 h-3" /> Uppercase letter
                    </span>
                    <span className={`inline-flex items-center gap-1 ${strength.checks.number ? 'text-[#16A34A]' : ''}`}>
                      <Check className="w-3 h-3" /> Number
                    </span>
                    <span className={`inline-flex items-center gap-1 ${strength.checks.special ? 'text-[#16A34A]' : ''}`}>
                      <Check className="w-3 h-3" /> Special character
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errors.confirmPassword) {
                      setErrors((prev) => ({ ...prev, confirmPassword: '' }));
                    }
                  }}
                  placeholder="Re-enter your password"
                  className={`w-full rounded-xl border bg-white pl-10 pr-11 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 ${
                    errors.confirmPassword
                      ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-red-500/15'
                      : 'border-[#E2E8F0] focus:border-[#2563EB] focus:ring-blue-500/15'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] transition-colors p-1 cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1.5 text-xs text-[#EF4444]">{errors.confirmPassword}</p>
              )}
            </div>

            <div>
              <label className="flex items-start gap-2.5 text-xs text-[#64748B] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => {
                    setAcceptedTerms(e.target.checked);
                    if (errors.acceptedTerms) {
                      setErrors((prev) => ({ ...prev, acceptedTerms: '' }));
                    }
                  }}
                  className="mt-0.5 h-4 w-4 rounded border-[#E2E8F0] text-[#2563EB] focus:ring-[#2563EB]"
                />
                <span>
                  I agree to the{' '}
                  <span className="font-medium text-[#0F172A]">Terms and Conditions</span> and{' '}
                  <span className="font-medium text-[#0F172A]">Privacy Policy</span>.
                </span>
              </label>
              {errors.acceptedTerms && (
                <p className="mt-1.5 text-xs text-[#EF4444]">{errors.acceptedTerms}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm py-2.5 px-4 shadow-sm shadow-blue-600/20 transition-all cursor-pointer mt-2"
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#E2E8F0] text-center">
            <p className="text-sm text-[#64748B]">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-[#2563EB] hover:text-blue-700 transition-colors"
              >
                Log in
              </Link>
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-center gap-1.5 text-xs text-[#64748B]">
          <ShieldCheck className="w-4 h-4 text-[#14B8A6]" />
          <span>Bank-grade password hashing &amp; secure session cookies</span>
        </div>
      </div>
    </div>
  );
}

