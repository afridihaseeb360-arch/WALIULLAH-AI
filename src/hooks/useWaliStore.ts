import { useCallback, useEffect, useState } from 'react';
import { detectTextLanguage } from '../utils/language';
import type {
  AssistantMode,
  ChatAttachment,
  ChatMessage,
  Conversation,
  LocalAccount,
  UserPreferences,
} from '../types';

const KEYS = {
  theme: 'wai_theme',
  accounts: 'wai_accounts_v1',
  activeAccountId: 'wai_active_account_id_v1',
  prefsPrefix: 'wai_prefs_v1_',
  chatsPrefix: 'wai_chats_v1_',
};

const DEFAULT_PREFS: UserPreferences = {
  language: 'auto',
  responseStyle: 'balanced',
  defaultMode: 'general',
  enterToSend: true,
  autoScroll: true,
  showFollowUps: true,
  soundOnComplete: false,
  notifyResponses: false,
  saveHistoryLocally: true,
  customInstruction: '',
};

const GUEST_OWNER = 'guest';

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

async function sha256(text: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode('waliullah-ai-local:' + text)
    );
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

export function useWaliStore() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return localStorage.getItem(KEYS.theme) === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [accounts, setAccounts] = useState<LocalAccount[]>(() =>
    safeParse<LocalAccount[]>(localStorage.getItem(KEYS.accounts), [])
  );

  const [activeAccountId, setActiveAccountId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(KEYS.activeAccountId);
    } catch {
      return null;
    }
  });

  const activeAccount = accounts.find((a) => a.id === activeAccountId) ?? null;
  const ownerKey = activeAccount ? activeAccount.id : GUEST_OWNER;

  const [preferences, setPreferences] = useState<UserPreferences>(() => ({
    ...DEFAULT_PREFS,
    ...safeParse<Partial<UserPreferences>>(localStorage.getItem(KEYS.prefsPrefix + ownerKey), {}),
  }));

  const [conversations, setConversations] = useState<Conversation[]>(() =>
    safeParse<Conversation[]>(localStorage.getItem(KEYS.chatsPrefix + ownerKey), [])
  );

  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  // Sync theme on <html> and PWA meta color
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(KEYS.theme, theme);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', theme === 'dark' ? '#050807' : '#f4f7f5');
    } catch {
      // ignore
    }
  }, [theme]);

  // Reload user-scoped data when switching accounts
  useEffect(() => {
    setPreferences({
      ...DEFAULT_PREFS,
      ...safeParse<Partial<UserPreferences>>(localStorage.getItem(KEYS.prefsPrefix + ownerKey), {}),
    });
    setConversations(
      safeParse<Conversation[]>(localStorage.getItem(KEYS.chatsPrefix + ownerKey), [])
    );
    setActiveChatId(null);
  }, [ownerKey]);

  // Persist accounts & active session
  useEffect(() => {
    try {
      localStorage.setItem(KEYS.accounts, JSON.stringify(accounts));
    } catch {
      // ignore
    }
  }, [accounts]);

  useEffect(() => {
    try {
      if (activeAccountId) localStorage.setItem(KEYS.activeAccountId, activeAccountId);
      else localStorage.removeItem(KEYS.activeAccountId);
    } catch {
      // ignore
    }
  }, [activeAccountId]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.prefsPrefix + ownerKey, JSON.stringify(preferences));
    } catch {
      // ignore
    }
  }, [preferences, ownerKey]);

  useEffect(() => {
    if (!preferences.saveHistoryLocally) return;
    try {
      // Strip image preview URLs if oversized to stay comfortably within localStorage limits
      const compact = conversations.slice(0, 60).map((conv) => ({
        ...conv,
        messages: conv.messages.map((m) => ({
          ...m,
          attachments: m.attachments?.map((a) => ({
            ...a,
            previewUrl: undefined,
          })),
        })),
      }));
      localStorage.setItem(KEYS.chatsPrefix + ownerKey, JSON.stringify(compact));
    } catch {
      // ignore quota error
    }
  }, [conversations, ownerKey, preferences.saveHistoryLocally]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  }, []);

  // Local account management (transparently stored on device since Firebase setup was declined)
  const createAccount = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      recoveryCode: string
    ): Promise<{ ok: boolean; error?: string }> => {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      if (cleanName.length < 2) return { ok: false, error: 'Please enter your name.' };
      if (!cleanEmail.includes('@')) return { ok: false, error: 'Please enter a valid email address.' };
      if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };
      if (recoveryCode.trim().length < 4) {
        return { ok: false, error: 'Please enter a recovery word (min. 4 characters) for local password resets.' };
      }
      if (accounts.some((a) => a.email === cleanEmail)) {
        return { ok: false, error: 'An account with this email already exists on this device.' };
      }
      const newAcc: LocalAccount = {
        id: uid('acc'),
        name: cleanName,
        email: cleanEmail,
        passwordHash: await sha256(password),
        recoveryCodeHash: await sha256(recoveryCode.trim().toLowerCase()),
        createdAt: new Date().toISOString().slice(0, 10),
        bio: '',
      };
      // Carry over guest conversations into the newly created local account
      const guestChats = safeParse<Conversation[]>(
        localStorage.getItem(KEYS.chatsPrefix + GUEST_OWNER),
        []
      );
      if (guestChats.length > 0) {
        try {
          localStorage.setItem(KEYS.chatsPrefix + newAcc.id, JSON.stringify(guestChats));
        } catch {
          // ignore
        }
      }
      setAccounts((prev) => [...prev, newAcc]);
      setActiveAccountId(newAcc.id);
      return { ok: true };
    },
    [accounts]
  );

  const signInAccount = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      const cleanEmail = email.trim().toLowerCase();
      const found = accounts.find((a) => a.email === cleanEmail);
      if (!found) return { ok: false, error: 'No local account found for that email on this device.' };
      const hash = await sha256(password);
      if (hash !== found.passwordHash) return { ok: false, error: 'Incorrect password.' };
      setActiveAccountId(found.id);
      return { ok: true };
    },
    [accounts]
  );

  const resetPasswordLocal = useCallback(
    async (
      email: string,
      recoveryCode: string,
      newPassword: string
    ): Promise<{ ok: boolean; error?: string }> => {
      const cleanEmail = email.trim().toLowerCase();
      const found = accounts.find((a) => a.email === cleanEmail);
      if (!found) return { ok: false, error: 'No local account found for that email.' };
      if (newPassword.length < 6) {
        return { ok: false, error: 'New password must be at least 6 characters.' };
      }
      const rHash = await sha256(recoveryCode.trim().toLowerCase());
      if (rHash !== found.recoveryCodeHash) {
        return { ok: false, error: 'Recovery word does not match.' };
      }
      const pHash = await sha256(newPassword);
      setAccounts((prev) =>
        prev.map((a) => (a.id === found.id ? { ...a, passwordHash: pHash } : a))
      );
      return { ok: true };
    },
    [accounts]
  );

  const signOutAccount = useCallback(() => {
    setActiveAccountId(null);
  }, []);

  const updateAccountProfile = useCallback(
    (patch: { name?: string; bio?: string }) => {
      if (!activeAccountId) return;
      setAccounts((prev) =>
        prev.map((a) => (a.id === activeAccountId ? { ...a, ...patch } : a))
      );
    },
    [activeAccountId]
  );

  const deleteActiveAccount = useCallback(() => {
    if (!activeAccountId) return;
    try {
      localStorage.removeItem(KEYS.chatsPrefix + activeAccountId);
      localStorage.removeItem(KEYS.prefsPrefix + activeAccountId);
    } catch {
      // ignore
    }
    setAccounts((prev) => prev.filter((a) => a.id !== activeAccountId));
    setActiveAccountId(null);
    setConversations([]);
    setActiveChatId(null);
  }, [activeAccountId]);

  // Chat operations
  const createConversation = useCallback(
    (mode: AssistantMode, initialTitle = 'New Chat'): Conversation => {
      const now = new Date().toISOString();
      const conv: Conversation = {
        id: uid('chat'),
        title: initialTitle,
        mode,
        createdAt: now,
        updatedAt: now,
        messages: [],
      };
      setConversations((prev) => [conv, ...prev]);
      setActiveChatId(conv.id);
      return conv;
    },
    []
  );

  const appendMessage = useCallback(
    (
      chatId: string,
      role: 'user' | 'assistant',
      content: string,
      extras?: {
        mode?: AssistantMode;
        attachments?: ChatAttachment[];
        error?: boolean;
        stopped?: boolean;
      }
    ): ChatMessage => {
      const detected = detectTextLanguage(content);
      const msg: ChatMessage = {
        id: uid('msg'),
        role,
        content,
        createdAt: new Date().toISOString(),
        dir: detected.dir,
        language: detected.language,
        mode: extras?.mode,
        attachments: extras?.attachments?.map(({ data: _omit, ...meta }) => meta),
        error: extras?.error,
        stopped: extras?.stopped,
      };
      setConversations((prev) =>
        prev.map((c) =>
          c.id === chatId
            ? {
                ...c,
                mode: extras?.mode ?? c.mode,
                updatedAt: new Date().toISOString(),
                messages: [...c.messages, msg],
              }
            : c
        )
      );
      return msg;
    },
    []
  );

  const updateMessage = useCallback(
    (chatId: string, msgId: string, patch: Partial<ChatMessage>) => {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === chatId
            ? {
                ...c,
                updatedAt: new Date().toISOString(),
                messages: c.messages.map((m) => {
                  if (m.id !== msgId) return m;
                  const nextContent = patch.content !== undefined ? patch.content : m.content;
                  const detected = detectTextLanguage(nextContent);
                  return {
                    ...m,
                    ...patch,
                    dir: detected.dir,
                    language: detected.language,
                  };
                }),
              }
            : c
        )
      );
    },
    []
  );

  const truncateMessagesFrom = useCallback((chatId: string, msgId: string) => {
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== chatId) return c;
        const idx = c.messages.findIndex((m) => m.id === msgId);
        if (idx === -1) return c;
        return {
          ...c,
          messages: c.messages.slice(0, idx),
        };
      })
    );
  }, []);

  const renameConversation = useCallback((chatId: string, newTitle: string) => {
    const clean = newTitle.trim();
    if (!clean) return;
    setConversations((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, title: clean.slice(0, 80) } : c))
    );
  }, []);

  const deleteConversation = useCallback(
    (chatId: string) => {
      setConversations((prev) => prev.filter((c) => c.id !== chatId));
      setActiveChatId((curr) => (curr === chatId ? null : curr));
    },
    []
  );

  const clearAllConversations = useCallback(() => {
    setConversations([]);
    setActiveChatId(null);
    try {
      localStorage.removeItem(KEYS.chatsPrefix + ownerKey);
    } catch {
      // ignore
    }
  }, [ownerKey]);

  const activeConversation = conversations.find((c) => c.id === activeChatId) ?? null;

  return {
    theme,
    toggleTheme,
    accounts,
    activeAccount,
    preferences,
    updatePreferences,
    conversations,
    activeConversation,
    activeChatId,
    setActiveChatId,
    createAccount,
    signInAccount,
    resetPasswordLocal,
    signOutAccount,
    updateAccountProfile,
    deleteActiveAccount,
    createConversation,
    appendMessage,
    updateMessage,
    truncateMessagesFrom,
    renameConversation,
    deleteConversation,
    clearAllConversations,
  };
}
