import React from "react";

export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        width="32"
        height="32"
        rx="8"
        className="fill-[#12151C] dark:fill-[#1B2130] stroke-[#252D3F]"
        strokeWidth="1"
      />
      <path
        d="M9 22L16 15.5L23 10"
        stroke="#3B82F6"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M16 15.5L23 21.5"
        stroke="#64748B"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="2.5 2.5"
      />
      <circle cx="9" cy="22" r="3.6" fill="#EF4444" />
      <circle cx="16" cy="15.5" r="3.2" fill="#F59E0B" />
      <circle cx="23" cy="10" r="3.2" fill="#3B82F6" />
      <circle cx="23" cy="21.5" r="2.6" fill="#10B981" />
    </svg>
  );
}
