import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Info,
  Percent,
  RefreshCw,
  RotateCcw,
  Target,
  Wallet,
} from 'lucide-react';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import {
  calculateUtilizationSimulation,
  formatINR,
} from '../utils/utilizationSimulator';

const BADGE_STYLES = {
  low: 'bg-green-50 text-[#16A34A] border-green-200',
  moderate: 'bg-amber-50 text-[#D97706] border-amber-200',
  high: 'bg-red-50 text-[#EF4444] border-red-200',
};

const BAR_STYLES = {
  low: 'bg-[#16A34A]',
  moderate: 'bg-[#F59E0B]',
  high: 'bg-[#EF4444]',
};

export default function CreditUtilizationSimulator() {
  const [profile, setProfile] = useState(null);
  const [profileExists, setProfileExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [repaymentInput, setRepaymentInput] = useState('0');

  const fetchProfile = useCallback(async () => {
    const { data } = await api.get('/credit/profile');
    return data;
  }, []);

  useEffect(() => {
    let active = true;
    fetchProfile()
      .then((data) => {
        if (!active) return;
        setProfileExists(Boolean(data.exists && data.profile));
        setProfile(data.profile || null);
        setFetchError('');
      })
      .catch((err) => {
        if (!active) return;
        setFetchError(err.response?.data?.message || 'Unable to load your credit profile.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchProfile]);

  const handleRetry = async () => {
    setLoading(true);
    setFetchError('');
    try {
      const data = await fetchProfile();
      setProfileExists(Boolean(data.exists && data.profile));
      setProfile(data.profile || null);
    } catch (err) {
      setFetchError(err.response?.data?.message || 'Unable to load your credit profile.');
    } finally {
      setLoading(false);
    }
  };

  const hasValidCard =
    Boolean(profile?.hasCreditCard) && Number(profile?.creditLimit) > 0;

  const sim = useMemo(() => {
    if (!hasValidCard) return null;
    return calculateUtilizationSimulation({
      creditLimit: profile.creditLimit,
      outstandingBalance: profile.outstandingBalance,
      repaymentInput,
    });
  }, [hasValidCard, profile, repaymentInput]);

  const handleSliderChange = (e) => {
    setRepaymentInput(e.target.value);
  };

  const handleInputChange = (e) => {
    setRepaymentInput(e.target.value);
  };

  const handleReset = () => {
    setRepaymentInput('0');
  };

  const sliderMax = hasValidCard ? Math.max(0, Number(profile.outstandingBalance) || 0) : 0;
  const sliderValue =
    sim && sim.isValid ? Math.min(sliderMax, Math.max(0, sim.repaymentAmount)) : 0;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Section A: Page Header */}
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-100 px-3 py-1 text-xs font-semibold text-[#2563EB] mb-3">
            <Calculator className="w-3.5 h-3.5" />
            Interactive Simulation
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            Credit Utilization Simulator
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Explore how different repayment amounts can affect your credit utilization.
          </p>
        </div>

        {loading ? (
          <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-12 flex flex-col items-center justify-center">
            <span className="h-6 w-6 rounded-full border-2 border-[#E2E8F0] border-t-[#2563EB] animate-spin" />
            <p className="mt-3 text-sm text-[#64748B]">Loading your credit card details...</p>
          </section>
        ) : fetchError ? (
          <section className="bg-white rounded-2xl border border-red-200 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                Could not load credit profile
              </h2>
              <p className="text-sm text-[#EF4444] mt-0.5">{fetchError}</p>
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
        ) : !profileExists ? (
          <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-8 sm:p-10 text-center">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-4">
              <ClipboardList className="w-6 h-6 text-[#2563EB]" />
            </div>
            <h2 className="text-xl font-bold text-[#0F172A]">
              Complete your credit profile to use the Credit Utilization Simulator.
            </h2>
            <p className="mt-2 max-w-md mx-auto text-sm text-[#64748B]">
              We use your saved credit card limit and current balance so you can simulate realistic
              repayment scenarios.
            </p>
            <Link
              to="/assessment"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 shadow-sm shadow-blue-600/20 transition-all"
            >
              <span>Complete Your Credit Profile</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </section>
        ) : !hasValidCard ? (
          <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-8 sm:p-10 text-center">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-slate-100 border border-[#E2E8F0] flex items-center justify-center mb-4">
              <CreditCard className="w-6 h-6 text-[#64748B]" />
            </div>
            <h2 className="text-lg font-bold text-[#0F172A]">No Active Credit Card Reported</h2>
            <p className="mt-2 max-w-md mx-auto text-sm text-[#64748B]">
              You haven&apos;t reported an active credit card. The utilization simulator requires an
              active credit card and credit limit.
            </p>
            <Link
              to="/assessment"
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold px-5 py-2.5 transition-colors"
            >
              <span>Update Credit Profile</span>
              <ArrowRight className="w-4 h-4 text-[#2563EB]" />
            </Link>
          </section>
        ) : (
          <>
            {/* Section B: Current Credit Overview */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Total Credit Limit
                  </span>
                  <div className="h-9 w-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
                    <CreditCard className="w-4 h-4 text-[#2563EB]" />
                  </div>
                </div>
                <p className="mt-3 text-2xl font-bold text-[#0F172A]">
                  {formatINR(sim.creditLimit)}
                </p>
                <p className="mt-1 text-xs text-[#64748B]">From your saved credit profile</p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Current Outstanding Balance
                  </span>
                  <div className="h-9 w-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center">
                    <Wallet className="w-4 h-4 text-[#14B8A6]" />
                  </div>
                </div>
                <p className="mt-3 text-2xl font-bold text-[#0F172A]">
                  {formatINR(sim.outstandingBalance)}
                </p>
                <p className="mt-1 text-xs text-[#64748B]">Unchanged during simulation</p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Current Credit Utilization
                  </span>
                  <div className="h-9 w-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
                    <Percent className="w-4 h-4 text-[#2563EB]" />
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-2xl font-bold text-[#0F172A]">
                    {sim.currentUtilization}%
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      BADGE_STYLES[sim.currentClass.category]
                    }`}
                  >
                    {sim.currentClass.label}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#64748B]">
                  ({formatINR(sim.outstandingBalance)} ÷ {formatINR(sim.creditLimit)}) × 100
                </p>
              </div>
            </section>

            {/* Section C & D: Repayment Simulator + Utilization Comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Section C: Repayment Simulator */}
              <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-6 space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-[#0F172A]">Repayment Simulator</h2>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Simulation only — does not initiate payments or alter your saved profile.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] px-3 py-2 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#64748B]" />
                    <span>Reset</span>
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="repaymentAmount"
                    className="block text-sm font-medium text-[#0F172A] mb-1.5"
                  >
                    Hypothetical Repayment Amount (₹)
                  </label>
                  <input
                    id="repaymentAmount"
                    type="number"
                    min="0"
                    max={sliderMax}
                    step="any"
                    value={repaymentInput}
                    onChange={handleInputChange}
                    disabled={sliderMax === 0}
                    placeholder="0"
                    className={`w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 ${
                      sim.error
                        ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-red-500/15'
                        : 'border-[#E2E8F0] focus:border-[#2563EB] focus:ring-blue-500/15'
                    }`}
                  />
                  {sim.error && (
                    <p role="alert" className="mt-1.5 text-xs text-[#EF4444]">
                      {sim.error}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs text-[#64748B] mb-2">
                    <span>Adjust repayment</span>
                    <span>Max: {formatINR(sliderMax)}</span>
                  </div>
                  <input
                    type="range"
                    aria-label="Hypothetical repayment slider"
                    min="0"
                    max={sliderMax}
                    step={sliderMax > 1000 ? 100 : 1}
                    value={sliderValue}
                    onChange={handleSliderChange}
                    disabled={sliderMax === 0}
                    className="w-full accent-[#2563EB] cursor-pointer disabled:cursor-not-allowed"
                  />
                  <div className="flex justify-between text-[11px] text-[#64748B] mt-1">
                    <span>₹0</span>
                    <span>{formatINR(sliderMax)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#E2E8F0]">
                  <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                    <p className="text-xs font-medium text-[#64748B]">
                      Remaining Outstanding Balance
                    </p>
                    <p className="mt-1 text-lg font-bold text-[#0F172A]">
                      {sim.isValid ? formatINR(sim.remainingBalance) : '—'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                    <p className="text-xs font-medium text-[#64748B]">New Utilization</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-lg font-bold text-[#2563EB]">
                        {sim.isValid ? `${sim.simulatedUtilization}%` : '—'}
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Section D: Utilization Comparison */}
              <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-6 flex flex-col justify-between space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-[#0F172A]">Utilization Comparison</h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Side-by-side view of current vs. simulated credit utilization.
                  </p>

                  <div className="mt-5 space-y-4">
                    <div>
                      <div className="flex items-center justify-between text-sm mb-1.5">
                        <span className="font-medium text-[#0F172A]">Current Utilization</span>
                        <span className="font-bold text-[#0F172A]">
                          {sim.currentUtilization}%
                        </span>
                      </div>
                      <div className="h-3 w-full rounded-full bg-slate-100 border border-[#E2E8F0] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${BAR_STYLES[sim.currentClass.category]}`}
                          style={{ width: `${Math.min(100, sim.currentUtilization)}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-sm mb-1.5">
                        <span className="font-medium text-[#0F172A]">Simulated Utilization</span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#2563EB]">
                            {sim.isValid ? `${sim.simulatedUtilization}%` : '—'}
                          </span>
                          {sim.isValid && (
                            <span
                              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                                BADGE_STYLES[sim.simulatedClass.category]
                              }`}
                            >
                              {sim.simulatedClass.label}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="h-3 w-full rounded-full bg-slate-100 border border-[#E2E8F0] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            sim.isValid ? BAR_STYLES[sim.simulatedClass.category] : 'bg-slate-300'
                          }`}
                          style={{
                            width: `${sim.isValid ? Math.min(100, sim.simulatedUtilization) : 0}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 flex items-center justify-between">
                  <span className="text-sm font-medium text-[#64748B]">
                    Utilization Reduction
                  </span>
                  <span className="text-base font-bold text-[#14B8A6]">
                    {sim.isValid
                      ? `${sim.reductionPoints} percentage ${
                          sim.reductionPoints === 1 ? 'point' : 'points'
                        }`
                      : '—'}
                  </span>
                </div>
              </section>
            </div>

            {/* Section E: Suggested Repayment Target */}
            <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-6">
              <div className="flex items-start gap-3.5">
                <div className="h-10 w-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center shrink-0">
                  {sim.isAlreadyBelow30 ? (
                    <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />
                  ) : (
                    <Target className="w-5 h-5 text-[#14B8A6]" />
                  )}
                </div>

                <div className="flex-1 space-y-2">
                  <h2 className="text-lg font-bold text-[#0F172A]">
                    Your estimated repayment target
                  </h2>

                  {sim.isAlreadyBelow30 ? (
                    <p className="text-sm text-[#16A34A] font-medium">
                      Your current credit utilization is already below 30%. Continue maintaining
                      responsible credit usage.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-sm text-[#475569]">
                        To bring your utilization strictly below 30% (balance at or below{' '}
                        <strong className="text-[#0F172A]">
                          {formatINR(sim.maxBalanceBelow30)}
                        </strong>
                        ), your estimated minimum repayment is{' '}
                        <strong className="text-[#2563EB]">
                          {formatINR(sim.targetRepayment)}
                        </strong>
                        .
                      </p>

                      {sim.isValid && sim.additionalNeededForTarget > 0 && (
                        <p className="text-xs font-medium text-[#D97706] bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 inline-block">
                          With {formatINR(sim.repaymentAmount)} selected, you would need{' '}
                          <strong>{formatINR(sim.additionalNeededForTarget)}</strong> more to reach
                          below 30% utilization.
                        </p>
                      )}

                      {sim.isValid &&
                        sim.repaymentAmount > 0 &&
                        sim.additionalNeededForTarget === 0 && (
                          <p className="text-xs font-medium text-[#16A34A] bg-green-50 border border-green-200 rounded-lg px-3 py-2 inline-block">
                            This hypothetical repayment brings your utilization strictly below 30%!
                          </p>
                        )}
                    </div>
                  )}

                  <p className="text-xs text-[#64748B] pt-1">
                    Note: This is a mathematical estimate based on your reported limit and balance,
                    not a financial guarantee or a promise of a credit score increase.
                  </p>
                </div>
              </div>
            </section>

            {/* Section F: Educational Information */}
            <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-6">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                <div className="space-y-2 text-sm text-[#475569]">
                  <h2 className="text-base font-bold text-[#0F172A]">
                    Understanding Credit Utilization
                  </h2>
                  <p className="leading-relaxed">
                    Credit utilization measures how much of your total revolving credit card limit
                    you are currently using. Lower utilization generally signals that you are not
                    over-reliant on borrowed credit and helps keep monthly repayments manageable.
                  </p>
                  <p className="leading-relaxed">
                    Avoiding spending beyond your repayment capacity prevents interest charges from
                    compounding. The <strong>30%</strong> benchmark is a commonly used educational
                    guideline rather than a universal scoring rule.
                  </p>
                </div>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

