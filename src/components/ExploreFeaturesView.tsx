import React from 'react';
import { ArrowRight, Menu } from 'lucide-react';
import { AI_FEATURES } from '../data/aiFeatures';
import type { AssistantMode } from '../types';

interface ExploreFeaturesViewProps {
  onOpenSidebar: () => void;
  onLaunchFeature: (mode: AssistantMode, prompt: string) => void;
}

export const ExploreFeaturesView: React.FC<ExploreFeaturesViewProps> = ({
  onOpenSidebar,
  onLaunchFeature,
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
          Explore AI Features
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-neutral-900 dark:text-white sm:text-3xl">
              Specialized Assistants &amp; Tools
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-neutral-600 dark:text-neutral-400">
              Select any capability below to start a real conversation configured for writing, programming, translation, tutoring, math, or file analysis.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {AI_FEATURES.map((feat) => (
              <article
                key={feat.id}
                className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800/90 dark:bg-[#0b110f]"
              >
                <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  {feat.category} · {feat.supported ? 'Active' : 'Needs paid model key'}
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold text-neutral-900 dark:text-white">
                  {feat.title}
                </h3>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {feat.description}
                </p>

                {feat.supported ? (
                  <button
                    type="button"
                    onClick={() => onLaunchFeature(feat.mode, feat.samplePrompt)}
                    className="mt-4 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
                  >
                    <span>Try in Chat</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <p className="mt-4 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-xs leading-relaxed text-neutral-600 dark:border-neutral-800 dark:bg-[#0e1512] dark:text-neutral-400">
                    {feat.statusNote}
                  </p>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
