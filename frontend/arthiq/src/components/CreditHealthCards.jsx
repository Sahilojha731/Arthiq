import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  Calendar,
  CreditCard,
  Edit3,
  Gauge,
  Info,
  Percent,
  ShieldCheck,
} from 'lucide-react';

const STATUS_STYLES = {
  low: 'bg-green-50 text-[#16A34A] border-green-200',
  moderate: 'bg-amber-50 text-[#D97706] border-amber-200',
  high: 'bg-red-50 text-[#EF4444] border-red-200',
  na: 'bg-slate-100 text-[#64748B] border-[#E2E8F0]',
};

function StatusBadge({ category, label }) {
  const style = STATUS_STYLES[category] || STATUS_STYLES.na;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style}`}
    >
      {label}
    </span>
  );
}

function formatDate(dateValue) {
  if (!dateValue) return 'Not provided';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return 'Not provided';
  return d.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function CreditHealthCards({ profile, analysis }) {
  if (!profile) return null;

  const utilization = analysis?.creditUtilization;
  const dti = analysis?.debtToIncome;
  const paymentBehaviour = analysis?.paymentBehaviour;

  return (
    <section className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] tracking-tight">
            Your Credit Health Snapshot
          </h2>
          <p className="text-sm text-[#64748B]">
            Transparent indicators based on your reported financial profile
          </p>
        </div>

        <Link
          to="/assessment"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] font-semibold text-sm px-4 py-2.5 shadow-xs transition-colors"
        >
          <Edit3 className="w-4 h-4 text-[#2563EB]" />
          <span>Update Credit Profile</span>
        </Link>
      </div>

      {/* User-Reported Notice */}
      <div className="rounded-xl bg-blue-50/70 border border-blue-100 px-4 py-3 flex items-start gap-2.5 text-xs text-[#0F172A]">
        <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
        <p className="text-[#475569] leading-relaxed">
          <span className="font-semibold text-[#0F172A]">User-reported data:</span> Your credit
          score and financial details are self-reported and have not been independently verified.
          These indicators do not reproduce an official bureau score.
        </p>
      </div>

      {/* Indicator Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* 1. User-Reported Credit Score & Source */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Reported Credit Score
              </span>
              <div className="h-9 w-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
                <Gauge className="w-4 h-4 text-[#2563EB]" />
              </div>
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-[#0F172A]">
                {profile.currentScore ?? '—'}
              </span>
              <span className="text-xs font-medium text-[#64748B]">/ 900</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
            <span>
              Source: <strong className="text-[#0F172A]">{profile.scoreSource || 'Not sure'}</strong>
            </span>
            <span>Checked {formatDate(profile.lastCheckedDate)}</span>
          </div>
        </div>

        {/* 2. Credit Utilization */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Credit Utilization
              </span>
              <div className="h-9 w-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center">
                <CreditCard className="w-4 h-4 text-[#14B8A6]" />
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
                {utilization?.percentage !== null && utilization?.percentage !== undefined
                  ? `${utilization.percentage}%`
                  : 'N/A'}
              </span>
              <StatusBadge
                category={utilization?.category || 'na'}
                label={utilization?.status || 'Not Applicable'}
              />
            </div>
          </div>

          <p className="mt-4 pt-3 border-t border-[#E2E8F0] text-xs text-[#64748B]">
            {utilization?.description || 'No active credit card reported.'}
          </p>
        </div>

        {/* 3. Debt-to-Income Ratio */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Debt-to-Income Ratio
              </span>
              <div className="h-9 w-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
                <Percent className="w-4 h-4 text-[#2563EB]" />
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
                {dti?.percentage !== null && dti?.percentage !== undefined
                  ? `${dti.percentage}%`
                  : 'N/A'}
              </span>
              <StatusBadge category={dti?.category || 'na'} label={dti?.status || 'Not Applicable'} />
            </div>
          </div>

          <p className="mt-4 pt-3 border-t border-[#E2E8F0] text-xs text-[#64748B]">
            {dti?.description || 'Monthly EMI relative to take-home income.'}
          </p>
        </div>

        {/* 4. Payment Behaviour */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-5 flex flex-col justify-between md:col-span-2 lg:col-span-2">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Payment Behaviour Status
              </span>
              <div className="h-9 w-9 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center">
                {paymentBehaviour?.category === 'high' ? (
                  <AlertCircle className="w-4 h-4 text-[#EF4444]" />
                ) : (
                  <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <span className="text-lg font-bold text-[#0F172A]">
                {paymentBehaviour?.status || 'Not available'}
              </span>
              {paymentBehaviour?.category && (
                <StatusBadge
                  category={paymentBehaviour.category}
                  label={
                    paymentBehaviour.category === 'low'
                      ? 'Healthy'
                      : paymentBehaviour.category === 'moderate'
                        ? 'Fair'
                        : 'Needs Attention'
                  }
                />
              )}
            </div>
          </div>

          <p className="mt-4 pt-3 border-t border-[#E2E8F0] text-xs text-[#64748B]">
            {paymentBehaviour?.description || 'Based on your 12-month repayment history.'}
          </p>
        </div>

        {/* 5. Credit History Duration */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Credit History Duration
              </span>
              <div className="h-9 w-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center">
                <Calendar className="w-4 h-4 text-[#14B8A6]" />
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#2563EB] shrink-0" />
              <span className="text-lg font-bold text-[#0F172A]">
                {profile.creditHistoryDuration || 'Not provided'}
              </span>
            </div>
          </div>

          <p className="mt-4 pt-3 border-t border-[#E2E8F0] text-xs text-[#64748B]">
            Last updated {formatDate(profile.updatedAt)}
          </p>
        </div>
      </div>
    </section>
  );
}

