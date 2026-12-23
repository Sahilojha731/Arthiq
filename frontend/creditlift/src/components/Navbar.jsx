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
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';
import NotificationPanel from './NotificationPanel';

export default function Navbar() {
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

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-50 text-[#2563EB]'
        : 'text-[#64748B] hover:text-[#0F172A] hover:bg-slate-50'
    }`;

  return (
    <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Logo size="sm" />

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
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
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <NotificationPanel />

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

      {/* Mobile Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-[#E2E8F0] px-4 py-2 flex items-center gap-2 overflow-x-auto"
      >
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
      </nav>
    </header>
  );
}

