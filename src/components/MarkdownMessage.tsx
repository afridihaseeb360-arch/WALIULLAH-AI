import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Check, Copy } from 'lucide-react';
import type { TextDirection } from '../types';

interface MarkdownMessageProps {
  content: string;
  dir: TextDirection;
}

const CodeBlock: React.FC<{ language?: string; code: string }> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div dir="ltr" className="my-3 overflow-hidden rounded-xl border border-neutral-200 bg-[#070b0a] text-left dark:border-emerald-950/90">
      <div className="flex items-center justify-between border-b border-neutral-800 bg-[#0c1210] px-3.5 py-1.5">
        <span className="font-mono text-[11px] text-neutral-400">
          {language || 'code'}
        </span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex min-h-[28px] items-center gap-1.5 rounded-md px-2 text-xs font-medium text-emerald-400 transition-colors hover:bg-neutral-800 hover:text-emerald-300"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 font-mono text-[13px] leading-relaxed text-neutral-100">
        <code>{code}</code>
      </pre>
    </div>
  );
};

export const MarkdownMessage: React.FC<MarkdownMessageProps> = ({ content, dir }) => {
  return (
    <div dir={dir} className="wai-prose text-neutral-900 dark:text-neutral-100">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        urlTransform={(url) => {
          const trimmed = url.trim();
          if (
            trimmed.startsWith('https://') ||
            trimmed.startsWith('http://') ||
            trimmed.startsWith('mailto:') ||
            trimmed.startsWith('#')
          ) {
            return trimmed;
          }
          return '';
        }}
        components={{
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ),
          code: ({ className, children }) => {
            const match = /language-([\w+-]+)/.exec(className || '');
            const raw = String(children).replace(/\n$/, '');
            const isBlock = Boolean(match) || raw.includes('\n');
            if (isBlock) {
              return <CodeBlock language={match?.[1]} code={raw} />;
            }
            return (
              <code
                dir="ltr"
                className="rounded-md bg-neutral-200/80 px-1.5 py-0.5 font-mono text-[0.86em] text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
              >
                {children}
              </code>
            );
          },
          pre: ({ children }) => <>{children}</>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
