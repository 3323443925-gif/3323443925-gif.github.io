import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { platform, type CodeToken } from '../../content';

const TOKEN_COLOR: Record<string, string> = {
  comment: '#748099',
  keyword: '#C4B5FD',
  string: '#FFD49A',
  fn: '#8FD3FF',
  num: '#FF9E7A',
  plain: '#E8EAF0',
};

interface CodeCardProps {
  activeTabId: string;
  onSelectTab: (id: string) => void;
}

export default function CodeCard({ activeTabId, onSelectTab }: CodeCardProps) {
  const { tabs } = platform.card2;
  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const text = activeTab.code.map((line) => line.map((t) => t.t).join('')).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // 剪贴板不可用时静默忽略
    }
  };

  return (
    <div className="overflow-hidden rounded-[18px] border border-white/10 bg-[#141C2E]">
      <div className="flex items-center gap-2 border-b border-white/10 px-3.5 py-2.5">
        <span className="hidden shrink-0 gap-1.5 sm:flex" aria-hidden="true">
          <span className="h-[9px] w-[9px] rounded-full bg-white/15" />
          <span className="h-[9px] w-[9px] rounded-full bg-white/15" />
          <span className="h-[9px] w-[9px] rounded-full bg-white/15" />
        </span>

        <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto sm:ml-1.5" role="tablist" aria-label="代码片段">
          {tabs.map((tab) => {
            const selected = tab.id === activeTab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  onSelectTab(tab.id);
                  setCopied(false);
                }}
                className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  selected
                    ? 'bg-white/15 font-semibold text-white'
                    : 'text-white/50 hover:bg-white/[0.06] hover:text-white/80'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={copy}
          aria-label="复制代码"
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2 py-1 font-mono text-[11px] text-white/60 transition-colors hover:bg-white/10 hover:text-white"
        >
          {copied ? (
            <>
              <Check size={13} className="text-positive" />
              <span className="text-positive">已复制</span>
            </>
          ) : (
            <Copy size={13} />
          )}
        </button>
      </div>

      <div className="flex items-center justify-between border-b border-white/[0.06] bg-white/[0.02] px-4 py-1.5 font-mono text-[11px] text-white/45">
        <span>{activeTab.file}</span>
        <span>Java</span>
      </div>

      <div className="code-scroll overflow-x-auto px-4 py-5">
        <pre className="m-0 font-mono text-[12.5px] leading-[1.8]">
          {activeTab.code.map((line: CodeToken[], i) => (
            <div key={`${activeTab.id}-${i}`} className="flex whitespace-pre">
              <span
                aria-hidden="true"
                className="mr-4 w-4 shrink-0 select-none text-right text-[11px] text-white/25 tnum"
              >
                {i + 1}
              </span>
              <span>
                {line.length === 0
                  ? '\u00A0'
                  : line.map((token, j) => (
                      <span key={j} style={{ color: TOKEN_COLOR[token.c ?? 'plain'] }}>
                        {token.t}
                      </span>
                    ))}
              </span>
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}
