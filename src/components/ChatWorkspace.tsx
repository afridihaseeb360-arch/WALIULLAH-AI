import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Check,
  Copy,
  FileText,
  Globe,
  Menu,
  Mic,
  MicOff,
  Moon,
  Paperclip,
  RefreshCw,
  Square,
  Sun,
  Volume2,
  X,
} from 'lucide-react';
import { MODE_LABELS } from '../data/aiFeatures';
import type {
  AssistantMode,
  ChatAttachment,
  Conversation,
  LanguageOption,
  TextDirection,
} from '../types';
import {
  detectTextLanguage,
  getDirectionForOption,
  getUiStrings,
  LANGUAGE_OPTIONS,
} from '../utils/language';
import { MarkdownMessage } from './MarkdownMessage';
import { PWAInstallButton } from './PWAInstallButton';
import { WaliLogo } from './WaliLogo';

interface ChatWorkspaceProps {
  conversation: Conversation | null;
  mode: AssistantMode;
  onModeChange: (mode: AssistantMode) => void;
  language: LanguageOption;
  onLanguageChange: (lang: LanguageOption) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  enterToSend: boolean;
  autoScroll: boolean;
  showFollowUps: boolean;
  isStreaming: boolean;
  aiConfigured: boolean | null;
  onOpenSidebar: () => void;
  onSendMessage: (text: string, attachments: ChatAttachment[]) => void;
  onStopGenerating: () => void;
  onRegenerate: (assistantMsgId: string) => void;
  composerPrefill?: string;
  onClearPrefill?: () => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getFollowUpsForLanguage(lang: LanguageOption): string[] {
  if (lang === 'ps') {
    return ['نور مثالونه راکړئ', 'دا په لنډه توګه تشریح کړئ', 'انګلیسي ته یې وژباړئ'];
  }
  if (lang === 'ur') {
    return ['مزید مثالیں دیں', 'مختصر خلاصہ لکھیں', 'انگریزی میں ترجمہ کریں'];
  }
  if (lang === 'fa') {
    return ['مثال‌های بیشتری بده', 'خلاصه کوتاه بنویس', 'به انگلیسی ترجمه کن'];
  }
  return ['Give me a practical example', 'Explain this more simply', 'Summarize key takeaways'];
}

export const ChatWorkspace: React.FC<ChatWorkspaceProps> = ({
  conversation,
  mode,
  onModeChange,
  language,
  onLanguageChange,
  theme,
  onToggleTheme,
  enterToSend,
  autoScroll,
  showFollowUps,
  isStreaming,
  aiConfigured,
  onOpenSidebar,
  onSendMessage,
  onStopGenerating,
  onRegenerate,
  composerPrefill,
  onClearPrefill,
}) => {
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [attachError, setAttachError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const ui = getUiStrings(language);
  const inputDir: TextDirection = input.trim()
    ? detectTextLanguage(input).dir
    : getDirectionForOption(language);

  useEffect(() => {
    if (composerPrefill) {
      setInput(composerPrefill);
      onClearPrefill?.();
      textareaRef.current?.focus();
    }
  }, [composerPrefill, onClearPrefill]);

  useEffect(() => {
    if (autoScroll) {
      bottomRef.current?.scrollIntoView({ behavior: isStreaming ? 'auto' : 'smooth' });
    }
  }, [conversation?.messages.length, conversation?.messages[conversation.messages.length - 1]?.content, autoScroll, isStreaming]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [input]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const handleAttachFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setAttachError(null);
    const remaining = Math.max(0, 4 - attachments.length);
    const chosen = Array.from(files).slice(0, remaining);

    for (const file of chosen) {
      if (file.size > 6 * 1024 * 1024) {
        setAttachError(`"${file.name}" exceeds the 6 MB limit.`);
        continue;
      }

      const isImage = file.type.startsWith('image/');
      const isPdf = file.type === 'application/pdf';
      const isText =
        file.type.startsWith('text/') ||
        file.type === 'application/json' ||
        /\.(md|txt|csv|json|js|ts|tsx|jsx|py|html|css)$/i.test(file.name);

      if (!isImage && !isPdf && !isText) {
        setAttachError(`Unsupported file "${file.name}". Use images, PDF, or text/code files.`);
        continue;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        const commaIdx = result.indexOf(',');
        const base64 = commaIdx >= 0 ? result.slice(commaIdx + 1) : '';
        if (!base64) return;

        const mimeType =
          file.type || (isText ? 'text/plain' : isPdf ? 'application/pdf' : 'image/png');

        setAttachments((prev) => [
          ...prev.slice(0, 3),
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: file.name,
            mimeType,
            size: file.size,
            data: base64,
            previewUrl: isImage ? result : undefined,
            kind: isImage ? 'image' : isPdf ? 'document' : 'text',
          },
        ]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isStreaming) return;
    if (!input.trim() && attachments.length === 0) return;
    const text = input.trim();
    const files = attachments;
    setInput('');
    setAttachments([]);
    setAttachError(null);
    onSendMessage(text, files);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  const handleSpeak = (text: string, langCode: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.replace(/[#*`]/g, ''));
    utter.lang =
      langCode === 'ur'
        ? 'ur-PK'
        : langCode === 'fa'
          ? 'fa-IR'
          : langCode === 'ps'
            ? 'ps-AF'
            : 'en-US';
    window.speechSynthesis.speak(utter);
  };

  const SpeechCtor =
    typeof window !== 'undefined'
      ? (window as unknown as {
          SpeechRecognition?: new () => SpeechRecognitionInstance;
          webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
        }).SpeechRecognition ||
        (window as unknown as {
          webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
        }).webkitSpeechRecognition
      : undefined;

  const toggleVoiceInput = () => {
    if (!SpeechCtor) return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const rec = new SpeechCtor();
    rec.lang =
      language === 'ur'
        ? 'ur-PK'
        : language === 'fa'
          ? 'fa-IR'
          : language === 'ps'
            ? 'ps-AF'
            : 'en-US';
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = (e) => {
      const spoken = e.results?.[0]?.[0]?.transcript;
      if (spoken) {
        setInput((prev) => (prev ? `${prev} ${spoken}` : spoken));
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const messages = conversation?.messages ?? [];
  const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant');

  return (
    <div className="flex h-full flex-col bg-[#f4f7f5] dark:bg-[#050807]">
      {/* Slim Workspace Header */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-neutral-200 bg-white/85 px-3 backdrop-blur-md dark:border-neutral-800/80 dark:bg-[#050807]/85 sm:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open sidebar"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="truncate font-display text-sm font-semibold text-neutral-900 dark:text-white">
            {conversation ? conversation.title : 'WALIULLAH AI'}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Manual Language Selector */}
          <div className="relative flex items-center">
            <Globe
              className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as LanguageOption)}
              aria-label="Response language"
              className="min-h-[38px] rounded-xl border border-neutral-200 bg-neutral-50 pl-8 pr-2 text-xs font-medium text-neutral-800 focus:border-emerald-500 focus:outline-none dark:border-neutral-800 dark:bg-[#0d1411] dark:text-neutral-200"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeLabel}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#0d1411] dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-emerald-400" /> : <Moon className="h-4 w-4" />}
          </button>

          <PWAInstallButton compact className="hidden sm:inline-flex min-h-[36px] text-xs px-3" />
        </div>
      </header>

      {/* Main Message Scroll Region */}
      <div className="flex-1 overflow-y-auto px-3 py-6 sm:px-6">
        {aiConfigured === false && (
          <div className="mx-auto mb-5 max-w-3xl rounded-2xl border border-amber-500/40 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            The backend AI key (GEMINI_API_KEY) is not configured yet. Set it in <strong>Settings &gt; Secrets</strong> to enable live AI responses.
          </div>
        )}

        {messages.length === 0 ? (
          /* Welcome Screen */
          <div
            dir={ui.dir}
            className="mx-auto flex min-h-[calc(100%-2rem)] max-w-3xl flex-col items-center justify-center py-8 text-center"
          >
            <WaliLogo size={68} className="shadow-xl shadow-emerald-500/15" />
            <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-neutral-900 text-balance dark:text-white sm:text-4xl">
              {ui.greeting}
            </h1>
            <p className="mt-2 text-base text-neutral-600 dark:text-neutral-400 sm:text-lg">
              {ui.subtitle}
            </p>

            {/* 5 Suggested Prompts */}
            <div className="mt-8 grid w-full max-w-2xl gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {ui.prompts.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSendMessage(item.text, [])}
                  className={`flex flex-col rounded-2xl border border-neutral-200 bg-white p-4 text-start transition-all hover:border-emerald-500/60 hover:bg-emerald-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-neutral-800/90 dark:bg-[#0b110f] dark:hover:border-emerald-500/50 dark:hover:bg-[#0f1915] ${
                    idx === 4 ? 'sm:col-span-2 lg:col-span-1' : ''
                  }`}
                >
                  <span className="font-display text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                    {item.label}
                  </span>
                  <span className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {item.text}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Conversation Thread */
          <div className="mx-auto max-w-3xl space-y-6 pb-4">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="mt-0.5 shrink-0">
                      <WaliLogo size={30} />
                    </div>
                  )}

                  <div
                    className={`min-w-0 max-w-[88%] sm:max-w-[82%] ${
                      isUser
                        ? 'rounded-2xl rounded-tr-sm bg-emerald-600 px-4 py-3 text-white shadow-sm'
                        : 'flex-1 rounded-2xl border border-neutral-200 bg-white px-4 py-3.5 text-neutral-900 dark:border-neutral-800/80 dark:bg-[#0b110f] dark:text-neutral-100'
                    }`}
                  >
                    {/* Attachment previews on user message */}
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="mb-2.5 flex flex-wrap gap-2">
                        {msg.attachments.map((att) =>
                          att.previewUrl ? (
                            <img
                              key={att.id}
                              src={att.previewUrl}
                              alt={att.name}
                              className="h-24 w-24 rounded-lg object-cover border border-white/20"
                            />
                          ) : (
                            <span
                              key={att.id}
                              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs ${
                                isUser
                                  ? 'bg-emerald-700/80 text-white'
                                  : 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200'
                              }`}
                            >
                              <FileText className="h-3.5 w-3.5 shrink-0" />
                              <span className="max-w-[160px] truncate">{att.name}</span>
                            </span>
                          )
                        )}
                      </div>
                    )}

                    {isUser ? (
                      <p
                        dir={msg.dir}
                        className="whitespace-pre-wrap text-[15px] leading-relaxed"
                      >
                        {msg.content}
                      </p>
                    ) : msg.content ? (
                      <MarkdownMessage content={msg.content} dir={msg.dir} />
                    ) : (
                      <div className="flex items-center gap-2 py-1 text-sm text-neutral-500 dark:text-neutral-400">
                        <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                        <span>Thinking...</span>
                      </div>
                    )}

                    {msg.error && (
                      <p className="mt-2 rounded-lg border border-rose-500/30 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">
                        {msg.content || 'Request failed. Please try again.'}
                      </p>
                    )}

                    {msg.stopped && (
                      <p className="mt-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                        Response stopped.
                      </p>
                    )}

                    {/* Assistant message controls */}
                    {!isUser && msg.content && !msg.error && (
                      <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-neutral-100 pt-2 dark:border-neutral-800/70">
                        <button
                          type="button"
                          onClick={() => void handleCopy(msg.id, msg.content)}
                          className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2 text-xs text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-500" />
                              <span>{ui.copied}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>{ui.copy}</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={isStreaming}
                          onClick={() => onRegenerate(msg.id)}
                          className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2 text-xs text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-40 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          <span>{ui.regenerate}</span>
                        </button>

                        {typeof window !== 'undefined' && 'speechSynthesis' in window && (
                          <button
                            type="button"
                            onClick={() => handleSpeak(msg.content, msg.language)}
                            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2 text-xs text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                            <span>Listen</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Follow-up suggestions after latest reply */}
            {showFollowUps && !isStreaming && lastAssistant && lastAssistant.content && !lastAssistant.error && (
              <div
                dir={lastAssistant.dir}
                className="flex flex-wrap gap-2 pl-10"
              >
                {getFollowUpsForLanguage(
                  language === 'auto' ? lastAssistant.language : language
                ).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onSendMessage(q, [])}
                    className="min-h-[36px] rounded-xl border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 transition-colors hover:border-emerald-500/60 hover:text-emerald-700 dark:border-neutral-800 dark:bg-[#0b110f] dark:text-neutral-300 dark:hover:border-emerald-500/50 dark:hover:text-emerald-300"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Bottom Sticky Composer */}
      <div className="shrink-0 border-t border-neutral-200 bg-white/95 px-3 pb-3 pt-2.5 pb-safe backdrop-blur-md dark:border-neutral-800/80 dark:bg-[#050807]/95 sm:px-6 sm:pb-4">
        <div className="mx-auto max-w-3xl space-y-2">
          {mode !== 'general' && (
            <div className="flex items-center justify-between text-xs text-emerald-700 dark:text-emerald-400">
              <span>Active mode: {MODE_LABELS[mode]}</span>
              <button
                type="button"
                onClick={() => onModeChange('general')}
                className="underline hover:no-underline"
              >
                Switch to General
              </button>
            </div>
          )}

          {attachError && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{attachError}</p>
          )}

          {/* Staged attachment previews */}
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {attachments.map((att) => (
                <div
                  key={att.id}
                  className="relative flex items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 p-1.5 pr-2.5 dark:border-neutral-800 dark:bg-[#0e1512]"
                >
                  {att.previewUrl ? (
                    <img
                      src={att.previewUrl}
                      alt={att.name}
                      className="h-10 w-10 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-500">
                      <FileText className="h-5 w-5" />
                    </div>
                  )}
                  <span className="max-w-[130px] truncate text-xs text-neutral-700 dark:text-neutral-200">
                    {att.name}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setAttachments((prev) => prev.filter((item) => item.id !== att.id))
                    }
                    aria-label={`Remove ${att.name}`}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-neutral-200 text-neutral-700 hover:bg-neutral-300 dark:bg-neutral-800 dark:text-neutral-300"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-end gap-2 rounded-2xl border border-neutral-300 bg-neutral-50 p-2 transition-colors focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 dark:border-neutral-800 dark:bg-[#0c1310]"
          >
            {/* File / Image attachment button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Attach image or document"
              title="Attach image, PDF, or text file"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-neutral-500 transition-colors hover:bg-neutral-200/70 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
            >
              <Paperclip className="h-5 w-5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,.txt,.md,.csv,.json,.js,.ts,.tsx,.jsx,.py,.html,.css"
              className="hidden"
              onChange={(e) => {
                handleAttachFiles(e.target.files);
                e.target.value = '';
              }}
            />

            <textarea
              ref={textareaRef}
              rows={1}
              dir={inputDir}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (enterToSend && e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder={ui.placeholder}
              className="max-h-44 min-h-[40px] flex-1 resize-none bg-transparent py-2 text-[15px] text-neutral-900 placeholder:text-neutral-500 focus:outline-none dark:text-neutral-100 dark:placeholder:text-neutral-500"
            />

            {SpeechCtor && (
              <button
                type="button"
                onClick={toggleVoiceInput}
                aria-label={listening ? 'Stop voice input' : 'Start voice input'}
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                  listening
                    ? 'bg-rose-600 text-white'
                    : 'text-neutral-500 hover:bg-neutral-200/70 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white'
                }`}
              >
                {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              </button>
            )}

            {isStreaming ? (
              <button
                type="button"
                onClick={onStopGenerating}
                aria-label={ui.stop}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-neutral-900 px-3 text-xs font-semibold text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                <span className="hidden sm:inline">{ui.stop}</span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim() && attachments.length === 0}
                aria-label={ui.send}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowUp className="h-5 w-5" />
              </button>
            )}
          </form>

          <p className="text-center text-[11px] text-neutral-500 dark:text-neutral-500">
            WALIULLAH AI runs live on Gemini server-side · Always verify critical details.
          </p>
        </div>
      </div>
    </div>
  );
};
