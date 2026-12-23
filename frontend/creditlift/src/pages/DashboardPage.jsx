import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CalendarClock,
  FileSearch,
  Mail,
  Map,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import CreditProfileCard from '../components/CreditProfileCard';
import CreditHealthCards from '../components/CreditHealthCards';
import { formatINR } from '../utils/utilizationSimulator';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [roadmapProgress, setRoadmapProgress] = useState(null);
  const [roadmapExists, setRoadmapExists] = useState(false);
  const [upcomingReminders, setUpcomingReminders] = useState([]);
  const [overdueCount, setOverdueCount] = useState(0);
  const [totalRemindersCount, setTotalRemindersCount] = useState(0);
  const [loadingCredit, setLoadingCredit] = useState(true);
  const [creditError, setCreditError] = useState('');
  const [isGeneratingRoadmap, setIsGeneratingRoadmap] = useState(false);

  const fetchCreditData = useCallback(async () => {
    const [{ data: profileRes }, { data: remindersRes }, { data: summaryRes }] = await Promise.all([
      api.get('/credit/profile'),
      api.get('/reminders?status=All'),
      api.get('/reminders/summary'),
    ]);

    const allReminders = remindersRes.reminders || [];
    const upcoming = allReminders.filter((r) => r.status === 'Upcoming').slice(0, 3);
    const overdue = summaryRes.summary?.totalOverduePayments || 0;

    if (profileRes.exists && profileRes.profile) {
      const [{ data: analysisRes }, { data: progressRes }] = await Promise.all([
        api.get('/credit/analysis'),
        api.get('/roadmap/progress'),
      ]);
      return {
        profile: profileRes.profile,
        analysis: analysisRes.analysis || null,
        roadmapExists: Boolean(progressRes.exists),
        roadmapProgress: progressRes.progress || null,
        upcomingReminders: upcoming,
        overdueCount: overdue,
        totalRemindersCount: allReminders.length,
      };
    }
    return {
      profile: null,
      analysis: null,
      roadmapExists: false,
      roadmapProgress: null,
      upcomingReminders: upcoming,
      overdueCount: overdue,
      totalRemindersCount: allReminders.length,
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchCreditData()
      .then((result) => {
        if (!active) return;
        setProfile(result.profile);
        setAnalysis(result.analysis);
        setRoadmapExists(result.roadmapExists);
        setRoadmapProgress(result.roadmapProgress);
        setUpcomingReminders(result.upcomingReminders);
        setOverdueCount(result.overdueCount);
        setTotalRemindersCount(result.totalRemindersCount);
        setCreditError('');
      })
      .catch((error) => {
        if (!active) return;
        setCreditError(
          error.response?.data?.message || 'Unable to load your credit health overview right now.'
        );
      })
      .finally(() => {
        if (active) setLoadingCredit(false);
      });

    return () => {
      active = false;
    };
  }, [fetchCreditData]);

  const loadCreditData = async () => {
    setLoadingCredit(true);
    setCreditError('');
    try {
      const result = await fetchCreditData();
      setProfile(result.profile);
      setAnalysis(result.analysis);
      setRoadmapExists(result.roadmapExists);
      setRoadmapProgress(result.roadmapProgress);
      setUpcomingReminders(result.upcomingReminders);
      setOverdueCount(result.overdueCount);
      setTotalRemindersCount(result.totalRemindersCount);
    } catch (error) {
      setCreditError(
        error.response?.data?.message || 'Unable to load your credit health overview right now.'
      );
    } finally {
      setLoadingCredit(false);
    }
  };

  const handleGenerateRoadmap = async () => {
    setIsGeneratingRoadmap(true);
    try {
      const { data } = await api.post('/roadmap/generate');
      setRoadmapExists(true);
      setRoadmapProgress(data.progress);
      toast.success('Your personalized roadmap is ready!');
      navigate('/roadmap');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to generate your roadmap.');
    } finally {
      setIsGeneratingRoadmap(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <Navbar />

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

        {/* Credit Health Section */}
        {loadingCredit ? (
          <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-10 flex flex-col items-center justify-center">
            <span className="h-6 w-6 rounded-full border-2 border-[#E2E8F0] border-t-[#2563EB] animate-spin" />
            <p className="mt-3 text-sm text-[#64748B]">Loading your credit profile...</p>
          </section>
        ) : creditError ? (
          <section className="bg-white rounded-2xl border border-red-200 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                Could not load credit profile
              </h2>
              <p className="text-sm text-[#EF4444] mt-0.5">{creditError}</p>
            </div>
            <button
              type="button"
              onClick={loadCreditData}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold px-4 py-2 transition-colors cursor-pointer shrink-0"
            >
              <RefreshCw className="w-4 h-4 text-[#2563EB]" />
              <span>Retry</span>
            </button>
          </section>
        ) : (
          <>
            {profile?.assessmentCompleted ? (
              <CreditHealthCards profile={profile} analysis={analysis} />
            ) : (
              <CreditProfileCard />
            )}

            {/* Your Credit Improvement Progress */}
            <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center shrink-0">
                    <Map className="w-5 h-5 text-[#14B8A6]" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-[#0F172A]">
                      Your Credit Improvement Progress
                    </h2>
                    {!profile?.assessmentCompleted ? (
                      <p className="mt-1 text-sm text-[#64748B]">
                        Complete your credit profile to receive personalized recommendations.
                      </p>
                    ) : roadmapExists && roadmapProgress ? (
                      <p className="mt-1 text-sm text-[#64748B]">
                        {roadmapProgress.completedRecommendations} completed •{' '}
                        {roadmapProgress.pendingRecommendations} pending (
                        {roadmapProgress.completionPercentage}% complete)
                      </p>
                    ) : (
                      <p className="mt-1 text-sm text-[#64748B]">
                        Your credit assessment is complete. Generate your personalized action plan.
                      </p>
                    )}
                  </div>
                </div>

                {!profile?.assessmentCompleted ? (
                  <Link
                    to="/assessment"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 shadow-sm shadow-blue-600/20 transition-all shrink-0"
                  >
                    <span>Complete Your Credit Profile</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : roadmapExists ? (
                  <Link
                    to="/roadmap"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 shadow-sm shadow-blue-600/20 transition-all shrink-0"
                  >
                    <span>View My Roadmap</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={handleGenerateRoadmap}
                    disabled={isGeneratingRoadmap}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 shadow-sm shadow-blue-600/20 transition-all cursor-pointer shrink-0"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {isGeneratingRoadmap ? 'Generating...' : 'Generate My Roadmap'}
                    </span>
                  </button>
                )}
              </div>

              {profile?.assessmentCompleted && roadmapExists && roadmapProgress && (
                <div className="mt-5">
                  <div className="flex items-center justify-between text-xs font-medium text-[#64748B] mb-1.5">
                    <span>Roadmap Completion</span>
                    <span className="font-semibold text-[#2563EB]">
                      {roadmapProgress.completionPercentage}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 border border-[#E2E8F0] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6] transition-all duration-500"
                      style={{ width: `${roadmapProgress.completionPercentage}%` }}
                    />
                  </div>
                </div>
              )}
            </section>

            {/* AI Credit Assistant Card */}
            <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#14B8A6] text-white flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#0F172A]">
                    Need help improving your credit health?
                  </h2>
                  <p className="mt-1 text-sm text-[#64748B]">
                    Get personalized guidance from your AI credit assistant.
                  </p>
                </div>
              </div>

              <Link
                to="/ai-assistant"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 shadow-sm shadow-blue-600/20 transition-all shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                <span>Ask CreditLift AI</span>
              </Link>
            </section>

            {/* AI Credit Report Analyzer Card */}
            <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="h-10 w-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                  <FileSearch className="w-5 h-5 text-[#2563EB]" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#0F172A]">
                    Is your credit report accurate?
                  </h2>
                  <p className="mt-1 text-sm text-[#64748B]">
                    Analyze your credit report with AI and identify potential inconsistencies.
                  </p>
                </div>
              </div>

              <Link
                to="/report-analyzer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold px-5 py-2.5 transition-colors shrink-0"
              >
                <FileSearch className="w-4 h-4 text-[#2563EB]" />
                <span>Analyze My Report</span>
              </Link>
            </section>

            {/* Upcoming Payments Section */}
            <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-6 sm:p-8 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                    <CalendarClock className="w-5 h-5 text-[#2563EB]" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-[#0F172A]">Upcoming Payments</h2>
                    <p className="text-xs text-[#64748B]">
                      Your next scheduled credit card bills and loan EMIs
                    </p>
                  </div>
                </div>

                {totalRemindersCount > 0 && (
                  <Link
                    to="/reminders"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold px-4 py-2 transition-colors shrink-0"
                  >
                    <span>View All Payments</span>
                    <ArrowRight className="w-4 h-4 text-[#2563EB]" />
                  </Link>
                )}
              </div>

              {overdueCount > 0 && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-sm text-[#EF4444] font-medium">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      You have {overdueCount} overdue payment{overdueCount === 1 ? '' : 's'}.
                    </span>
                  </div>
                  <Link
                    to="/reminders"
                    className="text-xs font-semibold text-[#EF4444] hover:underline shrink-0"
                  >
                    Review now
                  </Link>
                </div>
              )}

              {totalRemindersCount === 0 ? (
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-6 text-center">
                  <p className="text-sm font-medium text-[#64748B]">No payment reminders yet.</p>
                  <Link
                    to="/reminders"
                    className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 shadow-sm shadow-blue-600/20"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Your First Reminder</span>
                  </Link>
                </div>
              ) : upcomingReminders.length === 0 ? (
                <p className="text-sm text-[#64748B]">
                  No upcoming payments scheduled.{' '}
                  <Link to="/reminders" className="text-[#2563EB] font-semibold hover:underline">
                    Manage reminders
                  </Link>
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {upcomingReminders.map((rem) => (
                    <div
                      key={rem._id}
                      className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 flex flex-col justify-between gap-2"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-[#64748B]">
                            {rem.paymentType === 'CreditCard' ? 'Credit Card Bill' : 'Loan EMI'}
                          </span>
                          <span className="inline-flex items-center rounded-full bg-blue-50 border border-blue-200 px-2 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                            {rem.status}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-bold text-[#0F172A] truncate">
                          {rem.title}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] text-xs">
                        <span className="font-bold text-[#0F172A]">{formatINR(rem.amount)}</span>
                        <span className="text-[#64748B]">
                          {new Date(rem.dueDate).toLocaleDateString('en-IN', {
                            timeZone: 'UTC',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* AI Credit Assistant Card */}
            <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#14B8A6] text-white flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#0F172A]">
                    Need help improving your credit health?
                  </h2>
                  <p className="mt-1 text-sm text-[#64748B]">
                    Get personalized guidance from your AI credit assistant.
                  </p>
                </div>
              </div>

              <Link
                to="/ai-assistant"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 shadow-sm shadow-blue-600/20 transition-all shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                <span>Ask CreditLift AI</span>
              </Link>
            </section>

            {/* AI Credit Report Analyzer Card */}
            <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="h-10 w-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                  <FileSearch className="w-5 h-5 text-[#2563EB]" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#0F172A]">
                    Is your credit report accurate?
                  </h2>
                  <p className="mt-1 text-sm text-[#64748B]">
                    Analyze your credit report with AI and identify potential inconsistencies.
                  </p>
                </div>
              </div>

              <Link
                to="/report-analyzer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold px-5 py-2.5 transition-colors shrink-0"
              >
                <FileSearch className="w-4 h-4 text-[#2563EB]" />
                <span>Analyze My Report</span>
              </Link>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
