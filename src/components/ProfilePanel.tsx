import React, { useState } from 'react';
import { LogOut, Menu, Settings } from 'lucide-react';
import type { LocalAccount } from '../types';

interface ProfilePanelProps {
  account: LocalAccount | null;
  chatCount: number;
  messageCount: number;
  onUpdateProfile: (patch: { name?: string; bio?: string }) => void;
  onSignOut: () => void;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
  onOpenSidebar: () => void;
}

export const ProfilePanel: React.FC<ProfilePanelProps> = ({
  account,
  chatCount,
  messageCount,
  onUpdateProfile,
  onSignOut,
  onOpenAuth,
  onOpenSettings,
  onOpenSidebar,
}) => {
  const [name, setName] = useState(account?.name ?? '');
  const [bio, setBio] = useState(account?.bio ?? '');
  const [saved, setSaved] = useState(false);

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
          User Profile
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-2xl space-y-6">
          {!account ? (
            <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center dark:border-neutral-800/90 dark:bg-[#0b110f]">
              <h2 className="font-display text-xl font-bold text-neutral-900 dark:text-white">
                Guest Session
              </h2>
              <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                Create a local profile to keep separate preferences and conversations on this device.
              </p>
              <button
                type="button"
                onClick={onOpenAuth}
                className="mt-5 min-h-[44px] rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white hover:bg-emerald-500"
              >
                Sign In / Create Account
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800/90 dark:bg-[#0b110f]">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 font-display text-xl font-bold text-white">
                    {account.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-neutral-900 dark:text-white">
                      {account.name}
                    </h2>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      {account.email} · Joined {account.createdAt}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-neutral-300 px-4 text-sm font-medium text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>

              <dl className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800/90 dark:bg-[#0b110f]">
                  <dt className="text-xs text-neutral-500 dark:text-neutral-400">Conversations</dt>
                  <dd className="mt-1 font-display text-2xl font-bold text-neutral-900 tabular-nums dark:text-white">
                    {chatCount}
                  </dd>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800/90 dark:bg-[#0b110f]">
                  <dt className="text-xs text-neutral-500 dark:text-neutral-400">Total messages</dt>
                  <dd className="mt-1 font-display text-2xl font-bold text-neutral-900 tabular-nums dark:text-white">
                    {messageCount}
                  </dd>
                </div>
              </dl>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onUpdateProfile({ name: name.trim() || account.name, bio: bio.trim() });
                  setSaved(true);
                  window.setTimeout(() => setSaved(false), 1800);
                }}
                className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800/90 dark:bg-[#0b110f]"
              >
                <h3 className="font-display text-base font-semibold text-neutral-900 dark:text-white">
                  Edit Profile
                </h3>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-300">
                    Display name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm dark:border-neutral-700 dark:bg-[#070b0a] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-300">
                    Short bio
                  </label>
                  <textarea
                    rows={2}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Optional note about yourself"
                    className="mt-1 w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-sm dark:border-neutral-700 dark:bg-[#070b0a] dark:text-white"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    className="min-h-[42px] rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white hover:bg-emerald-500"
                  >
                    {saved ? 'Saved' : 'Save Profile'}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenSettings}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-neutral-300 px-4 text-sm font-medium text-neutral-700 dark:border-neutral-700 dark:text-neutral-200"
                  >
                    <Settings className="h-4 w-4" />
                    <span>Settings</span>
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
