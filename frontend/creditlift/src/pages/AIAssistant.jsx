import { useEffect, useRef, useState } from 'react';
import { Bot, Info, RotateCcw, Send, Sparkles, User } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Navbar from '../components/Navbar';

const SUGGESTED_QUESTIONS = [
  'How can I improve my credit score?',
  'Why is my credit utilization high?',
  'What happens if I miss an EMI?',
  'How much should I repay to bring utilization below 30%?',
  'Explain my credit profile in simple terms.',
  'How can I manage my existing debt?',
];

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hi! I'm CreditLift AI, your personal credit education assistant. Ask me anything about your credit profile, credit utilization, EMIs, or repayment strategies.",
};

export default function AIAssistant() {
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);
  const nextIdRef = useRef(1);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const sendMessage = async (textToSend) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    setError('');
    nextIdRef.current += 1;
    const userMessage = {
      id: `user-${nextIdRef.current}`,
      role: 'user',
      content: trimmed,
    };

    const historyToSend = messages
      .filter((m) => m.id !== 'welcome')
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const { data } = await api.post('/ai/chat', {
        message: trimmed,
        history: historyToSend,
      });

      nextIdRef.current += 1;
      const aiMessage = {
        id: `ai-${nextIdRef.current}`,
        role: 'assistant',
        content: data.reply,
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      const errMsg =
        err.response?.data?.message ||
        'Unable to reach CreditLift AI right now. Please try again.';
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleNewChat = () => {
    setMessages([WELCOME_MESSAGE]);
    setError('');
    setInput('');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-100 px-3 py-1 text-xs font-semibold text-[#2563EB] mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Powered by Google Gemini
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
              CreditLift AI Assistant
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              Your personal guide to better credit health.
            </p>
          </div>

          <button
            type="button"
            onClick={handleNewChat}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold px-4 py-2.5 shadow-xs transition-colors cursor-pointer shrink-0 disabled:opacity-60"
          >
            <RotateCcw className="w-4 h-4 text-[#2563EB]" />
            <span>New Chat</span>
          </button>
        </div>

        {/* Educational Disclaimer */}
        <div className="rounded-xl bg-blue-50/70 border border-blue-100 px-4 py-2.5 flex items-start gap-2.5 text-xs text-[#475569]">
          <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            CreditLift AI provides educational guidance based on your saved profile. Never share
            passwords, OTPs, CVVs, or full card numbers.
          </p>
        </div>

        {/* Chat Container */}
        <section className="flex-1 bg-white rounded-2xl border border-[#E2E8F0] shadow-sm shadow-slate-200/50 flex flex-col min-h-[480px] max-h-[68vh] overflow-hidden">
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#F8FAFC]/50">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#14B8A6] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? 'bg-[#2563EB] text-white rounded-tr-sm shadow-sm shadow-blue-600/15'
                        : 'bg-white text-[#0F172A] border border-[#E2E8F0] rounded-tl-sm shadow-xs'
                    }`}
                  >
                    {msg.content}
                  </div>

                  {isUser && (
                    <div className="h-8 w-8 rounded-xl bg-slate-200 text-[#0F172A] flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#14B8A6] text-white flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-white border border-[#E2E8F0] rounded-2xl rounded-tl-sm px-4 py-3 text-sm text-[#64748B] flex items-center gap-2 shadow-xs">
                  <span className="h-3.5 w-3.5 rounded-full border-2 border-[#E2E8F0] border-t-[#2563EB] animate-spin" />
                  <span>CreditLift AI is thinking...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Error Banner */}
          {error && (
            <div
              role="alert"
              className="px-4 py-2.5 bg-red-50 border-t border-red-200 text-xs text-[#EF4444]"
            >
              {error}
            </div>
          )}

          {/* Suggested Questions */}
          <div className="px-4 py-3 border-t border-[#E2E8F0] bg-white">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-2">
              Suggested Questions
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isLoading}
                  onClick={() => sendMessage(q)}
                  className="text-xs rounded-full border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-blue-50 hover:border-blue-200 hover:text-[#2563EB] text-[#475569] px-3 py-1.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-3 sm:p-4 border-t border-[#E2E8F0] bg-white flex items-end gap-2.5"
          >
            <textarea
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              maxLength={1000}
              placeholder="Ask a question about your credit health..."
              className="flex-1 resize-none rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/15 max-h-32"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold px-4 py-2.5 shadow-sm shadow-blue-600/20 transition-all cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
