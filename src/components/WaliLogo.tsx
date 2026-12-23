import React from 'react';

interface WaliLogoProps {
  size?: number;
  className?: string;
}

export const WaliLogo: React.FC<WaliLogoProps> = ({ size = 32, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="waiLogoBg" x1="0" y1="0" x2="128" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#040907" />
          <stop offset="100%" stopColor="#0a2018" />
        </linearGradient>
        <linearGradient id="waiLogoEdge" x1="20" y1="16" x2="108" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6ee7b7" />
          <stop offset="50%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>
      <rect width="128" height="128" rx="30" fill="url(#waiLogoBg)" />
      <rect
        x="4"
        y="4"
        width="120"
        height="120"
        rx="26"
        stroke="#10b981"
        strokeOpacity="0.3"
        strokeWidth="2"
      />
      <polygon
        points="64,20 100,41 100,87 64,108 28,87 28,41"
        stroke="url(#waiLogoEdge)"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <path
        d="M40 50L51 82L64 56L77 82L88 50"
        stroke="#FFFFFF"
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="64" cy="37" r="4" fill="#34d399" />
    </svg>
  );
};
