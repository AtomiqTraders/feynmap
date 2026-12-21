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
        className="fill-[#16221F] dark:fill-[#1C2723] stroke-[#273630]"
        strokeWidth="1"
      />
      <path
        d="M9 22L16 15.5L23 10"
        stroke="#8FA39A"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M16 15.5L23 21.5"
        stroke="#52635E"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="2.5 2.5"
      />
      <circle cx="9" cy="22" r="3.6" fill="#E05A2B" />
      <circle cx="16" cy="15.5" r="3.1" fill="#EDF2EF" />
      <circle cx="23" cy="10" r="3.1" fill="#4ADE80" />
      <circle cx="23" cy="21.5" r="2.6" fill="#8FA39A" />
    </svg>
  );
}
