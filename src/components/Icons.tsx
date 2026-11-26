import React from 'react';

export function StatusBar() {
  return (
    <div
      className="flex h-[44px] w-full shrink-0 items-center justify-between px-[26px] select-none"
      aria-hidden="true"
    >
      <span className="text-[15.5px] font-semibold tracking-[-0.02em] text-black">
        9:41
      </span>
      <div className="flex items-center gap-[6px]">
        {/* Cellular Signal Bars */}
        <svg
          width="18"
          height="12"
          viewBox="0 0 18 12"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="0.5" y="7.5" width="3" height="4.5" rx="1" fill="#000000" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="#000000" />
          <rect x="9.5" y="3" width="3" height="9" rx="1" fill="#000000" />
          <rect x="14" y="0.5" width="3" height="11.5" rx="1" fill="#000000" />
        </svg>

        {/* Wi-Fi Icon */}
        <svg
          width="16"
          height="12"
          viewBox="0 0 16 12"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="8" cy="10.4" r="1.45" fill="#000000" />
          <path
            d="M5.1 7.8C5.9 7.05 6.9 6.65 8 6.65C9.1 6.65 10.1 7.05 10.9 7.8"
            stroke="#000000"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M2.6 5.25C4.05 3.9 5.95 3.15 8 3.15C10.05 3.15 11.95 3.9 13.4 5.25"
            stroke="#000000"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M0.9 2.7C2.85 1.1 5.3 0.2 8 0.2C10.7 0.2 13.15 1.1 15.1 2.7"
            stroke="#000000"
            strokeWidth="1.55"
            strokeLinecap="round"
          />
        </svg>

        {/* Battery Icon */}
        <svg
          width="26"
          height="13"
          viewBox="0 0 26 13"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="0.75"
            y="1"
            width="21.5"
            height="11"
            rx="3.2"
            stroke="#000000"
            strokeOpacity="0.4"
            strokeWidth="1.2"
          />
          <rect x="2.6" y="2.8" width="17.8" height="7.4" rx="1.6" fill="#000000" />
          <path
            d="M23.6 4.6V8.4C24.4 8.05 24.9 7.33 24.9 6.5C24.9 5.67 24.4 4.95 23.6 4.6Z"
            fill="#000000"
            fillOpacity="0.45"
          />
        </svg>
      </div>
    </div>
  );
}

export function SaathiLogo({
  compact = false,
  brandName = 'Saathi',
}: {
  compact?: boolean;
  brandName?: string;
}) {
  return (
    <div className="inline-flex items-center gap-[7px] select-none">
      <span
        className={`saathi-wordmark font-bold leading-[1.15] tracking-[-0.025em] ${
          compact ? 'text-[23px]' : 'text-[31px]'
        }`}
      >
        {brandName}
      </span>
      <svg
        width={compact ? '24' : '31'}
        height={compact ? '23' : '30'}
        viewBox="0 0 32 31"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 -mt-[2px]"
      >
        <defs>
          <linearGradient id="saathiSparkleMain" x1="2" y1="16" x2="27" y2="16" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D70577" />
            <stop offset="48%" stopColor="#F16213" />
            <stop offset="100%" stopColor="#C80632" />
          </linearGradient>
          <linearGradient id="saathiSparkleSmall" x1="22" y1="2" x2="31" y2="11" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9B116E" />
            <stop offset="100%" stopColor="#5B1B72" />
          </linearGradient>
        </defs>
        {/* Main rounded 4-point sparkle */}
        <path
          d="M14.2 5.4C14.7 3.8 16.5 3.8 17 5.4L18.5 10.6C19 12.2 20.3 13.5 21.9 14L26.2 15.3C27.8 15.8 27.8 17.6 26.2 18.1L21.9 19.4C20.3 19.9 19 21.2 18.5 22.8L17 28C16.5 29.6 14.7 29.6 14.2 28L12.7 22.8C12.2 21.2 10.9 19.9 9.3 19.4L4.2 18.1C2.6 17.6 2.6 15.8 4.2 15.3L9.3 14C10.9 13.5 12.2 12.2 12.7 10.6L14.2 5.4Z"
          fill="url(#saathiSparkleMain)"
        />
        {/* Upper-right smaller sparkle */}
        <path
          d="M26.2 1.8C26.5 1 27.3 1 27.6 1.8L28.2 3.7C28.4 4.3 28.9 4.8 29.5 5L31.2 5.5C32 5.8 32 6.6 31.2 6.9L29.5 7.4C28.9 7.6 28.4 8.1 28.2 8.7L27.6 10.4C27.3 11.2 26.5 11.2 26.2 10.4L25.6 8.7C25.4 8.1 24.9 7.6 24.3 7.4L22.6 6.9C21.8 6.6 21.8 5.8 22.6 5.5L24.3 5C24.9 4.8 25.4 4.3 25.6 3.7L26.2 1.8Z"
          fill="url(#saathiSparkleSmall)"
        />
      </svg>
    </div>
  );
}

