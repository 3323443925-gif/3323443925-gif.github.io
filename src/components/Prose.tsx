import { useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import type { Block } from '../content';

export interface HeadingItem {
  id: string;
  text: string;
}

export function extractHeadings(blocks: Block[]): HeadingItem[] {
  const result: HeadingItem[] = [];
  let idx = 0;
  for (const block of blocks) {
    if (block.type === 'h2') {
      result.push({ id: `sec-${idx++}`, text: block.text });
    }
  }
  return result;
}

// 轻量行内解析：支持 **加粗** 与 `行内代码`，不引入 markdown 库。
function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = re.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith('**')) {
      nodes.push(
        <strong key={key++} className="font-semibold text-ink">
          {token.slice(2, -2)}
        </strong>,
      );
    } else {
      nodes.push(
        <code
          key={key++}
          className="rounded-[6px] border border-line/80 bg-mist/90 px-1.5 py-0.5 font-mono text-[0.84em] text-ink"
        >
          {token.slice(1, -1)}
        </code>,
      );
    }
    last = match.index + token.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

function CodeBlock({ lang, text }: { lang: string; text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // 忽略剪贴板权限拒绝
    }
  };

  return (
    <div className="my-5 overflow-hidden rounded-[16px] border border-white/10 bg-[#141C2E] shadow-card">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 font-mono text-[11px] text-white/50">
        <span className="uppercase tracking-[0.08em]">{lang || 'text'}</span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="复制代码"
          className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[11px] text-white/60 transition-colors hover:bg-white/10 hover:text-white"
        >
          {copied ? (
            <>
              <Check size={12} className="text-positive" />
              <span className="text-positive">已复制</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span>复制</span>
            </>
          )}
        </button>
      </div>
      <pre className="code-scroll m-0 overflow-x-auto p-5">
        <code className="font-mono text-[13px] leading-[1.75] text-[#E8EAF0]">{text}</code>
      </pre>
    </div>
  );
}

export default function Prose({ blocks }: { blocks: Block[] }) {
  let headingIdx = 0;

  return (
    <div className="min-w-0 max-w-[660px]">
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'h2': {
            const id = `sec-${headingIdx++}`;
            return (
              <h2
                key={i}
                id={id}
                className={`font-display text-[21px] font-semibold leading-[1.3] tracking-[-0.018em] text-ink ${
                  i === 0 ? 'mt-0' : 'mt-9'
                } mb-3.5`}
              >
                {block.text}
              </h2>
            );
          }
          case 'h3':
            return (
              <h3 key={i} className="mb-2.5 mt-6 font-display text-[17.5px] font-semibold text-ink">
                {block.text}
              </h3>
            );
          case 'p':
            return (
              <p key={i} className="mb-4 text-[16px] leading-[1.8] text-ink-soft">
                {renderInline(block.text)}
              </p>
            );
          case 'ul':
            return (
              <ul key={i} className="mb-4 list-disc space-y-2.5 pl-5 text-[16px] leading-[1.78] text-ink-soft">
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item)}</li>
                ))}
              </ul>
            );
          case 'ol':
            return (
              <ol key={i} className="mb-4 list-decimal space-y-2.5 pl-5 text-[16px] leading-[1.78] text-ink-soft">
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item)}</li>
                ))}
              </ol>
            );
          case 'table':
            return (
              <div key={i} className="my-5 overflow-x-auto rounded-[16px] border border-line bg-surface shadow-card">
                <table className="w-full border-collapse text-[14px]">
                  <thead>
                    <tr className="bg-canvas/90">
                      {block.headers.map((h, j) => (
                        <th
                          key={j}
                          className="border-b border-line px-4 py-3 text-left text-[12px] font-semibold uppercase tracking-[0.04em] text-muted"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, j) => (
                      <tr key={j} className="last:[&>td]:border-b-0">
                        {row.map((cell, k) => (
                          <td
                            key={k}
                            className={`border-b border-line/70 px-4 py-3 align-top leading-relaxed ${
                              k === 0 ? 'whitespace-nowrap font-semibold text-ink' : 'text-ink-soft'
                            }`}
                          >
                            {renderInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case 'quote':
            return (
              <blockquote
                key={i}
                className="my-5 rounded-r-[12px] border-l-[3px] border-iris bg-iris-tint/35 px-4 py-3 text-[15.5px] leading-[1.75] text-ink-soft"
              >
                {renderInline(block.text)}
              </blockquote>
            );
          case 'code':
            return <CodeBlock key={i} lang={block.lang} text={block.text} />;
        }
      })}
    </div>
  );
}
