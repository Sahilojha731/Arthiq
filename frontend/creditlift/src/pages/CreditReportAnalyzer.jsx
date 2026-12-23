import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Eye,
  FileSearch,
  FileText,
  Info,
  Lock,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Navbar from '../components/Navbar';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

const SEVERITY_BADGES = {
  High: 'bg-red-50 text-[#EF4444] border-red-200',
  Medium: 'bg-amber-50 text-[#D97706] border-amber-200',
  Low: 'bg-blue-50 text-[#2563EB] border-blue-200',
  Informational: 'bg-slate-100 text-[#475569] border-[#E2E8F0]',
};

const LOADING_MESSAGES = [
  'Uploading your report...',
  'Extracting report information...',
  'Analyzing credit accounts...',
  'Preparing your findings...',
];

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(dateVal) {
  if (!dateVal) return 'Not specified';
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return String(dateVal);
  return d.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function CreditReportAnalyzer() {
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingStageIndex, setLoadingStageIndex] = useState(0);
  const [analyzeError, setAnalyzeError] = useState('');

  const [currentAnalysis, setCurrentAnalysis] = useState(null);
  const [expandedFindings, setExpandedFindings] = useState({});

  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [busyHistoryId, setBusyHistoryId] = useState(null);

  // Dispute Letter Modal state
  const [disputeModalOpen, setDisputeModalOpen] = useState(false);
  const [disputeDraft, setDisputeDraft] = useState('');
  const [generatingDisputeId, setGeneratingDisputeId] = useState(null);

  const fetchHistory = useCallback(async () => {
    try {
      const { data } = await api.get('/credit-report/history');
      setHistory(data.history || []);
    } catch {
      // Non-blocking
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get('/credit-report/history')
      .then(({ data }) => {
        if (active) setHistory(data.history || []);
      })
      .catch(() => {
        // Non-blocking
      })
      .finally(() => {
        if (active) setLoadingHistory(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Cycle loading messages while backend is processing
  useEffect(() => {
    if (!isAnalyzing) return undefined;
    const interval = setInterval(() => {
      setLoadingStageIndex((prev) => (prev < LOADING_MESSAGES.length - 1 ? prev + 1 : prev));
    }, 2200);
    return () => clearInterval(interval);
  }, [isAnalyzing]);

  const validateAndSetFile = (file) => {
    if (!file) return;
    setAnalyzeError('');

    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setAnalyzeError('Only PDF files (.pdf) are supported.');
      return;
    }

    if (file.size === 0) {
      setAnalyzeError('The selected PDF file is empty.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setAnalyzeError('File size exceeds the 10 MB limit. Please select a smaller PDF.');
      return;
    }

    setSelectedFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    validateAndSetFile(file);
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setUploadProgress(0);
    setAnalyzeError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile || isAnalyzing) return;

    setAnalyzeError('');
    setIsAnalyzing(true);
    setUploadProgress(0);
    setLoadingStageIndex(0);

    try {
      const formData = new FormData();
      formData.append('report', selectedFile);

      const { data } = await api.post('/credit-report/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 60000,
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(pct);
          }
        },
      });

      setCurrentAnalysis(data.analysis);
      setExpandedFindings({});
      toast.success('Credit report analyzed successfully!');
      handleClearFile();
      fetchHistory();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Unable to analyze your credit report right now. Please try again.';
      setAnalyzeError(msg);
      toast.error(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleViewHistoryItem = async (id) => {
    setBusyHistoryId(id);
    try {
      const { data } = await api.get(`/credit-report/${id}`);
      setCurrentAnalysis(data.analysis);
      setExpandedFindings({});
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to load analysis.');
    } finally {
      setBusyHistoryId(null);
    }
  };

  const handleDeleteHistoryItem = async (id) => {
    setBusyHistoryId(id);
    try {
      await api.delete(`/credit-report/${id}`);
      setHistory((prev) => prev.filter((item) => item._id !== id));
      if (currentAnalysis?._id === id) {
        setCurrentAnalysis(null);
      }
      toast.success('Analysis deleted.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to delete analysis.');
    } finally {
      setBusyHistoryId(null);
    }
  };

  const toggleFinding = (findingId) => {
    setExpandedFindings((prev) => ({
      ...prev,
      [findingId]: !prev[findingId],
    }));
  };

  const handleGenerateDisputeLetter = async (findingId) => {
    if (!currentAnalysis?._id || generatingDisputeId) return;
    setGeneratingDisputeId(findingId);
    try {
      const { data } = await api.post(
        `/credit-report/${currentAnalysis._id}/dispute-letter`,
        { findingId },
        { timeout: 45000 }
      );
      setDisputeDraft(data.draft);
      setDisputeModalOpen(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to generate dispute letter.');
    } finally {
      setGeneratingDisputeId(null);
    }
  };

  const handleCopyDraft = async () => {
    try {
      await navigator.clipboard.writeText(disputeDraft);
      toast.success('Dispute letter copied to clipboard.');
    } catch {
      toast.error('Unable to copy text. Please select and copy manually.');
    }
  };

  const handleDownloadPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const margin = 48;
    const maxWidth = doc.internal.pageSize.getWidth() - margin * 2;
    const lines = doc.splitTextToSize(disputeDraft, maxWidth);

    let y = 56;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);

    for (const line of lines) {
      if (y > doc.internal.pageSize.getHeight() - 56) {
        doc.addPage();
        y = 56;
      }
      doc.text(line, margin, y);
      y += 16;
    }

    doc.save('creditlift-dispute-letter-draft.pdf');
    toast.success('Dispute letter downloaded as PDF.');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Section A: Page Header */}
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-100 px-3 py-1 text-xs font-semibold text-[#2563EB] mb-3">
            <FileSearch className="w-3.5 h-3.5" />
            AI-Powered Report Review
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            AI Credit Report Analyzer
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Find potential inaccuracies in your credit report and understand what needs attention.
          </p>
        </div>

        {/* Section B: Upload Section */}
        <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-6 sm:p-8 space-y-5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-colors ${
              isDragging
                ? 'border-[#2563EB] bg-blue-50/50'
                : 'border-[#E2E8F0] bg-[#F8FAFC]'
            }`}
          >
            <div className="mx-auto h-12 w-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-3">
              <UploadCloud className="w-6 h-6 text-[#2563EB]" />
            </div>
            <p className="text-sm font-semibold text-[#0F172A]">
              Drag and drop your credit report PDF here
            </p>
            <p className="text-xs text-[#64748B] mt-1">
              Supports text-based PDF files up to 10 MB
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={(e) => validateAndSetFile(e.target.files?.[0])}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isAnalyzing}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold px-4 py-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              Browse Files
            </button>
          </div>

          {selectedFile && (
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <FileText className="w-5 h-5 text-[#2563EB] shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0F172A] truncate">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-[#64748B]">{formatBytes(selectedFile.size)}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleClearFile}
                  disabled={isAnalyzing}
                  className="rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-semibold text-[#64748B] px-3 py-2 cursor-pointer disabled:opacity-60"
                >
                  Clear File
                </button>
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold px-4 py-2 shadow-sm shadow-blue-600/20 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isAnalyzing ? 'Analyzing...' : 'Analyze Report'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Section C: Analysis Loading State */}
          {isAnalyzing && (
            <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#2563EB]">
                <span className="inline-flex items-center gap-2">
                  <span className="h-3.5 w-3.5 rounded-full border-2 border-blue-200 border-t-[#2563EB] animate-spin" />
                  {LOADING_MESSAGES[loadingStageIndex]}
                </span>
                <span>{uploadProgress}% uploaded</span>
              </div>
              <div className="h-2 w-full rounded-full bg-blue-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {analyzeError && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-[#EF4444] flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{analyzeError}</span>
            </div>
          )}

          {/* Privacy Notice */}
          <div className="rounded-xl bg-teal-50/60 border border-teal-200/70 px-4 py-3 flex items-start gap-2.5 text-xs text-[#475569]">
            <Lock className="w-4 h-4 text-[#14B8A6] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="text-[#0F172A]">Privacy &amp; AI Processing:</strong> Your PDF is
              processed in memory and immediately discarded—never stored permanently. Sensitive
              identifiers (PAN, full account numbers, emails, and phone numbers) are masked before
              analysis by Google Gemini.
            </p>
          </div>
        </section>

        {/* Section D, E, F: Results Dashboard */}
        {currentAnalysis && (
          <section className="space-y-5">
            <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">Report Analysis Summary</h2>
                <p className="mt-1 text-sm text-[#475569] leading-relaxed">
                  {currentAnalysis.overallSummary}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                  <p className="text-[11px] font-medium text-[#64748B]">Bureau</p>
                  <p className="mt-1 text-sm font-bold text-[#0F172A]">
                    {currentAnalysis.bureau || 'Not specified'}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                  <p className="text-[11px] font-medium text-[#64748B]">Reported Score</p>
                  <p className="mt-1 text-sm font-bold text-[#0F172A]">
                    {currentAnalysis.reportedScore ?? 'Not available'}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                  <p className="text-[11px] font-medium text-[#64748B]">Report Date</p>
                  <p className="mt-1 text-sm font-bold text-[#0F172A]">
                    {currentAnalysis.reportDate || 'Not specified'}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                  <p className="text-[11px] font-medium text-[#64748B]">Total Accounts</p>
                  <p className="mt-1 text-sm font-bold text-[#0F172A]">
                    {currentAnalysis.totalAccounts ?? 0}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 col-span-2 sm:col-span-1">
                  <p className="text-[11px] font-medium text-[#64748B]">Potential Findings</p>
                  <p className="mt-1 text-sm font-bold text-[#2563EB]">
                    {currentAnalysis.findings?.length ?? 0}
                  </p>
                </div>
              </div>
            </div>

            {/* Findings List */}
            <div className="space-y-3">
              <h3 className="text-base font-bold text-[#0F172A]">
                Potential Findings ({currentAnalysis.findings?.length ?? 0})
              </h3>

              {!currentAnalysis.findings || currentAnalysis.findings.length === 0 ? (
                <div className="bg-white rounded-2xl border border-green-200 p-6 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      No obvious inconsistencies detected
                    </p>
                    <p className="text-xs text-[#64748B] mt-1">
                      While no potential issues were flagged from the extracted text, this does not
                      guarantee the report is completely error-free.
                    </p>
                  </div>
                </div>
              ) : (
                currentAnalysis.findings.map((finding) => {
                  const isExpanded = Boolean(expandedFindings[finding._id]);
                  const sevStyle =
                    SEVERITY_BADGES[finding.severity] || SEVERITY_BADGES.Informational;

                  return (
                    <article
                      key={finding._id}
                      className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => toggleFinding(finding._id)}
                        className="w-full text-left p-5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer"
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${sevStyle}`}
                            >
                              {finding.severity} Severity
                            </span>
                            <span className="inline-flex items-center rounded-full bg-slate-100 border border-[#E2E8F0] px-2.5 py-0.5 text-xs font-medium text-[#475569]">
                              {finding.category}
                            </span>
                            <span className="text-xs text-[#64748B]">
                              Confidence: <strong className="text-[#0F172A]">{finding.confidence}</strong>
                            </span>
                          </div>
                          <h4 className="text-base font-bold text-[#0F172A]">{finding.title}</h4>
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5 text-[#64748B] shrink-0" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-[#64748B] shrink-0" />
                        )}
                      </button>

                      {isExpanded && (
                        <div className="px-5 pb-5 pt-2 border-t border-[#E2E8F0] space-y-3 text-sm">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                              Explanation
                            </p>
                            <p className="mt-1 text-[#0F172A]">{finding.description}</p>
                          </div>

                          {finding.evidence && (
                            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3">
                              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                                Extracted Evidence
                              </p>
                              <p className="mt-1 text-xs text-[#475569] font-mono whitespace-pre-wrap">
                                {finding.evidence}
                              </p>
                            </div>
                          )}

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                              Why It Matters
                            </p>
                            <p className="mt-1 text-[#475569]">{finding.whyItMatters}</p>
                          </div>

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                              Recommended Next Step
                            </p>
                            <p className="mt-1 text-[#0F172A]">{finding.recommendedAction}</p>
                          </div>

                          <div className="pt-2">
                            <button
                              type="button"
                              onClick={() => handleGenerateDisputeLetter(finding._id)}
                              disabled={generatingDisputeId === finding._id}
                              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold px-4 py-2.5 shadow-sm shadow-blue-600/20 cursor-pointer"
                            >
                              <FileText className="w-4 h-4" />
                              <span>
                                {generatingDisputeId === finding._id
                                  ? 'Generating Draft...'
                                  : 'Generate Dispute Letter'}
                              </span>
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </div>

            {/* Section E & F: Positive Observations & Limitations */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentAnalysis.positiveObservations?.length > 0 && (
                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-2.5">
                  <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                    Positive Observations
                  </h3>
                  <ul className="space-y-1.5 text-xs text-[#475569]">
                    {currentAnalysis.positiveObservations.map((obs, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A] mt-1.5 shrink-0" />
                        <span>{obs}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {currentAnalysis.limitations?.length > 0 && (
                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-2.5">
                  <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                    <Info className="w-4 h-4 text-[#2563EB]" />
                    Analysis Limitations
                  </h3>
                  <ul className="space-y-1.5 text-xs text-[#475569]">
                    {currentAnalysis.limitations.map((lim, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#64748B] mt-1.5 shrink-0" />
                        <span>{lim}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Section G: Analysis History */}
        <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-bold text-[#0F172A]">Analysis History</h2>

          {loadingHistory ? (
            <p className="text-sm text-[#64748B]">Loading previous analyses...</p>
          ) : history.length === 0 ? (
            <p className="text-sm text-[#64748B]">
              No previous credit report analyses yet. Upload a PDF above to get started.
            </p>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {history.map((item) => (
                <div
                  key={item._id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {item.bureau || 'Credit Report'} • {item.findingsCount} potential{' '}
                      {item.findingsCount === 1 ? 'finding' : 'findings'}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      Report Date: {item.reportDate || 'Not specified'} • Analyzed{' '}
                      {formatDate(item.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleViewHistoryItem(item._id)}
                      disabled={busyHistoryId === item._id}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] px-3 py-2 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#2563EB]" />
                      <span>View Report</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteHistoryItem(item._id)}
                      disabled={busyHistoryId === item._id}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-red-50 hover:border-red-200 text-xs font-semibold text-[#EF4444] px-3 py-2 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Dispute Letter Draft Modal */}
      {disputeModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-[1px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dispute-modal-title"
        >
          <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <div>
                <h2 id="dispute-modal-title" className="text-lg font-bold text-[#0F172A]">
                  AI Dispute Letter Draft
                </h2>
                <p className="text-xs font-semibold text-[#D97706] mt-0.5">
                  AI-GENERATED DRAFT – REVIEW AND VERIFY BEFORE SUBMISSION.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDisputeModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 flex-1 overflow-y-auto">
              <textarea
                rows={14}
                value={disputeDraft}
                onChange={(e) => setDisputeDraft(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white p-4 text-sm text-[#0F172A] font-mono leading-relaxed focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/15"
              />
            </div>

            <div className="px-6 py-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleCopyDraft}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-[#0F172A] px-4 py-2 cursor-pointer"
              >
                <Copy className="w-4 h-4 text-[#2563EB]" />
                <span>Copy</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 shadow-sm shadow-blue-600/20 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download as PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
