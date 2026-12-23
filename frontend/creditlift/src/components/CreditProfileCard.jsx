import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, CheckCircle2, ClipboardList, ShieldCheck } from 'lucide-react';

export default function CreditProfileCard() {
  return (
    <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-6 sm:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-100 px-3 py-1 text-xs font-semibold text-[#2563EB] mb-3">
            <ClipboardList className="w-3.5 h-3.5" />
            Credit Health Assessment
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
            Complete Your Credit Profile
          </h2>

          <p className="mt-2 text-sm sm:text-base text-[#64748B] leading-relaxed">
            Help us understand your current financial situation to create a personalized credit
            improvement roadmap.
          </p>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex items-start gap-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3">
              <BarChart3 className="w-4 h-4 text-[#2563EB] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-[#0F172A]">Credit Utilization</p>
                <p className="text-[11px] text-[#64748B]">See how much of your limit you use</p>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3">
              <CheckCircle2 className="w-4 h-4 text-[#14B8A6] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-[#0F172A]">Debt-to-Income</p>
                <p className="text-[11px] text-[#64748B]">Measure monthly EMI burden clearly</p>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3">
              <ShieldCheck className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-[#0F172A]">Payment Habits</p>
                <p className="text-[11px] text-[#64748B]">Track repayment consistency safely</p>
              </div>
            </div>
          </div>
        </div>

        <div className="shrink-0">
          <Link
            to="/assessment"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-semibold text-sm px-6 py-3 shadow-sm shadow-blue-600/20 transition-all"
          >
            <span>Complete Your Credit Profile</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <p className="mt-2 text-xs text-[#64748B] text-center lg:text-right">
            Takes ~2 minutes • Private &amp; encrypted
          </p>
        </div>
      </div>
    </section>
  );
}

