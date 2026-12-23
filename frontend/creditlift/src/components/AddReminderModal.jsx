import { useState } from 'react';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';

const REMINDER_PREFERENCES = [
  { label: 'On due date', value: 0 },
  { label: '1 day before', value: 1 },
  { label: '3 days before', value: 3 },
  { label: '7 days before', value: 7 },
];

export default function AddReminderModal({ isOpen, onClose, onSaved, editingReminder }) {
  const isEditMode = Boolean(editingReminder);

  const [title, setTitle] = useState(editingReminder?.title || '');
  const [paymentType, setPaymentType] = useState(editingReminder?.paymentType || 'CreditCard');
  const [amount, setAmount] = useState(
    editingReminder?.amount !== undefined ? String(editingReminder.amount) : ''
  );
  const [dueDate, setDueDate] = useState(
    editingReminder?.dueDate
      ? new Date(editingReminder.dueDate).toISOString().split('T')[0]
      : ''
  );
  const [reminderDaysBefore, setReminderDaysBefore] = useState(
    editingReminder?.reminderDaysBefore !== undefined ? editingReminder.reminderDaysBefore : 3
  );
  const [description, setDescription] = useState(editingReminder?.description || '');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const validate = () => {
    const nextErrors = {};
    if (!title.trim()) {
      nextErrors.title = 'Payment title is required.';
    }
    const parsedAmt = Number(amount);
    if (amount === '' || Number.isNaN(parsedAmt) || parsedAmt <= 0) {
      nextErrors.amount = 'Payment amount must be greater than ₹0.';
    }
    if (!dueDate) {
      nextErrors.dueDate = 'Please select a due date.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        paymentType,
        amount: Number(amount),
        dueDate,
        reminderDaysBefore: Number(reminderDaysBefore),
        description: description.trim(),
      };

      if (isEditMode) {
        await api.put(`/reminders/${editingReminder._id}`, payload);
        toast.success('Payment reminder updated!');
      } else {
        await api.post('/reminders', payload);
        toast.success('Payment reminder created!');
      }

      onSaved();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to save payment reminder.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (hasError) =>
    `w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 ${
      hasError
        ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-red-500/15'
        : 'border-[#E2E8F0] focus:border-[#2563EB] focus:ring-blue-500/15'
    }`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-[1px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reminder-modal-title"
    >
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xl w-full max-w-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <h2 id="reminder-modal-title" className="text-lg font-bold text-[#0F172A]">
            {isEditMode ? 'Edit Payment Reminder' : 'Add Payment Reminder'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          <div>
            <label htmlFor="rem-title" className="block text-sm font-medium text-[#0F172A] mb-1.5">
              Payment Title
            </label>
            <input
              id="rem-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
              }}
              placeholder="e.g. HDFC Regalia Card Bill"
              className={inputClass(errors.title)}
            />
            {errors.title && <p className="mt-1 text-xs text-[#EF4444]">{errors.title}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="rem-type"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Payment Type
              </label>
              <select
                id="rem-type"
                value={paymentType}
                onChange={(e) => setPaymentType(e.target.value)}
                className={inputClass(false)}
              >
                <option value="CreditCard">Credit Card Bill</option>
                <option value="LoanEMI">Loan EMI</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="rem-amount"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Payment Amount (₹)
              </label>
              <input
                id="rem-amount"
                type="number"
                min="1"
                step="any"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (errors.amount) setErrors((prev) => ({ ...prev, amount: '' }));
                }}
                placeholder="e.g. 12500"
                className={inputClass(errors.amount)}
              />
              {errors.amount && <p className="mt-1 text-xs text-[#EF4444]">{errors.amount}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="rem-dueDate"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Due Date
              </label>
              <input
                id="rem-dueDate"
                type="date"
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  if (errors.dueDate) setErrors((prev) => ({ ...prev, dueDate: '' }));
                }}
                className={inputClass(errors.dueDate)}
              />
              {errors.dueDate && <p className="mt-1 text-xs text-[#EF4444]">{errors.dueDate}</p>}
            </div>

            <div>
              <label
                htmlFor="rem-pref"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Reminder Preference
              </label>
              <select
                id="rem-pref"
                value={reminderDaysBefore}
                onChange={(e) => setReminderDaysBefore(Number(e.target.value))}
                className={inputClass(false)}
              >
                {REMINDER_PREFERENCES.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="rem-desc" className="block text-sm font-medium text-[#0F172A] mb-1.5">
              Description <span className="text-xs text-[#64748B] font-normal">(Optional)</span>
            </label>
            <textarea
              id="rem-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional notes, e.g., auto-debit account or billing cycle"
              className={inputClass(false)}
            />
          </div>

          <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold px-4 py-2.5 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 shadow-sm shadow-blue-600/20 transition-all cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{isEditMode ? 'Update Reminder' : 'Save Reminder'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

