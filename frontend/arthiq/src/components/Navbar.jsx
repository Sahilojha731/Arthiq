import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Bot,
  Calculator,
  CalendarClock,
  ClipboardList,
  FileSearch,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';
import NotificationPanel from './NotificationPanel';

export default function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
      isActive
        ? 'bg-blue-50 text-[#2563EB]'
        : 'text-[#64748B] hover:text-[#0F172A] hover:bg-slate-50'
    }`;

  return (
    <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="shrink-0">
          <Logo size="sm" />
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <NotificationPanel />

          <div className="hidden sm:flex items-center gap-2 text-sm text-[#64748B] whitespace-nowrap">
            <span className="h-2 w-2 rounded-full bg-[#16A34A] shrink-0" />
            <span className="font-medium text-[#0F172A]">{user?.name}</span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="hidden md:inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-medium px-3.5 py-2 transition-colors disabled:opacity-60 cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-[#64748B]" />
            <span>{isLoggingOut ? 'Logging out...' : 'Logout'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center rounded-xl border border-[#E2E8F0] bg-white p-2 text-[#0F172A] hover:bg-slate-50 transition-colors cursor-pointer"
            aria-label="Toggle dashboard navigation"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Hamburger Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E2E8F0] bg-white px-4 py-3 space-y-2">
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            <NavLink to="/dashboard" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </NavLink>
            <NavLink to="/roadmap" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
              <Map className="w-4 h-4" />
              <span>Roadmap</span>
            </NavLink>
            <NavLink to="/simulator" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
              <Calculator className="w-4 h-4" />
              <span>Utilization Simulator</span>
            </NavLink>
            <NavLink to="/reminders" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
              <CalendarClock className="w-4 h-4" />
              <span>Payment Reminders</span>
            </NavLink>
            <NavLink to="/ai-assistant" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
              <Bot className="w-4 h-4" />
              <span>AI Assistant</span>
            </NavLink>
            <NavLink to="/report-analyzer" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
              <FileSearch className="w-4 h-4" />
              <span>Report Analyzer</span>
            </NavLink>
            <NavLink to="/assessment" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
              <ClipboardList className="w-4 h-4" />
              <span>Assessment</span>
            </NavLink>
          </nav>

          <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-[#64748B]">
              <span className="h-2 w-2 rounded-full bg-[#16A34A] shrink-0" />
              <span className="font-medium text-[#0F172A]">{user?.name}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
              disabled={isLoggingOut}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-medium px-3.5 py-2 transition-colors disabled:opacity-60 cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-[#64748B]" />
              <span>{isLoggingOut ? 'Logging out...' : 'Logout'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Primary Navigation Bar */}
      <nav
        aria-label="Primary navigation"
        className="hidden md:block border-t border-[#E2E8F0] bg-[#F8FAFC]/60"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center gap-1.5">
        <NavLink to="/dashboard" className={navLinkClass}>
          <LayoutDashboard className="w-4 h-4" />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/roadmap" className={navLinkClass}>
          <Map className="w-4 h-4" />
          <span>Roadmap</span>
        </NavLink>
        <NavLink to="/simulator" className={navLinkClass}>
          <Calculator className="w-4 h-4" />
          <span>Utilization Simulator</span>
        </NavLink>
        <NavLink to="/reminders" className={navLinkClass}>
          <CalendarClock className="w-4 h-4" />
          <span>Payment Reminders</span>
        </NavLink>
        <NavLink to="/ai-assistant" className={navLinkClass}>
          <Bot className="w-4 h-4" />
          <span>AI Assistant</span>
        </NavLink>
        <NavLink to="/report-analyzer" className={navLinkClass}>
          <FileSearch className="w-4 h-4" />
          <span>Report Analyzer</span>
        </NavLink>
        <NavLink to="/assessment" className={navLinkClass}>
          <ClipboardList className="w-4 h-4" />
          <span>Assessment</span>
        </NavLink>
        </div>
      </nav>
    </header>
  );
}

