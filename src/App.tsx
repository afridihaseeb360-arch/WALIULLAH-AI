import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutView } from './components/AboutView';
import { AuthDialog } from './components/AuthDialog';
import { ChatWorkspace } from './components/ChatWorkspace';
import { ExploreFeaturesView } from './components/ExploreFeaturesView';
import { HelpCenterView } from './components/HelpCenterView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ProfilePanel } from './components/ProfilePanel';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { SplashScreen } from './components/SplashScreen';
import { useWaliStore } from './hooks/useWaliStore';
import type {
  AppSection,
  AssistantMode,
  ChatAttachment,
  ChatMessage,
  ServerHealth,
} from './types';

export default function App() {
  const store = useWaliStore();
  const [showSplash, setShowSplash] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [section, setSection] = useState<AppSection>('chat');
  const [authOpen, setAuthOpen] = useState(false);
  const [activeMode, setActiveMode] = useState<AssistantMode>(store.preferences.defaultMode);
  const [composerPrefill, setComposerPrefill] = useState<string>('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [health, setHealth] = useState<ServerHealth | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => res.json())
      .then((data: ServerHealth) => {
        if (active) setHealth(data);
      })
      .catch(() => {
        if (active) {
          setHealth({
            ok: false,
            aiConfigured: false,
            model: 'gemini-helium',
            imageGenerationSupported: false,
            imageGenerationReason: '',
          });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const streamReply = useCallback(
    async (
      chatId: string,
      prompt: string,
      attachments: ChatAttachment[],
      historyMessages: ChatMessage[],
      mode: AssistantMode,
      isFirstTurn: boolean
    ) => {
      // Cancel any prior active stream
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setIsStreaming(true);

      const assistantMsg = store.appendMessage(chatId, 'assistant', '', { mode });

      // Generate localized title in parallel on the first message
      if (isFirstTurn && prompt.trim()) {
        fetch('/api/title', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt }),
        })
          .then((res) => res.json())
          .then((data: { title?: string }) => {
            if (data.title) store.renameConversation(chatId, data.title);
          })
          .catch(() => {
            // keep fallback title
          });
      }

      let fullText = '';

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            prompt,
            mode,
            language: store.preferences.language,
            responseStyle: store.preferences.responseStyle,
            customInstruction: store.preferences.customInstruction,
            history: historyMessages
              .filter((m) => !m.error && m.content.trim())
              .map((m) => ({ role: m.role, content: m.content })),
            attachments: attachments.map((a) => ({
              name: a.name,
              mimeType: a.mimeType,
              data: a.data,
            })),
          }),
        });

        if (!res.ok) {
          let errText = `Server error (${res.status}).`;
          try {
            const errJson = (await res.json()) as { error?: string };
            if (errJson.error) errText = errJson.error;
          } catch {
            // ignore
          }
          store.updateMessage(chatId, assistantMsg.id, { content: errText, error: true });
          return;
        }

        const reader = res.body?.getReader();
        if (!reader) {
          store.updateMessage(chatId, assistantMsg.id, {
            content: 'Unable to read response stream.',
            error: true,
          });
          return;
        }

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          let sepIdx = buffer.indexOf('\n\n');
          while (sepIdx !== -1) {
            const rawEvent = buffer.slice(0, sepIdx);
            buffer = buffer.slice(sepIdx + 2);

            for (const line of rawEvent.split('\n')) {
              const trimmed = line.trim();
              if (!trimmed.startsWith('data:')) continue;
              const jsonText = trimmed.slice(5).trim();
              if (!jsonText) continue;
              try {
                const payload = JSON.parse(jsonText) as {
                  type?: string;
                  text?: string;
                  message?: string;
                };
                if (payload.type === 'delta' && payload.text) {
                  fullText += payload.text;
                  store.updateMessage(chatId, assistantMsg.id, { content: fullText });
                } else if (payload.type === 'error') {
                  store.updateMessage(chatId, assistantMsg.id, {
                    content: payload.message || 'Unable to generate a response.',
                    error: true,
                  });
                  return;
                }
              } catch {
                // ignore malformed chunk
              }
            }

            sepIdx = buffer.indexOf('\n\n');
          }
        }

        if (
          store.preferences.notifyResponses &&
          typeof document !== 'undefined' &&
          document.hidden &&
          typeof Notification !== 'undefined' &&
          Notification.permission === 'granted' &&
          fullText
        ) {
          new Notification('WALIULLAH AI', {
            body: fullText.slice(0, 120),
            icon: '/pwa-192x192.png',
          });
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          store.updateMessage(chatId, assistantMsg.id, {
            content: fullText,
            stopped: true,
          });
        } else {
          store.updateMessage(chatId, assistantMsg.id, {
            content:
              err instanceof Error
                ? `Connection error: ${err.message}`
                : 'Unable to reach WALIULLAH AI server.',
            error: true,
          });
        }
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
          setIsStreaming(false);
        }
      }
    },
    [store]
  );

  const handleSendMessage = useCallback(
    (text: string, attachments: ChatAttachment[]) => {
      let chatId = store.activeChatId;
      let historyBefore: ChatMessage[] = [];
      let isFirst = false;

      if (!chatId || !store.activeConversation) {
        const created = store.createConversation(
          activeMode,
          text ? text.slice(0, 44) : attachments[0]?.name || 'New Chat'
        );
        chatId = created.id;
        historyBefore = [];
        isFirst = true;
      } else {
        historyBefore = store.activeConversation.messages;
        isFirst = historyBefore.length === 0;
      }

      store.appendMessage(chatId, 'user', text || 'Analyze attached file(s)', {
        mode: activeMode,
        attachments,
      });

      setSection('chat');
      void streamReply(chatId, text, attachments, historyBefore, activeMode, isFirst);
    },
    [activeMode, store, streamReply]
  );

  const handleStopGenerating = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const handleRegenerate = useCallback(
    (assistantMsgId: string) => {
      const conv = store.activeConversation;
      if (!conv || isStreaming) return;
      const idx = conv.messages.findIndex((m) => m.id === assistantMsgId);
      if (idx <= 0) return;

      // Find the preceding user message
      let userIdx = idx - 1;
      while (userIdx >= 0 && conv.messages[userIdx].role !== 'user') userIdx--;
      if (userIdx < 0) return;

      const userMsg = conv.messages[userIdx];
      const priorHistory = conv.messages.slice(0, userIdx);
      store.truncateMessagesFrom(conv.id, assistantMsgId);
      void streamReply(conv.id, userMsg.content, [], priorHistory, conv.mode, false);
    },
    [isStreaming, store, streamReply]
  );

  const handleNewChat = useCallback(() => {
    abortRef.current?.abort();
    setIsStreaming(false);
    store.setActiveChatId(null);
    setActiveMode(store.preferences.defaultMode);
    setSection('chat');
  }, [store]);

  const handleSelectChat = useCallback(
    (chatId: string) => {
      abortRef.current?.abort();
      setIsStreaming(false);
      store.setActiveChatId(chatId);
      const found = store.conversations.find((c) => c.id === chatId);
      if (found) setActiveMode(found.mode);
      setSection('chat');
    },
    [store]
  );

  const handleLaunchFeature = useCallback(
    (mode: AssistantMode, prompt: string) => {
      setActiveMode(mode);
      store.setActiveChatId(null);
      setComposerPrefill(prompt);
      setSection('chat');
    },
    [store]
  );

  const totalMessages = store.conversations.reduce((s, c) => s + c.messages.length, 0);

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-[#f4f7f5] text-neutral-900 dark:bg-[#050807] dark:text-neutral-100">
      {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        section={section}
        onSelectSection={setSection}
        conversations={store.conversations}
        activeChatId={store.activeChatId}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onRenameChat={store.renameConversation}
        onDeleteChat={store.deleteConversation}
        activeAccount={store.activeAccount}
        onOpenAuth={() => setAuthOpen(true)}
        language={store.preferences.language}
      />

      <main className="min-w-0 flex-1 overflow-hidden">
        {section === 'chat' && (
          <ChatWorkspace
            conversation={store.activeConversation}
            mode={activeMode}
            onModeChange={setActiveMode}
            language={store.preferences.language}
            onLanguageChange={(language) => store.updatePreferences({ language })}
            theme={store.theme}
            onToggleTheme={store.toggleTheme}
            enterToSend={store.preferences.enterToSend}
            autoScroll={store.preferences.autoScroll}
            showFollowUps={store.preferences.showFollowUps}
            isStreaming={isStreaming}
            aiConfigured={health ? health.aiConfigured : null}
            onOpenSidebar={() => setSidebarOpen(true)}
            onSendMessage={handleSendMessage}
            onStopGenerating={handleStopGenerating}
            onRegenerate={handleRegenerate}
            composerPrefill={composerPrefill}
            onClearPrefill={() => setComposerPrefill('')}
          />
        )}

        {section === 'explore' && (
          <ExploreFeaturesView
            onOpenSidebar={() => setSidebarOpen(true)}
            onLaunchFeature={handleLaunchFeature}
          />
        )}

        {section === 'settings' && (
          <SettingsView
            theme={store.theme}
            onToggleTheme={store.toggleTheme}
            preferences={store.preferences}
            onUpdatePreferences={store.updatePreferences}
            onClearAllChats={store.clearAllConversations}
            chatCount={store.conversations.length}
            activeAccount={store.activeAccount}
            onOpenAuth={() => setAuthOpen(true)}
            onDeleteAccount={store.deleteActiveAccount}
            onOpenSidebar={() => setSidebarOpen(true)}
          />
        )}

        {section === 'help' && (
          <HelpCenterView onOpenSidebar={() => setSidebarOpen(true)} />
        )}

        {section === 'about' && (
          <AboutView
            onOpenSidebar={() => setSidebarOpen(true)}
            aiConfigured={health ? health.aiConfigured : null}
            modelName={health?.model ?? 'gemini-helium'}
          />
        )}

        {section === 'profile' && (
          <ProfilePanel
            account={store.activeAccount}
            chatCount={store.conversations.length}
            messageCount={totalMessages}
            onUpdateProfile={store.updateAccountProfile}
            onSignOut={store.signOutAccount}
            onOpenAuth={() => setAuthOpen(true)}
            onOpenSettings={() => setSection('settings')}
            onOpenSidebar={() => setSidebarOpen(true)}
          />
        )}
      </main>

      <AuthDialog
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onCreateAccount={store.createAccount}
        onSignIn={store.signInAccount}
        onResetPassword={store.resetPasswordLocal}
      />

      <OfflineIndicator />
    </div>
  );
}
