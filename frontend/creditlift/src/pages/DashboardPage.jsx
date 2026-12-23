import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Mail, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      toast.success('You have been logged out.');
      navigate('/login', { replace: true });
    } catch {
      toast.error('Logout failed. Please try again.');
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Light Top Navigation */}
      <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Logo size="sm" />

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-sm text-[#64748B]">
              <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
              <span className="font-medium text-[#0F172A]">{user?.name}</span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-medium px-3.5 py-2 transition-colors disabled:opacity-60 cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-[#64748B]" />
              <span>{isLoggingOut ? 'Logging out...' : 'Logout'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Welcome Banner */}
        <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-medium text-[#0F766E] mb-3">
                <ShieldCheck className="w-3.5 h-3.5 text-[#14B8A6]" />
                Authenticated Session
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
                Welcome, {user?.name}
              </h1>
              <p className="mt-1 text-sm text-[#64748B]">
                Understand your score. Build better credit.
              </p>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 flex items-center gap-3.5">
              <div className="h-10 w-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5 text-[#2563EB]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#64748B]">Email Address</p>
                <p className="text-sm font-semibold text-[#0F172A] truncate">{user?.email}</p>
              </div>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 flex items-center gap-3.5">
              <div className="h-10 w-10 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center shrink-0">
                <UserCheck className="w-5 h-5 text-[#16A34A]" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#64748B]">Account Status</p>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#16A34A]">
                  <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
                  Active
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Journey Placeholder */}
        <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-6 sm:p-10 text-center">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-4">
            <Sparkles className="w-6 h-6 text-[#2563EB]" />
          </div>
          <h2 className="text-xl font-bold text-[#0F172A]">
            Your credit improvement journey starts here.
          </h2>
          <p className="mt-2 max-w-lg mx-auto text-sm text-[#64748B] leading-relaxed">
            Your CreditLift account is set up and secured. Personalized credit health insights,
            improvement recommendations, and progress tracking tools will be available here soon.
          </p>
        </section>
      </main>
    </div>
  );
}

