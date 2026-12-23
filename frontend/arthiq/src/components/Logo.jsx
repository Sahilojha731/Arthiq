export default function Logo({ showTagline = false, size = 'md' }) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-xl bg-gradient-to-br from-[#2563EB] to-[#14B8A6] flex items-center justify-center shadow-sm shadow-blue-500/20`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="w-5 h-5 text-white"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3L4 20h3.5l1.6-3.5h5.8L16.5 20H20L12 3z" />
          <path d="M10.2 13.5L12 9.2l1.8 4.3h-3.6z" />
        </svg>
      </div>
      <div className="text-left">
        <span className={`${textSize} font-bold tracking-tight text-[#0F172A] block leading-none`}>
          Arth<span className="text-[#2563EB]">iq</span>
        </span>
        {showTagline && (
          <span className="text-xs text-[#64748B] mt-1 block">
            Understand your score. Build better credit.
          </span>
        )}
      </div>
    </div>
  );
}

