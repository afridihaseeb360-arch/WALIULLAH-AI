import React from 'react';
import { Menu } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface HelpCenterViewProps {
  onOpenSidebar: () => void;
}

const FAQS = [
  {
    q: 'How does automatic Pashto, Urdu, Persian, and English detection work?',
    a: 'Leave the language selector in the top bar on "Auto Detect". Whenever you type in Pashto (پښتو), Urdu (اردو), Persian/Farsi (فارسی), or English, WALIULLAH AI detects the script, aligns bubbles properly (RTL or LTR), and responds in that exact same language.',
  },
  {
    q: 'How can I install WALIULLAH AI on Android or package an APK?',
    a: 'Open this site in Chrome on Android and tap "Install App" (or Chrome menu → Install app). To generate a signed Android APK/AAB for Google Play, paste your deployed HTTPS URL into pwabuilder.com → Package for Stores → Android.',
  },
  {
    q: 'Are my AI API keys exposed in the frontend or Android APK?',
    a: 'No. Every AI request goes through the backend server route (/api/chat) where GEMINI_API_KEY is read strictly from server environment secrets.',
  },
  {
    q: 'Why can I attach images and PDFs, and what about image generation?',
    a: 'Image understanding and PDF/text document analysis run live through the configured Gemini model. Image generation requires enabling a paid Gemini image model key in Settings > Secrets and is honestly marked inactive on free-tier keys.',
  },
  {
    q: 'Where is my chat history saved?',
    a: 'Because Firebase setup was skipped, conversations and local profiles stay safely inside your browser storage on this device. You can connect a Firebase project later to sync chats across phones and laptops.',
  },
];

export const HelpCenterView: React.FC<HelpCenterViewProps> = ({ onOpenSidebar }) => {
  return (
    <div className="flex h-full flex-col bg-[#f4f7f5] dark:bg-[#050807]">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-neutral-200 bg-white/85 px-4 backdrop-blur-md dark:border-neutral-800/80 dark:bg-[#050807]/85">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open sidebar"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="font-display text-sm font-semibold text-neutral-900 dark:text-white">
          Help Center
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">
                Frequently Asked Questions
              </h2>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                Quick answers on multilingual chat, attachments, privacy, and Android APK installation.
              </p>
            </div>
            <PWAInstallButton />
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => (
              <details
                key={idx}
                open={idx === 0}
                className="group rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800/90 dark:bg-[#0b110f]"
              >
                <summary className="cursor-pointer font-display text-base font-semibold text-neutral-900 marker:text-emerald-500 dark:text-white">
                  {item.q}
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
