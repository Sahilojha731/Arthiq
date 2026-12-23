import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';

function AuthLoadingScreen() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-4">
      <Logo size="md" />
      <div className="mt-6 flex items-center gap-2.5 text-sm text-[#64748B]">
        <span className="h-4 w-4 rounded-full border-2 border-[#E2E8F0] border-t-[#2563EB] animate-spin" />
        <span>Verifying your session...</span>
      </div>
    </div>
  );
}

/**
 * Protects private routes such as /dashboard.
 * Redirects unauthenticated visitors to /login.
 */
export function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <AuthLoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

/**
 * Guards guest-only routes (/login, /signup).
 * Redirects authenticated users to /dashboard.
 */
export function GuestRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <AuthLoadingScreen />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

