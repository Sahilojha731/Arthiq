import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Gauge,
  Info,
  Landmark,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Logo from '../components/Logo';

const SCORE_SOURCES = ['CIBIL', 'Experian', 'Equifax', 'CRIF High Mark', 'Other', 'Not sure'];
const LOAN_TYPES = ['Personal', 'Home', 'Education', 'Vehicle', 'Other'];
const PAYMENT_BEHAVIOURS = ['Always', 'Sometimes', 'Rarely', 'Not Applicable'];
const HISTORY_DURATIONS = [
  'Less than 6 months',
  '6–12 months',
  '1–3 years',
  '3–5 years',
  'More than 5 years',
];

const STEPS = [
  { id: 1, title: 'Credit Score', icon: Gauge },
  { id: 2, title: 'Credit Cards', icon: CreditCard },
  { id: 3, title: 'Loans', icon: Landmark },
  { id: 4, title: 'Payments', icon: ShieldCheck },
  { id: 5, title: 'Financials', icon: Wallet },
  { id: 6, title: 'Review', icon: CheckCircle2 },
];

const INITIAL_FORM = {
  currentScore: '',
  scoreSource: 'CIBIL',
  lastCheckedDate: '',
  hasCreditCard: false,
  creditLimit: '',
  outstandingBalance: '',
  hasActiveLoan: false,
  loanType: 'Personal',
  outstandingLoanAmount: '',
  monthlyEMI: '',
  missedPayments: false,
  missedPaymentsCount: '',
  creditCardPaymentBehaviour: 'Not Applicable',
  monthlyIncome: '',
  creditHistoryDuration: '1–3 years',
};

function formatCurrency(val) {
  const num = Number(val);
  if (Number.isNaN(num)) return '₹0';
  return `₹${num.toLocaleString('en-IN')}`;
}