export function TranslateIcon({ className = 'w-[19px] h-[19px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 22 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Capital A (top-left) */}
      <path
        d="M3.2 11.2L6.2 3.6H7.2L10.2 11.2M4.3 8.8H9.1"
        stroke="#1F1E22"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Top-right curved swap arrow */}
      <path
        d="M12.2 5.4C14 5.4 15.6 6.4 16.3 8"
        stroke="#1F1E22"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M14.6 7.9L16.5 8.3L16.8 6.4"
        stroke="#1F1E22"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Bottom-left curved swap arrow */}
      <path
        d="M9.6 16.9C7.8 16.9 6.2 15.9 5.5 14.3"
        stroke="#1F1E22"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M7.2 14.4L5.3 14L5 15.9"
        stroke="#1F1E22"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Devanagari अ (bottom-right) */}
      <text
        x="11.2"
        y="18.2"
        fill="#1F1E22"
        fontSize="10.2"
        fontWeight="700"
        fontFamily="'Noto Sans Devanagari', sans-serif"
      >
        अ
      </text>
    </svg>
  );
}

export function ChevronsUpDownIcon({ className = 'w-[14px] h-[14px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M5 6.2L8 3.2L11 6.2"
        stroke="#201E22"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 9.8L8 12.8L11 9.8"
        stroke="#201E22"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function VerifiedSealIcon({ className = 'w-[19px] h-[19px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
        stroke="#231C26"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m9.2 12.1 2 2 3.8-4"
        stroke="#231C26"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PlanBadgeIcon({ className = 'w-[14px] h-[14px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2.2"
        y="3"
        width="4.2"
        height="4.2"
        rx="0.9"
        stroke="#6929C4"
        strokeWidth="1.5"
      />
      <path
        d="M9 5.1H15.6"
        stroke="#6929C4"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M2.2 12.6L3.9 14.3L6.9 11"
        stroke="#6929C4"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 12.8H15.6"
        stroke="#6929C4"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CreateBadgeIcon({ className = 'w-[13.5px] h-[13.5px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12.6 2.8L15.2 5.4L6.2 14.4L2.8 15.2L3.6 11.8L12.6 2.8Z"
        stroke="#6929C4"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.8 4.6L13.4 7.2"
        stroke="#6929C4"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ExplainBadgeIcon({ className = 'w-[15px] h-[15px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M10 4.5C7.8 4.5 6 6.3 6 8.5C6 9.9 6.7 11.1 7.8 11.8C8.2 12.1 8.4 12.5 8.4 13V13.8H11.6V13C11.6 12.5 11.8 12.1 12.2 11.8C13.3 11.1 14 9.9 14 8.5C14 6.3 12.2 4.5 10 4.5Z"
        stroke="#6929C4"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M8.5 16.2H11.5" stroke="#6929C4" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M10 1.6V2.6" stroke="#6929C4" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M16.8 8.5H17.8" stroke="#6929C4" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M2.2 8.5H3.2" stroke="#6929C4" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M14.8 3.7L15.5 3" stroke="#6929C4" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M5.2 3.7L4.5 3" stroke="#6929C4" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function ChatPromptIcon({ className = 'w-[22px] h-[22px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M4.5 5.5C4.5 4.4 5.4 3.5 6.5 3.5H17.5C18.6 3.5 19.5 4.4 19.5 5.5V14.5C19.5 15.6 18.6 16.5 17.5 16.5H8.6L4.5 20V5.5Z"
        stroke="#6929C4"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function InfoSealIcon({ className = 'w-[18px] h-[18px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
        stroke="#2B64E8"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 16v-4.2" stroke="#2B64E8" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="8.2" r="1" fill="#2B64E8" />
    </svg>
  );
}

export function ShikshagrahaPoweredBy() {
  return (
    <div className="mt-[3px] flex items-center gap-[5px] select-none">
      <span className="text-[10.5px] font-normal text-[#73707A]">Powered by</span>
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="12" cy="12" r="10" stroke="#7E3AF2" strokeWidth="1.6" strokeDasharray="3 2" />
        <path d="M12 4.5C15.5 7 15.5 17 12 19.5" stroke="#D60E72" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M12 4.5C8.5 7 8.5 17 12 19.5" stroke="#F36E10" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M4.5 12H19.5" stroke="#4F46E5" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <span className="text-[10.5px] font-semibold tracking-[-0.01em] text-[#4C1D95]">
        shikshagraha
      </span>
    </div>
  );
}
