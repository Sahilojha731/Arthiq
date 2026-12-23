import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Edit3,
  Landmark,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import AddReminderModal from '../components/AddReminderModal';
import { formatINR } from '../utils/utilizationSimulator';

const FILTERS = ['All', 'Upcoming', 'Overdue', 'Paid'];

const STATUS_BADGES = {
  Upcoming: 'bg-blue-50 text-[#2563EB] border-blue-200',
  Overdue: 'bg-red-50 text-[#EF4444] border-red-200',
  Paid: 'bg-green-50 text-[#16A34A] border-green-200',
};

function formatUtcDisplayDate(dateVal) {
  if (!dateVal) return '—';
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function PaymentReminders() {
  const [reminders, setReminders] = useState([]);
  const [summary, setSummary] = useState(null);
  const [activeFilter, setActiveFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const fetchRemindersAndSummary = useCallback(async (filterStatus) => {
    const [{ data: listRes }, { data: summaryRes }] = await Promise.all([
      api.get(`/reminders?status=${encodeURIComponent(filterStatus)}`),
      api.get('/reminders/summary'),
    ]);
    return {
      reminders: listRes.reminders || [],
      summary: summaryRes.summary || null,
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchRemindersAndSummary(activeFilter)
      .then((res) => {
        if (!active) return;
        setReminders(res.reminders);
        setSummary(res.summary);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Unable to load payment reminders.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeFilter, fetchRemindersAndSummary]);

  const reload = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchRemindersAndSummary(activeFilter);
      setReminders(res.reminders);
      setSummary(res.summary);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load payment reminders.');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkPaid = async (id) => {
    setBusyId(id);
    try {
      await api.patch(`/reminders/${id}/paid`);
      toast.success('Payment marked as paid.');
      await reload();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to mark reminder as paid.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    setBusyId(id);
    try {
      await api.delete(`/reminders/${id}`);
      toast.success('Payment reminder deleted.');
      setConfirmDeleteId(null);
      await reload();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to delete payment reminder.');
    } finally {
      setBusyId(null);
    }
  };

  const openAddModal = () => {
    setEditingReminder(null);
    setIsModalOpen(true);
  };

  const openEditModal = (reminder) => {
    setEditingReminder(reminder);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
              Payment Reminders
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              Stay on top of your credit card bills and loan EMI payments.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 shadow-sm shadow-blue-600/20 transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Reminder</span>
          </button>
        </div>

        {/* Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Upcoming Payments
            </p>
            <p className="mt-2 text-2xl font-bold text-[#2563EB]">
              {summary?.totalUpcomingPayments ?? 0}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Total Upcoming Amount
            </p>
            <p className="mt-2 text-2xl font-bold text-[#0F172A]">
              {formatINR(summary?.totalUpcomingAmount ?? 0)}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Overdue Payments
            </p>
            <p
              className={`mt-2 text-2xl font-bold ${
                (summary?.totalOverduePayments ?? 0) > 0 ? 'text-[#EF4444]' : 'text-[#0F172A]'
              }`}
            >
              {summary?.totalOverduePayments ?? 0}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Completed Payments
            </p>
            <p className="mt-2 text-2xl font-bold text-[#16A34A]">
              {summary?.totalPaidReminders ?? 0}
            </p>
          </div>
        </section>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => {
                setLoading(true);
                setActiveFilter(status);
              }}
              className={`rounded-xl px-4 py-2 text-sm font-semibold border transition-colors cursor-pointer ${
                activeFilter === status
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-white text-[#64748B] border-[#E2E8F0] hover:bg-slate-50 hover:text-[#0F172A]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Reminders List */}
        {loading ? (
          <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-10 flex flex-col items-center justify-center">
            <span className="h-6 w-6 rounded-full border-2 border-[#E2E8F0] border-t-[#2563EB] animate-spin" />
            <p className="mt-3 text-sm text-[#64748B]">Loading payment reminders...</p>
          </section>
        ) : error ? (
          <section className="bg-white rounded-2xl border border-red-200 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">Could not load reminders</h2>
              <p className="text-sm text-[#EF4444] mt-0.5">{error}</p>
            </div>
            <button
              type="button"
              onClick={reload}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold px-4 py-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 text-[#2563EB]" />
              <span>Retry</span>
            </button>
          </section>
        ) : reminders.length === 0 ? (
          <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-10 text-center">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-4">
              <CalendarClock className="w-6 h-6 text-[#2563EB]" />
            </div>
            <h2 className="text-lg font-bold text-[#0F172A]">
              {activeFilter === 'All'
                ? 'No payment reminders yet.'
                : `No ${activeFilter.toLowerCase()} reminders found.`}
            </h2>
            <p className="mt-1.5 text-sm text-[#64748B]">
              Add your credit card bill or loan EMI due dates to track upcoming payments.
            </p>
            {activeFilter === 'All' && (
              <button
                type="button"
                onClick={openAddModal}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 shadow-sm shadow-blue-600/20 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Your First Reminder</span>
              </button>
            )}
          </section>
        ) : (
          <section className="space-y-3">
            {reminders.map((rem) => {
              const isPaid = rem.status === 'Paid';
              const isOverdue = rem.status === 'Overdue';
              const isBusy = busyId === rem._id;
              const isConfirmingDelete = confirmDeleteId === rem._id;

              return (
                <article
                  key={rem._id}
                  className={`bg-white rounded-2xl border shadow-sm shadow-slate-200/50 p-5 sm:p-6 transition-all ${
                    isOverdue ? 'border-red-200 bg-red-50/15' : 'border-[#E2E8F0]'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 border ${
                          rem.paymentType === 'CreditCard'
                            ? 'bg-blue-50 border-blue-100 text-[#2563EB]'
                            : 'bg-teal-50 border-teal-100 text-[#14B8A6]'
                        }`}
                      >
                        {rem.paymentType === 'CreditCard' ? (
                          <CreditCard className="w-5 h-5" />
                        ) : (
                          <Landmark className="w-5 h-5" />
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base font-bold text-[#0F172A]">{rem.title}</h2>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                              STATUS_BADGES[rem.status] || STATUS_BADGES.Upcoming
                            }`}
                          >
                            {isOverdue && <AlertTriangle className="w-3 h-3" />}
                            {rem.status}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748B]">
                          <span>
                            {rem.paymentType === 'CreditCard' ? 'Credit Card Bill' : 'Loan EMI'}
                          </span>
                          <span>Due: {formatUtcDisplayDate(rem.dueDate)}</span>
                          <span>
                            Notify:{' '}
                            {rem.reminderDaysBefore === 0
                              ? 'On due date'
                              : `${rem.reminderDaysBefore} day${rem.reminderDaysBefore === 1 ? '' : 's'} before`}
                          </span>
                          {isPaid && rem.paidAt && (
                            <span className="text-[#16A34A] font-medium">
                              Marked paid {formatUtcDisplayDate(rem.paidAt)}
                            </span>
                          )}
                        </div>

                        {rem.description && (
                          <p className="text-xs text-[#475569] pt-1">{rem.description}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 lg:shrink-0">
                      <span className="text-lg font-bold text-[#0F172A] sm:mr-2">
                        {formatINR(rem.amount)}
                      </span>

                      <div className="flex flex-wrap items-center gap-2">
                        {!isPaid && (
                          <button
                            type="button"
                            onClick={() => handleMarkPaid(rem._id)}
                            disabled={isBusy}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A34A] hover:bg-green-700 disabled:opacity-60 text-white text-xs font-semibold px-3.5 py-2 transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Mark as Paid</span>
                          </button>
                        )}

                        {!isPaid && (
                          <button
                            type="button"
                            onClick={() => openEditModal(rem)}
                            disabled={isBusy}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-xs font-semibold px-3 py-2 transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-[#2563EB]" />
                            <span>Edit</span>
                          </button>
                        )}

                        {isConfirmingDelete ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDelete(rem._id)}
                              disabled={isBusy}
                              className="rounded-xl bg-[#EF4444] hover:bg-red-600 text-white text-xs font-semibold px-3 py-2 cursor-pointer"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-xl border border-[#E2E8F0] bg-white text-[#64748B] text-xs font-semibold px-2.5 py-2 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(rem._id)}
                            disabled={isBusy}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-red-50 hover:border-red-200 text-[#EF4444] text-xs font-semibold px-3 py-2 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>

      {isModalOpen && (
        <AddReminderModal
          key={editingReminder?._id || 'new'}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSaved={reload}
          editingReminder={editingReminder}
        />
      )}
    </div>
  );
}

