export type LanguageOption = 'auto' | 'en' | 'ps' | 'ur' | 'fa';
export type DetectedLanguage = 'en' | 'ps' | 'ur' | 'fa';
export type TextDirection = 'ltr' | 'rtl';

export type AssistantMode =
  | 'general'
  | 'writing'
  | 'coding'
  | 'translation'
  | 'education'
  | 'math'
  | 'creative'
  | 'analysis';

export type AppSection = 'chat' | 'explore' | 'settings' | 'help' | 'about' | 'profile';

export type ResponseStyle = 'balanced' | 'concise' | 'detailed';

export interface ChatAttachment {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  data: string; // base64 payload (no data: prefix)
  previewUrl?: string; // local data URL only for thumbnail rendering of images
  kind: 'image' | 'document' | 'text';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  dir: TextDirection;
  language: DetectedLanguage;
  mode?: AssistantMode;
  attachments?: Omit<ChatAttachment, 'data'>[]; // strip raw base64 when persisting to localStorage
  error?: boolean;
  stopped?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  mode: AssistantMode;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface UserPreferences {
  language: LanguageOption;
  responseStyle: ResponseStyle;
  defaultMode: AssistantMode;
  enterToSend: boolean;
  autoScroll: boolean;
  showFollowUps: boolean;
  soundOnComplete: boolean;
  notifyResponses: boolean;
  saveHistoryLocally: boolean;
  customInstruction: string;
}

export interface LocalAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  recoveryCodeHash: string;
  createdAt: string;
  bio?: string;
}

export interface ServerHealth {
  ok: boolean;
  aiConfigured: boolean;
  model: string;
  imageGenerationSupported: boolean;
  imageGenerationReason: string;
}
