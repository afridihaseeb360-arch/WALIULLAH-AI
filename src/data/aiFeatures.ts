import type { AssistantMode } from '../types';

export interface AiFeatureCard {
  id: string;
  mode: AssistantMode;
  title: string;
  description: string;
  samplePrompt: string;
  category: string;
  supported: boolean;
  statusNote?: string;
}

export const AI_FEATURES: AiFeatureCard[] = [
  {
    id: 'feat-writing',
    mode: 'writing',
    title: 'AI Writing Assistant',
    description: 'Draft articles, business emails, proposals, summaries, and polished social posts.',
    samplePrompt: 'Rewrite this message to sound polite, confident, and concise: "I need the project file today so I can finish my work."',
    category: 'Writing',
    supported: true,
  },
  {
    id: 'feat-coding',
    mode: 'coding',
    title: 'Programming Assistant',
    description: 'Generate clean code, debug errors, explain algorithms, and review architecture.',
    samplePrompt: 'Write a responsive dark-mode navbar in HTML, CSS, and JavaScript with a working mobile menu button.',
    category: 'Engineering',
    supported: true,
  },
  {
    id: 'feat-translation',
    mode: 'translation',
    title: 'Multilingual Translation',
    description: 'Translate naturally between Pashto (پښتو), English, Urdu (اردو), and Persian (فارسی).',
    samplePrompt: 'Translate into natural Pashto, Urdu, and Persian: "Good morning! How can I help you succeed today?"',
    category: 'Languages',
    supported: true,
  },
  {
    id: 'feat-education',
    mode: 'education',
    title: 'Educational Tutor',
    description: 'Step-by-step explanations, study plans, quizzes, and beginner-friendly analogies.',
    samplePrompt: 'Teach me how HTTP and REST APIs work as if I am a complete beginner, then give me 3 quiz questions.',
    category: 'Learning',
    supported: true,
  },
  {
    id: 'feat-math',
    mode: 'math',
    title: 'Mathematics Assistant',
    description: 'Work through algebra, geometry, calculus, and word problems with every step verified.',
    samplePrompt: 'Solve step by step and verify: 3(2x - 4) + 5 = 2x + 17',
    category: 'STEM',
    supported: true,
  },
  {
    id: 'feat-creative',
    mode: 'creative',
    title: 'Creative Writing',
    description: 'Brainstorm stories, poems, video scripts, character concepts, and product names.',
    samplePrompt: 'Write a short, inspiring story about a young developer building an app on her phone that helps her town.',
    category: 'Creative',
    supported: true,
  },
  {
    id: 'feat-vision',
    mode: 'analysis',
    title: 'Image Understanding',
    description: 'Attach screenshots, handwritten notes, diagrams, or photos for instant explanation.',
    samplePrompt: 'Analyze the image I attach and summarize every key detail clearly.',
    category: 'Multimodal',
    supported: true,
  },
  {
    id: 'feat-documents',
    mode: 'analysis',
    title: 'Document & File Analysis',
    description: 'Upload PDFs, TXT, Markdown, CSV, or code files to extract insights and answer questions.',
    samplePrompt: 'Summarize the main points and action items from the document I attach.',
    category: 'Multimodal',
    supported: true,
  },
  {
    id: 'feat-image-gen',
    mode: 'general',
    title: 'AI Image Generation',
    description: 'Create original images from text prompts.',
    samplePrompt: '',
    category: 'Media',
    supported: false,
    statusNote: 'Requires enabling a paid Gemini image model key in Settings > Secrets. Not enabled on this free-tier key.',
  },
];

export const MODE_LABELS: Record<AssistantMode, string> = {
  general: 'General Assistant',
  writing: 'Writing',
  coding: 'Coding',
  translation: 'Translation',
  education: 'Education',
  math: 'Mathematics',
  creative: 'Creative',
  analysis: 'Vision & Docs',
};
