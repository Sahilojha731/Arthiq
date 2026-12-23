import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  FileSearch,
  Gauge,
  Map,
  Menu,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: Gauge,
    title: 'Credit Health Assessment',
    description:
      'Get a clear breakdown of your credit profile, payment history, and key score drivers in minutes.',
    color: 'text-[#2563EB] bg-blue-50 border-blue-100',
  },
  {
    icon: Map,
    title: 'Personalized Roadmap',
    description:
      'Follow a prioritized, step-by-step action plan tailored to your current credit habits and goals.',
    color: 'text-[#14B8A6] bg-teal-50 border-teal-100',
  },
  {
    icon: SlidersHorizontal,
    title: 'Utilization Simulator',
    description:
      'Test how paying down balances or adjusting credit limits impacts your utilization ratio before you act.',
    color: 'text-[#2563EB] bg-blue-50 border-blue-100',
  },
  {
    icon: Bell,
    title: 'Smart Payment Reminders',
    description:
      'Stay ahead of EMI and credit card due dates with timely in-app notifications and schedules.',
    color: 'text-[#14B8A6] bg-teal-50 border-teal-100',
  },
  {
    icon: Sparkles,
    title: 'Arthiq AI Assistant',
    description:
      'Ask questions in plain language and get personalized credit education powered by Google Gemini.',
    color: 'text-[#2563EB] bg-blue-50 border-blue-100',
  },
  {
    icon: FileSearch,
    title: 'AI Report Analyzer',
    description:
      'Scan credit reports for potential discrepancies, duplicate accounts, and generate dispute letter drafts.',
    color: 'text-[#14B8A6] bg-teal-50 border-teal-100',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Assess your credit profile',
    description:
      'Complete a quick credit assessment to benchmark your utilization, repayment consistency, and account mix.',
  },
  {
    step: '02',
    title: 'Simulate & get your roadmap',
    description:
      'Use the utilization simulator and AI report analyzer to uncover quick wins and build a clear action plan.',
  },
  {
    step: '03',
    title: 'Stay consistent with reminders',
    description:
      'Track milestones, set payment reminders, and ask Arthiq AI whenever you need guidance.',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <Logo size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569]">
            <a href="#features" className="hover:text-[#0F172A] transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[#0F172A] transition-colors">
              How It Works
            </a>
            <a href="#security" className="hover:text-[#0F172A] transition-colors">
              Privacy
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            {isAuthenticated && (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold px-3.5 py-2 transition-colors"
              >
                <span>Dashboard</span>
              </Link>
            )}
            <Link
              to="/login"
              className="text-sm font-semibold text-[#475569] hover:text-[#0F172A] px-3 py-2 transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 shadow-sm shadow-blue-600/20 transition-all"
            >
              <span>Sign Up</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center rounded-xl border border-[#E2E8F0] bg-white p-2 text-[#0F172A] hover:bg-slate-50 transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Hamburger Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 space-y-3">
            <nav className="flex flex-col space-y-1 text-sm font-medium text-[#475569]">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-slate-50 hover:text-[#0F172A] transition-colors"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-slate-50 hover:text-[#0F172A] transition-colors"
              >
                How It Works
              </a>
              <a
                href="#security"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-slate-50 hover:text-[#0F172A] transition-colors"
              >
                Privacy
              </a>
            </nav>

            <div className="pt-2 border-t border-[#E2E8F0] flex flex-col gap-2">
              {isAuthenticated && (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center justify-center rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold px-4 py-2.5 transition-colors"
                >
                  Dashboard
                </Link>
              )}
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center justify-center rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold px-4 py-2.5 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 shadow-sm shadow-blue-600/20 transition-all"
              >
                <span>Sign Up</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-100 px-3.5 py-1.5 text-xs font-semibold text-[#2563EB]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI-Powered Credit Education &amp; Planning</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#0F172A] leading-[1.12]">
              Understand your score.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2563EB] to-[#14B8A6]">
                Build better credit.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#475569] max-w-2xl leading-relaxed">
              Arthiq brings together credit health assessments, utilization simulations, payment
              reminders, and Gemini-powered AI guidance so you can make confident financial
              decisions.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/signup"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold px-6 py-3 shadow-sm shadow-blue-600/20 transition-all"
              >
                <span>Sign Up</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold px-6 py-3 transition-colors"
              >
                Sign In
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-[#64748B]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#14B8A6]" />
                No hard credit pull
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#14B8A6]" />
                Masked report analysis
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#14B8A6]" />
                Actionable AI insights
              </span>
            </div>
          </div>

          {/* Hero Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 shadow-lg shadow-slate-200/60 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Credit Health Snapshot
                  </p>
                  <p className="text-2xl font-bold text-[#0F172A] mt-1">762 / 900</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-100 px-3 py-1 text-xs font-semibold text-[#0F766E]">
                  <TrendingUp className="w-3.5 h-3.5" />
                  +24 pts
                </span>
              </div>

              <div className="space-y-3">
                <div className="rounded-xl bg-white border border-[#E2E8F0] p-3.5">
                  <div className="flex items-center justify-between text-xs font-medium mb-1.5">
                    <span className="text-[#475569]">Credit Utilization</span>
                    <span className="text-[#0F172A] font-semibold">18% (Optimal)</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full w-[18%] rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]" />
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-[#E2E8F0] p-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-[#64748B]">Next Payment Reminder</p>
                    <p className="text-sm font-semibold text-[#0F172A] mt-0.5">
                      HDFC Millennia Card
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#2563EB] bg-blue-50 px-2.5 py-1 rounded-lg">
                    Due in 3 days
                  </span>
                </div>

                <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-3.5 flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                  <p className="text-xs text-[#334155] leading-relaxed">
                    <span className="font-semibold text-[#0F172A]">Arthiq AI Tip:</span> Keeping
                    your card utilization under 30% before statement generation helps maintain
                    steady score momentum.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            Everything You Need
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-[#0F172A] mt-2">
            Built to simplify credit management
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#475569]">
            From tracking due dates to analyzing complex credit reports, Arthiq gives you clear
            tools without the jargon.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-xs hover:shadow-md hover:border-slate-300 transition-all"
              >
                <div
                  className={`h-11 w-11 rounded-xl border flex items-center justify-center mb-4 ${feature.color}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-[#0F172A]">{feature.title}</h3>
                <p className="mt-2 text-sm text-[#475569] leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-white border-y border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#14B8A6]">
              How It Works
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-[#0F172A] mt-2">
              Three steps to better credit habits
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-6 space-y-3"
              >
                <span className="inline-block text-xs font-bold tracking-wider text-[#2563EB] bg-blue-50 border border-blue-100 rounded-lg px-2.5 py-1">
                  STEP {item.step}
                </span>
                <h3 className="text-lg font-semibold text-[#0F172A]">{item.title}</h3>
                <p className="text-sm text-[#475569] leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Privacy & Security */}
      <section id="security" className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="rounded-2xl bg-gradient-to-br from-[#0F172A] to-[#1E293B] text-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <div className="h-11 w-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-[#14B8A6]" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Privacy-first credit education</h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Arthiq is designed for educational guidance. Credit report analysis uses masked
                identifiers, and your account is protected with secure authentication.
              </p>
            </div>
          </div>

          <Link
            to={isAuthenticated ? '/dashboard' : '/signup'}
            className="inline-flex items-center gap-2 rounded-xl bg-white text-[#0F172A] hover:bg-slate-100 text-sm font-semibold px-5 py-3 shrink-0 transition-colors"
          >
            <span>{isAuthenticated ? 'Go to Dashboard' : 'Create Free Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-[#E2E8F0] bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo size="sm" />
          <p className="text-xs text-[#64748B] text-center sm:text-right">
            &copy; {new Date().getFullYear()} Arthiq. Educational credit health &amp; planning
            platform.
          </p>
        </div>
      </footer>
    </div>
  );
}
