import React, { useEffect, useState } from 'react';
import { WaliLogo } from './WaliLogo';

interface SplashScreenProps {
  onDone: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onDone }) => {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setFading(true), 780);
    const endTimer = window.setTimeout(onDone, 1080);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(endTimer);
    };
  }, [onDone]);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050807] transition-opacity duration-300 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      aria-label="Loading WALIULLAH AI"
    >
      <div className="relative flex items-center justify-center">
        <div
          aria-hidden="true"
          className="animate-wai-ring absolute h-28 w-28 rounded-[34px] border border-emerald-400/50"
        />
        <WaliLogo size={84} className="animate-wai-logo shadow-2xl shadow-emerald-500/20" />
      </div>
      <p className="mt-5 font-display text-xl font-bold tracking-[0.18em] text-white">
        WALIULLAH <span className="text-emerald-400">AI</span>
      </p>
      <p className="mt-1.5 text-xs text-neutral-400">
        Pashto · English · Urdu · Persian
      </p>
    </div>
  );
};