export default function CreditAssessment() {
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isEditMode, setIsEditMode] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load existing profile if user is updating
  useEffect(() => {
    let mounted = true;
    const loadExistingProfile = async () => {
      try {
        const { data } = await api.get('/credit/profile');
        if (mounted && data.exists && data.profile) {
          const p = data.profile;
          setIsEditMode(true);
          setForm({
            currentScore: String(p.currentScore ?? ''),
            scoreSource: p.scoreSource || 'CIBIL',
            lastCheckedDate: p.lastCheckedDate
              ? new Date(p.lastCheckedDate).toISOString().split('T')[0]
              : '',
            hasCreditCard: Boolean(p.hasCreditCard),
            creditLimit: p.hasCreditCard ? String(p.creditLimit ?? '') : '',
            outstandingBalance: p.hasCreditCard ? String(p.outstandingBalance ?? '') : '',
            hasActiveLoan: Boolean(p.hasActiveLoan),
            loanType: p.loanType && p.loanType !== 'None' ? p.loanType : 'Personal',
            outstandingLoanAmount: p.hasActiveLoan ? String(p.outstandingLoanAmount ?? '') : '',
            monthlyEMI: p.hasActiveLoan ? String(p.monthlyEMI ?? '') : '',
            missedPayments: Boolean(p.missedPayments),
            missedPaymentsCount: p.missedPayments ? String(p.missedPaymentsCount ?? '') : '',
            creditCardPaymentBehaviour: p.creditCardPaymentBehaviour || 'Not Applicable',
            monthlyIncome: String(p.monthlyIncome ?? ''),
            creditHistoryDuration: p.creditHistoryDuration || '1–3 years',
          });
        }
      } catch {
        toast.error('Unable to load your existing profile. You can still fill out the form.');
      } finally {
        if (mounted) setLoadingProfile(false);
      }
    };
    loadExistingProfile();
    return () => {
      mounted = false;
    };
  }, []);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateStep = (step) => {
    const nextErrors = {};

    if (step === 1) {
      const score = Number(form.currentScore);
      if (
        form.currentScore === '' ||
        Number.isNaN(score) ||
        !Number.isInteger(score) ||
        score < 300 ||
        score > 900
      ) {
        nextErrors.currentScore = 'Enter a whole number between 300 and 900.';
      }
      if (!form.scoreSource) {
        nextErrors.scoreSource = 'Please select a score source.';
      }
      if (!form.lastCheckedDate) {
        nextErrors.lastCheckedDate = 'Please select the last checked date.';
      }
    }

    if (step === 2 && form.hasCreditCard) {
      const limit = Number(form.creditLimit);
      const balance = Number(form.outstandingBalance);
      if (form.creditLimit === '' || Number.isNaN(limit) || limit <= 0) {
        nextErrors.creditLimit = 'Total credit card limit must be greater than ₹0.';
      }
      if (form.outstandingBalance === '' || Number.isNaN(balance) || balance < 0) {
        nextErrors.outstandingBalance = 'Outstanding balance must be ₹0 or more.';
      } else if (!nextErrors.creditLimit && balance > limit) {
        nextErrors.outstandingBalance =
          'Outstanding balance cannot exceed your total credit card limit.';
      }
    }

    if (step === 3 && form.hasActiveLoan) {
      const loanAmt = Number(form.outstandingLoanAmount);
      const emi = Number(form.monthlyEMI);
      if (!form.loanType) {
        nextErrors.loanType = 'Please select a loan type.';
      }
      if (form.outstandingLoanAmount === '' || Number.isNaN(loanAmt) || loanAmt < 0) {
        nextErrors.outstandingLoanAmount = 'Outstanding loan amount must be ₹0 or more.';
      }
      if (form.monthlyEMI === '' || Number.isNaN(emi) || emi < 0) {
        nextErrors.monthlyEMI = 'Monthly EMI cannot be negative.';
      }
    }

    if (step === 4) {
      if (form.missedPayments) {
        const count = Number(form.missedPaymentsCount);
        if (
          form.missedPaymentsCount === '' ||
          Number.isNaN(count) ||
          !Number.isInteger(count) ||
          count < 1
        ) {
          nextErrors.missedPaymentsCount = 'Enter at least 1 missed payment.';
        }
      }
      if (!form.creditCardPaymentBehaviour) {
        nextErrors.creditCardPaymentBehaviour = 'Please select a payment behaviour option.';
      }
    }

    if (step === 5) {
      const income = Number(form.monthlyIncome);
      if (form.monthlyIncome === '' || Number.isNaN(income) || income < 0) {
        nextErrors.monthlyIncome = 'Monthly take-home income must be ₹0 or more.';
      }
      if (!form.creditHistoryDuration) {
        nextErrors.creditHistoryDuration = 'Please select your credit history duration.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevious = () => {
    setErrors({});
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    for (let s = 1; s <= 5; s += 1) {
      if (!validateStep(s)) {
        setCurrentStep(s);
        toast.error('Please fix the highlighted fields before submitting.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const payload = {
        currentScore: Number(form.currentScore),
        scoreSource: form.scoreSource,
        lastCheckedDate: form.lastCheckedDate,
        hasCreditCard: form.hasCreditCard,
        creditLimit: form.hasCreditCard ? Number(form.creditLimit) : 0,
        outstandingBalance: form.hasCreditCard ? Number(form.outstandingBalance) : 0,
        hasActiveLoan: form.hasActiveLoan,
        loanType: form.hasActiveLoan ? form.loanType : 'None',
        outstandingLoanAmount: form.hasActiveLoan ? Number(form.outstandingLoanAmount) : 0,
        monthlyEMI: form.hasActiveLoan ? Number(form.monthlyEMI) : 0,
        missedPayments: form.missedPayments,
        missedPaymentsCount: form.missedPayments ? Number(form.missedPaymentsCount) : 0,
        creditCardPaymentBehaviour: form.creditCardPaymentBehaviour,
        monthlyIncome: Number(form.monthlyIncome),
        creditHistoryDuration: form.creditHistoryDuration,
      };

      if (isEditMode) {
        await api.put('/credit/profile', payload);
        toast.success('Credit profile updated successfully!');
      } else {
        await api.post('/credit/assessment', payload);
        toast.success('Credit assessment saved! Welcome to your credit overview.');
      }

      navigate('/dashboard', { replace: true });
    } catch (error) {
      const message =
        error.response?.data?.message || 'Unable to save your assessment. Please try again.';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadingProfile) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-4">
        <Logo size="md" />
        <div className="mt-5 flex items-center gap-2.5 text-sm text-[#64748B]">
          <span className="h-4 w-4 rounded-full border-2 border-[#E2E8F0] border-t-[#2563EB] animate-spin" />
          <span>Loading your assessment...</span>
        </div>
      </div>
    );
  }

  const inputClass = (hasError) =>
    `w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 ${
      hasError
        ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-red-500/15'
        : 'border-[#E2E8F0] focus:border-[#2563EB] focus:ring-blue-500/15'
    }`;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Top Bar */}
      <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Logo size="sm" />
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#0F172A] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            {isEditMode ? 'Update Your Credit Profile' : 'Credit Health Assessment'}
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B]">
            Complete each section below so we can compute transparent credit health indicators.
          </p>
        </div>

        {/* Multi-Step Progress Indicator */}
        <nav aria-label="Assessment progress" className="mb-7">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {STEPS.map((step) => {
              const Icon = step.icon;
              const isCompleted = currentStep > step.id;
              const isCurrent = currentStep === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => {
                    if (step.id < currentStep) {
                      setErrors({});
                      setCurrentStep(step.id);
                    }
                  }}
                  disabled={step.id > currentStep}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition-all ${
                    isCurrent
                      ? 'bg-white border-[#2563EB] shadow-xs ring-2 ring-blue-500/10'
                      : isCompleted
                        ? 'bg-blue-50/70 border-blue-200 cursor-pointer hover:bg-blue-50'
                        : 'bg-white border-[#E2E8F0] opacity-60 cursor-not-allowed'
                  }`}
                >
                  <span
                    className={`h-6 w-6 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                      isCurrent
                        ? 'bg-[#2563EB] text-white'
                        : isCompleted
                          ? 'bg-[#16A34A] text-white'
                          : 'bg-slate-100 text-[#64748B]'
                    }`}
                  >
                    {isCompleted ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                  </span>
                  <span className="text-xs font-semibold text-[#0F172A] truncate">
                    {step.title}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-6 sm:p-8"
        >
          {/* Section A: Credit Score Information */}
          {currentStep === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">
                  Section A: Credit Score Information
                </h2>
                <p className="text-sm text-[#64748B] mt-1">
                  Share your most recent credit score details.
                </p>
              </div>

              <div className="rounded-xl bg-blue-50/70 border border-blue-100 px-4 py-3 flex items-start gap-2.5 text-xs text-[#475569]">
                <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                <span>
                  This credit score is <strong>user-reported</strong> and has not been independently
                  verified with any credit bureau.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="currentScore"
                    className="block text-sm font-medium text-[#0F172A] mb-1.5"
                  >
                    Current Credit Score (300–900)
                  </label>
                  <input
                    id="currentScore"
                    type="number"
                    min="300"
                    max="900"
                    value={form.currentScore}
                    onChange={(e) => updateField('currentScore', e.target.value)}
                    placeholder="e.g. 745"
                    className={inputClass(errors.currentScore)}
                  />
                  {errors.currentScore && (
                    <p className="mt-1.5 text-xs text-[#EF4444]">{errors.currentScore}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="scoreSource"
                    className="block text-sm font-medium text-[#0F172A] mb-1.5"
                  >
                    Credit Score Source
                  </label>
                  <select
                    id="scoreSource"
                    value={form.scoreSource}
                    onChange={(e) => updateField('scoreSource', e.target.value)}
                    className={inputClass(errors.scoreSource)}
                  >
                    {SCORE_SOURCES.map((src) => (
                      <option key={src} value={src}>
                        {src}
                      </option>
                    ))}
                  </select>
                  {errors.scoreSource && (
                    <p className="mt-1.5 text-xs text-[#EF4444]">{errors.scoreSource}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="lastCheckedDate"
                    className="block text-sm font-medium text-[#0F172A] mb-1.5"
                  >
                    Last Checked Date
                  </label>
                  <input
                    id="lastCheckedDate"
                    type="date"
                    max={new Date().toISOString().split('T')[0]}
                    value={form.lastCheckedDate}
                    onChange={(e) => updateField('lastCheckedDate', e.target.value)}
                    className={inputClass(errors.lastCheckedDate)}
                  />
                  {errors.lastCheckedDate && (
                    <p className="mt-1.5 text-xs text-[#EF4444]">{errors.lastCheckedDate}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Section B: Credit Card Information */}
          {currentStep === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">
                  Section B: Credit Card Information
                </h2>
                <p className="text-sm text-[#64748B] mt-1">
                  Used to calculate your credit utilization ratio.
                </p>
              </div>

              <div>
                <span className="block text-sm font-medium text-[#0F172A] mb-2">
                  Do you have an active credit card?
                </span>
                <div className="grid grid-cols-2 gap-3 max-w-xs">
                  {[
                    { label: 'Yes', value: true },
                    { label: 'No', value: false },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => {
                        updateField('hasCreditCard', opt.value);
                        if (!opt.value) {
                          setErrors((prev) => ({
                            ...prev,
                            creditLimit: '',
                            outstandingBalance: '',
                          }));
                        }
                      }}
                      className={`rounded-xl border py-2.5 px-4 text-sm font-semibold transition-all cursor-pointer ${
                        form.hasCreditCard === opt.value
                          ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                          : 'border-[#E2E8F0] bg-white text-[#64748B] hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {form.hasCreditCard && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                  <div>
                    <label
                      htmlFor="creditLimit"
                      className="block text-sm font-medium text-[#0F172A] mb-1.5"
                    >
                      Total Credit Card Limit (₹)
                    </label>
                    <input
                      id="creditLimit"
                      type="number"
                      min="0"
                      value={form.creditLimit}
                      onChange={(e) => updateField('creditLimit', e.target.value)}
                      placeholder="e.g. 200000"
                      className={inputClass(errors.creditLimit)}
                    />
                    {errors.creditLimit && (
                      <p className="mt-1.5 text-xs text-[#EF4444]">{errors.creditLimit}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="outstandingBalance"
                      className="block text-sm font-medium text-[#0F172A] mb-1.5"
                    >
                      Current Outstanding Balance (₹)
                    </label>
                    <input
                      id="outstandingBalance"
                      type="number"
                      min="0"
                      value={form.outstandingBalance}
                      onChange={(e) => updateField('outstandingBalance', e.target.value)}
                      placeholder="e.g. 35000"
                      className={inputClass(errors.outstandingBalance)}
                    />
                    {errors.outstandingBalance && (
                      <p className="mt-1.5 text-xs text-[#EF4444]">{errors.outstandingBalance}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Section C: Loan Information */}
          {currentStep === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">Section C: Loan Information</h2>
                <p className="text-sm text-[#64748B] mt-1">
                  Tell us about any active loans and monthly EMIs.
                </p>
              </div>

              <div>
                <span className="block text-sm font-medium text-[#0F172A] mb-2">
                  Do you currently have an active loan?
                </span>
                <div className="grid grid-cols-2 gap-3 max-w-xs">
                  {[
                    { label: 'Yes', value: true },
                    { label: 'No', value: false },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => {
                        updateField('hasActiveLoan', opt.value);
                        if (!opt.value) {
                          setErrors((prev) => ({
                            ...prev,
                            loanType: '',
                            outstandingLoanAmount: '',
                            monthlyEMI: '',
                          }));
                        }
                      }}
                      className={`rounded-xl border py-2.5 px-4 text-sm font-semibold transition-all cursor-pointer ${
                        form.hasActiveLoan === opt.value
                          ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                          : 'border-[#E2E8F0] bg-white text-[#64748B] hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {form.hasActiveLoan && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="loanType"
                      className="block text-sm font-medium text-[#0F172A] mb-1.5"
                    >
                      Loan Type
                    </label>
                    <select
                      id="loanType"
                      value={form.loanType}
                      onChange={(e) => updateField('loanType', e.target.value)}
                      className={inputClass(errors.loanType)}
                    >
                      {LOAN_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                    {errors.loanType && (
                      <p className="mt-1.5 text-xs text-[#EF4444]">{errors.loanType}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="outstandingLoanAmount"
                      className="block text-sm font-medium text-[#0F172A] mb-1.5"
                    >
                      Total Outstanding Loan Amount (₹)
                    </label>
                    <input
                      id="outstandingLoanAmount"
                      type="number"
                      min="0"
                      value={form.outstandingLoanAmount}
                      onChange={(e) => updateField('outstandingLoanAmount', e.target.value)}
                      placeholder="e.g. 450000"
                      className={inputClass(errors.outstandingLoanAmount)}
                    />
                    {errors.outstandingLoanAmount && (
                      <p className="mt-1.5 text-xs text-[#EF4444]">
                        {errors.outstandingLoanAmount}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="monthlyEMI"
                      className="block text-sm font-medium text-[#0F172A] mb-1.5"
                    >
                      Monthly EMI Amount (₹)
                    </label>
                    <input
                      id="monthlyEMI"
                      type="number"
                      min="0"
                      value={form.monthlyEMI}
                      onChange={(e) => updateField('monthlyEMI', e.target.value)}
                      placeholder="e.g. 12500"
                      className={inputClass(errors.monthlyEMI)}
                    />
                    {errors.monthlyEMI && (
                      <p className="mt-1.5 text-xs text-[#EF4444]">{errors.monthlyEMI}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Section D: Payment Behaviour */}
          {currentStep === 4 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">Section D: Payment Behaviour</h2>
                <p className="text-sm text-[#64748B] mt-1">
                  Repayment consistency is a key driver of credit health.
                </p>
              </div>

              <div>
                <span className="block text-sm font-medium text-[#0F172A] mb-2">
                  Have you missed any EMI or credit card payments in the last 12 months?
                </span>
                <div className="grid grid-cols-2 gap-3 max-w-xs">
                  {[
                    { label: 'Yes', value: true },
                    { label: 'No', value: false },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => {
                        updateField('missedPayments', opt.value);
                        if (!opt.value) {
                          updateField('missedPaymentsCount', '0');
                          setErrors((prev) => ({ ...prev, missedPaymentsCount: '' }));
                        } else if (form.missedPaymentsCount === '0') {
                          updateField('missedPaymentsCount', '');
                        }
                      }}
                      className={`rounded-xl border py-2.5 px-4 text-sm font-semibold transition-all cursor-pointer ${
                        form.missedPayments === opt.value
                          ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                          : 'border-[#E2E8F0] bg-white text-[#64748B] hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {form.missedPayments && (
                <div className="max-w-xs">
                  <label
                    htmlFor="missedPaymentsCount"
                    className="block text-sm font-medium text-[#0F172A] mb-1.5"
                  >
                    Number of Missed Payments
                  </label>
                  <input
                    id="missedPaymentsCount"
                    type="number"
                    min="1"
                    step="1"
                    value={form.missedPaymentsCount}
                    onChange={(e) => updateField('missedPaymentsCount', e.target.value)}
                    placeholder="e.g. 1"
                    className={inputClass(errors.missedPaymentsCount)}
                  />
                  {errors.missedPaymentsCount && (
                    <p className="mt-1.5 text-xs text-[#EF4444]">{errors.missedPaymentsCount}</p>
                  )}
                </div>
              )}

              <div>
                <label
                  htmlFor="creditCardPaymentBehaviour"
                  className="block text-sm font-medium text-[#0F172A] mb-1.5"
                >
                  Do you usually pay your credit card bill in full?
                </label>
                <select
                  id="creditCardPaymentBehaviour"
                  value={form.creditCardPaymentBehaviour}
                  onChange={(e) => updateField('creditCardPaymentBehaviour', e.target.value)}
                  className={`${inputClass(errors.creditCardPaymentBehaviour)} max-w-sm`}
                >
                  {PAYMENT_BEHAVIOURS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                {errors.creditCardPaymentBehaviour && (
                  <p className="mt-1.5 text-xs text-[#EF4444]">
                    {errors.creditCardPaymentBehaviour}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Section E: Financial Overview */}
          {currentStep === 5 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">Section E: Financial Overview</h2>
                <p className="text-sm text-[#64748B] mt-1">
                  Helps calculate your debt-to-income ratio and credit maturity.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="monthlyIncome"
                    className="block text-sm font-medium text-[#0F172A] mb-1.5"
                  >
                    Monthly Take-Home Income (₹)
                  </label>
                  <input
                    id="monthlyIncome"
                    type="number"
                    min="0"
                    value={form.monthlyIncome}
                    onChange={(e) => updateField('monthlyIncome', e.target.value)}
                    placeholder="e.g. 65000"
                    className={inputClass(errors.monthlyIncome)}
                  />
                  {errors.monthlyIncome && (
                    <p className="mt-1.5 text-xs text-[#EF4444]">{errors.monthlyIncome}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="creditHistoryDuration"
                    className="block text-sm font-medium text-[#0F172A] mb-1.5"
                  >
                    Credit History Duration
                  </label>
                  <select
                    id="creditHistoryDuration"
                    value={form.creditHistoryDuration}
                    onChange={(e) => updateField('creditHistoryDuration', e.target.value)}
                    className={inputClass(errors.creditHistoryDuration)}
                  >
                    {HISTORY_DURATIONS.map((dur) => (
                      <option key={dur} value={dur}>
                        {dur}
                      </option>
                    ))}
                  </select>
                  {errors.creditHistoryDuration && (
                    <p className="mt-1.5 text-xs text-[#EF4444]">
                      {errors.creditHistoryDuration}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Section F: Final Review */}
          {currentStep === 6 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">Review Your Assessment</h2>
                <p className="text-sm text-[#64748B] mt-1">
                  Please confirm your details before {isEditMode ? 'updating' : 'submitting'}.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase text-[#64748B]">
                      Credit Score
                    </span>
                    <button
                      type="button"
                      onClick={() => setCurrentStep(1)}
                      className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                  <p className="font-semibold text-[#0F172A]">
                    {form.currentScore} ({form.scoreSource})
                  </p>
                  <p className="text-xs text-[#64748B]">Checked on {form.lastCheckedDate}</p>
                </div>

                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase text-[#64748B]">
                      Credit Cards
                    </span>
                    <button
                      type="button"
                      onClick={() => setCurrentStep(2)}
                      className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                  {form.hasCreditCard ? (
                    <>
                      <p className="font-semibold text-[#0F172A]">
                        Limit: {formatCurrency(form.creditLimit)}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        Outstanding: {formatCurrency(form.outstandingBalance)}
                      </p>
                    </>
                  ) : (
                    <p className="font-medium text-[#64748B]">No active credit card</p>
                  )}
                </div>

                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase text-[#64748B]">Loans</span>
                    <button
                      type="button"
                      onClick={() => setCurrentStep(3)}
                      className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                  {form.hasActiveLoan ? (
                    <>
                      <p className="font-semibold text-[#0F172A]">
                        {form.loanType} Loan • EMI {formatCurrency(form.monthlyEMI)}/mo
                      </p>
                      <p className="text-xs text-[#64748B]">
                        Outstanding: {formatCurrency(form.outstandingLoanAmount)}
                      </p>
                    </>
                  ) : (
                    <p className="font-medium text-[#64748B]">No active loans</p>
                  )}
                </div>

                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase text-[#64748B]">
                      Payments &amp; Income
                    </span>
                    <button
                      type="button"
                      onClick={() => setCurrentStep(4)}
                      className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                  <p className="font-semibold text-[#0F172A]">
                    Missed Payments:{' '}
                    {form.missedPayments ? `${form.missedPaymentsCount} in 12 mo` : 'None (0)'}
                  </p>
                  <p className="text-xs text-[#64748B]">
                    Income: {formatCurrency(form.monthlyIncome)}/mo • {form.creditHistoryDuration}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Footer */}
          <div className="mt-8 pt-6 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handlePrevious}
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold px-4 py-2.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-[#64748B]" />
                <span>Previous</span>
              </button>
            ) : (
              <div />
            )}

            {currentStep < STEPS.length ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 shadow-sm shadow-blue-600/20 transition-all cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold px-6 py-2.5 shadow-sm shadow-blue-600/20 transition-all cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    <span>{isEditMode ? 'Updating...' : 'Saving...'}</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isEditMode ? 'Update Credit Profile' : 'Submit Assessment'}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </main>
    </div>
  );
}

