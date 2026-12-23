import React, { useState } from 'react';
import { Menu, Moon, Sun, Trash2 } from 'lucide-react';
import { MODE_LABELS } from '../data/aiFeatures';
import type {
  AssistantMode,
  LanguageOption,
  LocalAccount,
  ResponseStyle,
  UserPreferences,
} from '../types';
import { LANGUAGE_OPTIONS } from '../utils/language';

interface SettingsViewProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  preferences: UserPreferences;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onClearAllChats: () => void;
  chatCount: number;
  activeAccount: LocalAccount | null;
  onOpenAuth: () => void;
  onDeleteAccount: () => void;
  onOpenSidebar: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  theme,
  onToggleTheme,
  preferences,
  onUpdatePreferences,
  onClearAllChats,
  chatCount,
  activeAccount,
  onOpenAuth,
  onDeleteAccount,
  onOpenSidebar,
}) => {
  const [confirmClearChats, setConfirmClearChats] = useState(false);
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);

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
          Settings
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Appearance & Language */}
          <section className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-5 dark:border-neutral-800/90 dark:bg-[#0b110f] sm:p-6">
            <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
              Appearance &amp; Language
            </h2>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-neutral-900 dark:text-white">Theme</p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Switch between black emerald dark mode and clean light mode.
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-neutral-300 bg-neutral-50 px-4 text-sm font-medium text-neutral-900 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-[#101815] dark:text-white dark:hover:bg-neutral-800"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-4 w-4 text-emerald-400" />
                    <span>Light Mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4" />
                    <span>Dark Mode</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-4 dark:border-neutral-800/80">
              <div>
                <p className="text-sm font-medium text-neutral-900 dark:text-white">
                  Language &amp; Direction
                </p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Auto Detect replies in the same language with automatic RTL/LTR alignment.
                </p>
              </div>
              <select
                value={preferences.language}
                onChange={(e) =>
                  onUpdatePreferences({ language: e.target.value as LanguageOption })
                }
                className="min-h-[42px] rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-900 focus:border-emerald-500 focus:outline-none dark:border-neutral-700 dark:bg-[#101815] dark:text-white"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label} ({opt.nativeLabel})
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Chat Preferences */}
          <section className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-5 dark:border-neutral-800/90 dark:bg-[#0b110f] sm:p-6">
            <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
              Chat Preferences
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-300">
                  Response length
                </label>
                <select
                  value={preferences.responseStyle}
                  onChange={(e) =>
                    onUpdatePreferences({ responseStyle: e.target.value as ResponseStyle })
                  }
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-[#101815] dark:text-white"
                >
                  <option value="balanced">Balanced</option>
                  <option value="concise">Concise</option>
                  <option value="detailed">Detailed long-form</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-300">
                  Default assistant mode
                </label>
                <select
                  value={preferences.defaultMode}
                  onChange={(e) =>
                    onUpdatePreferences({ defaultMode: e.target.value as AssistantMode })
                  }
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-[#101815] dark:text-white"
                >
                  {(Object.keys(MODE_LABELS) as AssistantMode[]).map((k) => (
                    <option key={k} value={k}>
                      {MODE_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-300">
                Custom personal instruction (sent with every message)
              </label>
              <textarea
                rows={2}
                value={preferences.customInstruction}
                onChange={(e) => onUpdatePreferences({ customInstruction: e.target.value })}
                placeholder="e.g. Always explain technical terms with beginner examples."
                className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 focus:border-emerald-500 focus:outline-none dark:border-neutral-700 dark:bg-[#101815] dark:text-white"
              />
            </div>

            <div className="space-y-3 border-t border-neutral-100 pt-4 dark:border-neutral-800/80">
              {(
                [
                  ['enterToSend', 'Press Enter to send message (Shift+Enter for new line)'],
                  ['autoScroll', 'Auto-scroll smoothly while streaming responses'],
                  ['showFollowUps', 'Show quick follow-up suggestions after replies'],
                  ['notifyResponses', 'Browser notification when a long reply completes in background'],
                  ['saveHistoryLocally', 'Save chat history locally on this device'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex min-h-[36px] cursor-pointer items-center justify-between gap-3 text-sm text-neutral-700 dark:text-neutral-300">
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(preferences[key])}
                    onChange={(e) => {
                      if (
                        key === 'notifyResponses' &&
                        e.target.checked &&
                        typeof Notification !== 'undefined' &&
                        Notification.permission === 'default'
                      ) {
                        void Notification.requestPermission();
                      }
                      onUpdatePreferences({ [key]: e.target.checked });
                    }}
                    className="h-4 w-4 rounded border-neutral-300 text-emerald-600 accent-emerald-600"
                  />
                </label>
              ))}
            </div>
          </section>

          {/* Privacy & Account */}
          <section className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-5 dark:border-neutral-800/90 dark:bg-[#0b110f] sm:p-6">
            <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
              Privacy &amp; Account
            </h2>
            <p className="text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
              Secret AI API keys remain strictly on the server. Because cloud Firebase setup was skipped, conversations and local profiles are saved only inside this browser.
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-4 dark:border-neutral-800/80">
              <span className="text-sm text-neutral-800 dark:text-neutral-200 tabular-nums">
                Saved chats: {chatCount}
              </span>
              {!confirmClearChats ? (
                <button
                  type="button"
                  disabled={chatCount === 0}
                  onClick={() => setConfirmClearChats(true)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-rose-500/40 px-3.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-40 dark:text-rose-400 dark:hover:bg-rose-950/30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear All Chats</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClearAllChats();
                      setConfirmClearChats(false);
                    }}
                    className="min-h-[38px] rounded-xl bg-rose-600 px-3 text-xs font-semibold text-white"
                  >
                    Confirm Delete All
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearChats(false)}
                    className="min-h-[38px] rounded-xl border border-neutral-300 px-3 text-xs dark:border-neutral-700"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-4 dark:border-neutral-800/80">
              {activeAccount ? (
                <>
                  <div className="text-sm">
                    <p className="font-medium text-neutral-900 dark:text-white">{activeAccount.name}</p>
                    <p className="text-xs text-neutral-500">{activeAccount.email}</p>
                  </div>
                  {!confirmDeleteAccount ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteAccount(true)}
                      className="min-h-[40px] rounded-xl border border-rose-500/40 px-3.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
                    >
                      Delete Account
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteAccount();
                          setConfirmDeleteAccount(false);
                        }}
                        className="min-h-[38px] rounded-xl bg-rose-600 px-3 text-xs font-semibold text-white"
                      >
                        Delete Permanently
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteAccount(false)}
                        className="min-h-[38px] rounded-xl border border-neutral-300 px-3 text-xs dark:border-neutral-700"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <span className="text-sm text-neutral-600 dark:text-neutral-400">
                    Using guest session on this device
                  </span>
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="min-h-[42px] rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-500"
                  >
                    Create Local Account
                  </button>
                </>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
