import React, { useState } from 'react';
import {
  Check,
  Compass,
  HelpCircle,
  Info,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Settings,
  Trash2,
  User,
  X,
} from 'lucide-react';
import type { AppSection, Conversation, LanguageOption, LocalAccount } from '../types';
import { getUiStrings } from '../utils/language';
import { WaliLogo } from './WaliLogo';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  section: AppSection;
  onSelectSection: (section: AppSection) => void;
  conversations: Conversation[];
  activeChatId: string | null;
  onNewChat: () => void;
  onSelectChat: (chatId: string) => void;
  onRenameChat: (chatId: string, title: string) => void;
  onDeleteChat: (chatId: string) => void;
  activeAccount: LocalAccount | null;
  onOpenAuth: () => void;
  language: LanguageOption;
}

export const Sidebar: React.FC<SidebarProps> = ({
  open,
  onClose,
  section,
  onSelectSection,
  conversations,
  activeChatId,
  onNewChat,
  onSelectChat,
  onRenameChat,
  onDeleteChat,
  activeAccount,
  onOpenAuth,
  language,
}) => {
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const ui = getUiStrings(language);
  const filtered = conversations.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.title.toLowerCase().includes(q) ||
      c.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  });

  const handleNav = (next: AppSection) => {
    onSelectSection(next);
    onClose();
  };

  const commitRename = (id: string) => {
    if (editValue.trim()) onRenameChat(id, editValue.trim());
    setEditingId(null);
  };

  const content = (
    <div className="flex h-full flex-col bg-white text-neutral-900 dark:bg-[#080d0b] dark:text-neutral-100">
      {/* Brand header + Close on mobile */}
      <div className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-neutral-200 px-3.5 dark:border-neutral-800/80">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onClose();
          }}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-lg"
        >
          <WaliLogo size={28} />
          <span className="font-display text-sm font-bold tracking-wide text-neutral-900 dark:text-white whitespace-nowrap">
            WALIULLAH <span className="text-emerald-600 dark:text-emerald-400">AI</span>
          </span>
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sidebar"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800/80 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary New Chat button */}
      <div className="p-3 space-y-2">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onClose();
          }}
          className="flex min-h-[44px] w-full items-center justify-between rounded-xl bg-emerald-600 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <span>{ui.newChat}</span>
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>

        {/* Search previous chats */}
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={ui.searchChats}
            aria-label="Search chats"
            className="min-h-[40px] w-full rounded-xl border border-neutral-200 bg-neutral-50 pl-9 pr-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-emerald-500 focus:outline-none dark:border-neutral-800 dark:bg-[#0d1411] dark:text-neutral-100 dark:placeholder:text-neutral-500"
          />
        </div>
      </div>

      {/* Conversation History */}
      <div className="flex-1 overflow-y-auto px-2 py-1">
        <p className="px-2.5 pb-1.5 pt-2 text-[11px] font-medium text-neutral-500 dark:text-neutral-500">
          Chat History
        </p>

        {filtered.length === 0 ? (
          <p className="px-2.5 py-4 text-xs text-neutral-500 dark:text-neutral-500">
            {search.trim() ? 'No matching chats found.' : 'Your conversations will appear here.'}
          </p>
        ) : (
          <ul className="space-y-0.5">
            {filtered.map((chat) => {
              const active = section === 'chat' && chat.id === activeChatId;
              const isEditing = editingId === chat.id;
              const isDeleting = confirmDeleteId === chat.id;

              return (
                <li key={chat.id} className="group relative">
                  {isEditing ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        commitRename(chat.id);
                      }}
                      className="flex items-center gap-1 rounded-xl bg-neutral-100 px-2 py-1.5 dark:bg-[#121c18]"
                    >
                      <input
                        autoFocus
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        className="min-w-0 flex-1 bg-transparent px-1 text-sm text-neutral-900 focus:outline-none dark:text-white"
                      />
                      <button
                        type="submit"
                        aria-label="Save name"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-emerald-500 hover:bg-emerald-500/15"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        aria-label="Cancel rename"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-800"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  ) : isDeleting ? (
                    <div className="flex items-center justify-between gap-2 rounded-xl bg-rose-50 px-2.5 py-2 text-xs dark:bg-rose-950/50">
                      <span className="truncate text-rose-700 dark:text-rose-200">Delete chat?</span>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteChat(chat.id);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-md bg-rose-600 px-2 py-1 font-semibold text-white"
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-md border border-neutral-300 px-2 py-1 text-neutral-700 dark:border-neutral-700 dark:text-neutral-200"
                        >
                          No
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      className={`flex items-center rounded-xl transition-colors ${
                        active
                          ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
                          : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-[#101815]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelectChat(chat.id);
                          onClose();
                        }}
                        className="flex min-h-[42px] min-w-0 flex-1 items-center gap-2.5 px-2.5 text-left text-sm"
                      >
                        <MessageSquare
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-emerald-600 dark:text-emerald-400' : 'text-neutral-400'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{chat.title}</span>
                      </button>
                      <div className="flex shrink-0 items-center pr-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(chat.id);
                            setEditValue(chat.title);
                          }}
                          aria-label={`Rename ${chat.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-200 hover:text-neutral-800 dark:hover:bg-neutral-800 dark:hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(chat.id)}
                          aria-label={`Delete ${chat.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Sidebar Footer Navigation Links */}
      <div className="shrink-0 border-t border-neutral-200 p-2 space-y-0.5 dark:border-neutral-800/80">
        {(
          [
            { id: 'explore', label: ui.explore, icon: Compass },
            { id: 'settings', label: ui.settings, icon: Settings },
            { id: 'help', label: ui.help, icon: HelpCircle },
            { id: 'about', label: ui.about, icon: Info },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`flex min-h-[40px] w-full items-center gap-2.5 rounded-xl px-2.5 text-sm font-medium transition-colors ${
                active
                  ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-[#101815]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}

        {/* User Profile Row */}
        <button
          type="button"
          onClick={() => {
            if (activeAccount) {
              handleNav('profile');
            } else {
              onClose();
              onOpenAuth();
            }
          }}
          className="mt-1 flex min-h-[48px] w-full items-center gap-2.5 rounded-xl border border-neutral-200 bg-neutral-50 px-2.5 text-left transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#0d1411] dark:hover:bg-[#121d18]"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
            {activeAccount ? (
              activeAccount.name.slice(0, 1).toUpperCase()
            ) : (
              <User className="h-4 w-4" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-neutral-900 dark:text-white">
              {activeAccount ? activeAccount.name : 'Sign In / Create Account'}
            </p>
            <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
              {activeAccount ? activeAccount.email : 'Local device profile'}
            </p>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden h-full w-72 shrink-0 border-r border-neutral-200 dark:border-neutral-800/80 lg:block">
        {content}
      </aside>

      {/* Mobile slide-over drawer */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation sidebar"
        >
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[min(86vw,300px)] border-r border-neutral-200 shadow-2xl dark:border-neutral-800">
            {content}
          </aside>
        </div>
      )}
    </>
  );
};
