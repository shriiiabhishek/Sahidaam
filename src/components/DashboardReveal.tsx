import { useEffect } from 'react';
import type { Language } from '../types';

interface DashboardRevealProps {
  userName: string;
  lang: Language;
  onComplete: () => void;
}

export function DashboardReveal({ userName, lang, onComplete }: DashboardRevealProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onComplete();
    }, 1820);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  const firstName = userName.trim().split(/\s+/)[0] || (lang === 'hi' ? 'दोस्त' : 'there');

  return (
    <div
      className="fixed inset-0 z-[100] pointer-events-none overflow-hidden"
      aria-live="polite"
      aria-label={lang === 'hi' ? 'डैशबोर्ड खुल रहा है' : 'Opening dashboard'}
    >
      {/* Top Curtain Shutter */}
      <div className="sd-reveal-top absolute inset-x-0 top-0 h-1/2 bg-[#0A2620] sd-dot-grid" />
      {/* Bottom Curtain Shutter */}
      <div className="sd-reveal-bottom absolute inset-x-0 bottom-0 h-1/2 bg-[#0D332B] sd-dot-grid" />

      {/* Center Animated Emblem & Greeting */}
      <div className="sd-reveal-center absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-2xl mb-5">
          <svg
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-12 h-12"
            aria-hidden="true"
          >
            <rect width="36" height="36" rx="8" fill="#0F6B4F" />
            <path
              d="M18 8V26M12 26H24"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <g className="sd-scale-beam">
              <path
                d="M9 13.5H27"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M10.5 13.5L7.5 20H13.5L10.5 13.5Z"
                stroke="#FFFFFF"
                strokeWidth="1.75"
                strokeLinejoin="round"
              />
              <path
                d="M25.5 13.5L22.5 20H28.5L25.5 13.5Z"
                stroke="#A7F3D0"
                strokeWidth="1.75"
                strokeLinejoin="round"
              />
            </g>
            <circle cx="18" cy="8.5" r="1.5" fill="#A7F3D0" />
          </svg>
        </div>

        <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white">
          {lang === 'hi' ? 'सहीदाम' : 'SahiDaam'}
        </h2>
        <p className="mt-2 text-sm text-emerald-100/85">
          {lang === 'hi'
            ? `नमस्ते, ${firstName} — आपका डैशबोर्ड तैयार है`
            : `Welcome back, ${firstName}`}
        </p>

        <div className="mt-6 w-48 h-1 rounded-full bg-white/15 overflow-hidden">
          <div className="sd-reveal-progress h-full w-full rounded-full bg-gradient-to-r from-emerald-300 via-white to-teal-200" />
        </div>
      </div>
    </div>
  );
}
