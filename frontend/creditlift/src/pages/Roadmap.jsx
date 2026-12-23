import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  ClipboardList,
  Info,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Navbar from '../components/Navbar';

const PRIORITY_STYLES = {
  High: 'bg-red-50 text-[#EF4444] border-red-200',
  Medium: 'bg-amber-50 text-[#D97706] border-amber-200',
  Low: 'bg-green-50 text-[#16A34A] border-green-200',
};

export default function Roadmap() {
  const [hasProfile, setHasProfile] = useState(true);
  const [roadmap, setRoadmap] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [isRegenerating, setIsRegenerating] = useState(false);

  const fetchRoadmap = useCallback(async () => {
    const { data } = await api.get('/roadmap');
    return data;
  }, []);

  useEffect(() => {
    let active = true;
    fetchRoadmap()
      .then((data) => {
        if (!active) return;
        setHasProfile(Boolean(data.hasProfile));
        setRoadmap(data.roadmap || null);
        setProgress(data.progress || null);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Unable to load your roadmap.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchRoadmap]);

  const handleRetry = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchRoadmap();
      setHasProfile(Boolean(data.hasProfile));
      setRoadmap(data.roadmap || null);
      setProgress(data.progress || null);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your roadmap.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = async () => {
    setIsRegenerating(true);
    try {
      const { data } = await api.post('/roadmap/generate');
      setRoadmap(data.roadmap);
      setProgress(data.progress);
      toast.success('Roadmap refreshed from your latest credit profile.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to refresh roadmap.');
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleToggleStatus = async (rec) => {
    const isCompleted = rec.status === 'Completed';
    const endpoint = isCompleted
      ? `/roadmap/${rec._id}/pending`
      : `/roadmap/${rec._id}/complete`;

    setUpdatingId(rec._id);
    try {
      const { data } = await api.patch(endpoint);
      setRoadmap(data.roadmap);
      setProgress(data.progress);
      toast.success(
        isCompleted ? 'Task moved back to pending.' : 'Great job! Task marked as completed.'
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update task status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const totalTasks = progress?.totalRecommendations ?? 0;
  const completedTasks = progress?.completedRecommendations ?? 0;
  const pendingTasks = progress?.pendingRecommendations ?? 0;
  const completionPct = progress?.completionPercentage ?? 0;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
              My Credit Improvement Roadmap
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              Your personalized action plan to build healthier credit habits.
            </p>
          </div>

          {hasProfile && roadmap && (
            <button
              type="button"
              onClick={handleRegenerate}
              disabled={isRegenerating}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold px-4 py-2.5 shadow-xs transition-colors disabled:opacity-60 cursor-pointer shrink-0"
            >
              <RefreshCw
                className={`w-4 h-4 text-[#2563EB] ${isRegenerating ? 'animate-spin' : ''}`}
              />
              <span>{isRegenerating ? 'Refreshing...' : 'Refresh Roadmap'}</span>
            </button>
          )}
        </div>

        {loading ? (
          <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-12 flex flex-col items-center justify-center">
            <span className="h-6 w-6 rounded-full border-2 border-[#E2E8F0] border-t-[#2563EB] animate-spin" />
            <p className="mt-3 text-sm text-[#64748B]">Building your personalized roadmap...</p>
          </section>
        ) : error ? (
          <section className="bg-white rounded-2xl border border-red-200 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">Could not load roadmap</h2>
              <p className="text-sm text-[#EF4444] mt-0.5">{error}</p>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold px-4 py-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 text-[#2563EB]" />
              <span>Retry</span>
            </button>
          </section>
        ) : !hasProfile ? (
          <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-8 sm:p-10 text-center">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-4">
              <ClipboardList className="w-6 h-6 text-[#2563EB]" />
            </div>
            <h2 className="text-xl font-bold text-[#0F172A]">
              Complete Your Credit Profile First
            </h2>
            <p className="mt-2 max-w-md mx-auto text-sm text-[#64748B]">
              Complete your credit health assessment to receive personalized, rule-based
              recommendations tailored to your financial profile.
            </p>
            <Link
              to="/assessment"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 shadow-sm shadow-blue-600/20 transition-all"
            >
              <span>Complete Your Credit Profile</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </section>
        ) : (
          <>
            {/* Summary & Progress Section */}
            <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-6 sm:p-8 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4">
                  <p className="text-xs font-medium text-[#64748B]">Total Recommendations</p>
                  <p className="mt-1 text-2xl font-bold text-[#0F172A]">{totalTasks}</p>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4">
                  <p className="text-xs font-medium text-[#64748B]">Completed Tasks</p>
                  <p className="mt-1 text-2xl font-bold text-[#16A34A]">{completedTasks}</p>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4">
                  <p className="text-xs font-medium text-[#64748B]">Pending Tasks</p>
                  <p className="mt-1 text-2xl font-bold text-[#2563EB]">{pendingTasks}</p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="font-semibold text-[#0F172A]">Overall Completion</span>
                  <span className="font-semibold text-[#2563EB]">
                    {completionPct}% ({completedTasks} / {totalTasks} tasks)
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-slate-100 border border-[#E2E8F0] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6] transition-all duration-500 ease-out"
                    style={{ width: `${completionPct}%` }}
                  />
                </div>
              </div>
            </section>

            {/* Educational Notice */}
            <div className="rounded-xl bg-blue-50/70 border border-blue-100 px-4 py-3 flex items-start gap-2.5 text-xs text-[#475569]">
              <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                These recommendations are educational, rule-based steps generated from the financial
                information you provided. They do not calculate an official bureau score or
                guarantee a specific score increase.
              </p>
            </div>

            {/* Recommendation Cards */}
            <section className="space-y-4">
              {roadmap?.recommendations?.map((rec) => {
                const isCompleted = rec.status === 'Completed';
                const priorityClass = PRIORITY_STYLES[rec.priority] || PRIORITY_STYLES.Low;
                const isUpdating = updatingId === rec._id;

                return (
                  <article
                    key={rec._id}
                    className={`bg-white rounded-2xl border shadow-sm shadow-slate-200/50 p-6 transition-all ${
                      isCompleted ? 'border-green-200 bg-green-50/15' : 'border-[#E2E8F0]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center rounded-full bg-slate-100 border border-[#E2E8F0] px-2.5 py-0.5 text-xs font-medium text-[#475569]">
                            {rec.category}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${priorityClass}`}
                          >
                            {rec.priority} Priority
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                              isCompleted
                                ? 'bg-green-50 text-[#16A34A] border-green-200'
                                : 'bg-blue-50 text-[#2563EB] border-blue-200'
                            }`}
                          >
                            {isCompleted ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <Circle className="w-3 h-3" />
                            )}
                            {rec.status}
                          </span>
                        </div>

                        <h2
                          className={`text-lg font-bold ${
                            isCompleted ? 'text-[#64748B] line-through' : 'text-[#0F172A]'
                          }`}
                        >
                          {rec.title}
                        </h2>

                        <p className="text-sm text-[#475569] leading-relaxed">{rec.description}</p>

                        {rec.actionSteps?.length > 0 && (
                          <div className="pt-2">
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">
                              Action Steps
                            </p>
                            <ul className="space-y-1.5">
                              {rec.actionSteps.map((step, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-2 text-sm text-[#0F172A]"
                                >
                                  <span className="h-1.5 w-1.5 rounded-full bg-[#14B8A6] mt-2 shrink-0" />
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      <div className="shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(rec)}
                          disabled={isUpdating}
                          className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold px-4 py-2.5 transition-all disabled:opacity-60 cursor-pointer ${
                            isCompleted
                              ? 'border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#64748B]'
                              : 'bg-[#2563EB] hover:bg-blue-700 text-white shadow-sm shadow-blue-600/20'
                          }`}
                        >
                          {isUpdating ? (
                            <>
                              <span className="h-4 w-4 rounded-full border-2 border-current/30 border-t-current animate-spin" />
                              <span>Updating...</span>
                            </>
                          ) : isCompleted ? (
                            <>
                              <RotateCcw className="w-4 h-4" />
                              <span>Move to Pending</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Mark as Completed</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

