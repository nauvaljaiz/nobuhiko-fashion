import React from 'react';

export function SakuraBlossomIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M16 4.5C17.8 7.5 18.6 10.6 16 14.2C13.4 10.6 14.2 7.5 16 4.5Z"
        fill="currentColor"
        fillOpacity="0.82"
      />
      <path
        d="M26.9 12.4C24.5 15 21.8 16.7 17.5 15.6C20.1 12 23.3 11.7 26.9 12.4Z"
        fill="currentColor"
        fillOpacity="0.72"
      />
      <path
        d="M22.8 25.3C19.5 24 17.1 21.8 16.9 17.4C21.1 18.8 22.3 21.7 22.8 25.3Z"
        fill="currentColor"
        fillOpacity="0.78"
      />
      <path
        d="M9.2 25.3C9.7 21.7 10.9 18.8 15.1 17.4C14.9 21.8 12.5 24 9.2 25.3Z"
        fill="currentColor"
        fillOpacity="0.72"
      />
      <path
        d="M5.1 12.4C8.7 11.7 11.9 12 14.5 15.6C10.2 16.7 7.5 15 5.1 12.4Z"
        fill="currentColor"
        fillOpacity="0.82"
      />
      <circle cx="16" cy="15.8" r="2.1" fill="#F6D5A7" />
    </svg>
  );
}

export function SakuraBranchDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 text-[#D86B86]/65 ${className}`} aria-hidden="true">
      <span className="h-px w-16 sm:w-28 bg-gradient-to-r from-transparent to-[#E9C9D2]" />
      <SakuraBlossomIcon className="w-5 h-5" />
      <span className="h-px w-16 sm:w-28 bg-gradient-to-l from-transparent to-[#E9C9D2]" />
    </div>
  );
}

export function FloatingSakuraAccents() {
  const petals = [
    { left: '8%', top: '12%', delay: '0s', size: 'w-3.5 h-3.5' },
    { left: '42%', top: '8%', delay: '2.6s', size: 'w-3 h-3' },
    { left: '88%', top: '16%', delay: '4.8s', size: 'w-4 h-4' },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {petals.map((petal, idx) => (
        <svg
          key={idx}
          viewBox="0 0 24 24"
          fill="none"
          style={{ left: petal.left, top: petal.top, animationDelay: petal.delay }}
          className={`absolute ${petal.size} text-[#E8A3B5] animate-sakura-petal`}
        >
          <path
            d="M12 2C15.5 5.5 18 10.5 15.8 16.2C14.8 18.7 13.1 20.5 12 21.5C10.9 20.5 9.2 18.7 8.2 16.2C6 10.5 8.5 5.5 12 2Z"
            fill="currentColor"
            fillOpacity="0.55"
          />
        </svg>
      ))}
    </div>
  );
}
