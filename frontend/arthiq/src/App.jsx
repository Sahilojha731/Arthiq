import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { GuestRoute, ProtectedRoute } from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import CreditAssessment from './pages/CreditAssessment';
import Roadmap from './pages/Roadmap';
import CreditUtilizationSimulator from './pages/CreditUtilizationSimulator';
import PaymentReminders from './pages/PaymentReminders';
import AIAssistant from './pages/AIAssistant';
import CreditReportAnalyzer from './pages/CreditReportAnalyzer';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#FFFFFF',
              color: '#0F172A',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              fontSize: '14px',
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
            },
            success: {
              iconTheme: {
                primary: '#16A34A',
                secondary: '#FFFFFF',
              },
            },
            error: {
              iconTheme: {
                primary: '#EF4444',
                secondary: '#FFFFFF',
              },
            },
          }}
        />

        <Routes>
          <Route path="/" element={<LandingPage />} />

          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/assessment" element={<CreditAssessment />} />
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/simulator" element={<CreditUtilizationSimulator />} />
            <Route path="/reminders" element={<PaymentReminders />} />
            <Route path="/ai-assistant" element={<AIAssistant />} />
            <Route path="/report-analyzer" element={<CreditReportAnalyzer />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
