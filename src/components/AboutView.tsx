import React from 'react';
import { Menu } from 'lucide-react';
import { WaliLogo } from './WaliLogo';

interface AboutViewProps {
  onOpenSidebar: () => void;
  aiConfigured: boolean | null;
  modelName: string;
}

export const AboutView: React.FC<AboutViewProps> = ({
  onOpenSidebar,
  aiConfigured,
  modelName,
}) => {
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
          About WALIULLAH AI
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="rounded-2xl border border-neutral-200 bg-white p-7 text-center dark:border-neutral-800/90 dark:bg-[#0b110f] sm:p-10">
            <WaliLogo size={76} className="mx-auto shadow-xl shadow-emerald-500/15" />
            <h2 className="mt-5 font-display text-3xl font-bold text-neutral-900 dark:text-white">
              WALIULLAH <span className="text-emerald-600 dark:text-emerald-400">AI</span>
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
              A multilingual, streaming AI assistant crafted for Pashto (پښتو), English, Urdu (اردو), and Persian/Farsi (فارسی) users across responsive web browsers and installable Android apps.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800/90 dark:bg-[#0b110f]">
              <h3 className="font-display text-sm font-semibold text-neutral-900 dark:text-white">
                Server-Side AI Engine
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                Powered by <span className="font-mono text-xs">{modelName || 'gemini-helium'}</span> through a secure backend proxy. Status:{' '}
                <strong className="text-neutral-900 dark:text-white">
                  {aiConfigured === null
                    ? 'Checking...'
                    : aiConfigured
                      ? 'Connected'
                      : 'API key missing in Secrets'}
                </strong>
              </p>
            </div>
            <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800/90 dark:bg-[#0b110f]">
              <h3 className="font-display text-sm font-semibold text-neutral-900 dark:text-white">
                Storage &amp; Privacy
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                Conversations stay on this device (local browser storage). API keys never leave the server, and requests run statelessly with <span className="font-mono text-xs">store: false</span>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
