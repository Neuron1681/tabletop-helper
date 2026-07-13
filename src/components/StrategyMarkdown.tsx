import type { ReactNode } from "react";

/**
 * Minimal, dependency-free renderer for the markdown subset supported in
 * `Item.strategy` / `Item.overloadedStrategy`: `## headings`, blank-line
 * paragraphs, `- ` / `* ` bullet lists, and `**bold**` inline emphasis.
 * Intentionally not a general markdown engine — just enough to render
 * tactical commentary clearly on mobile.
 */

/** Split a line into text/bold segments for `**bold**` inline emphasis. */
function renderInline(line: string, keyPrefix: string): ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*)/g).filter((p) => p !== "");
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={`${keyPrefix}-${i}`}>{part.slice(2, -2)}</strong>;
    }
    return <span key={`${keyPrefix}-${i}`}>{part}</span>;
  });
}

export default function StrategyMarkdown({ text }: { text: string }) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let para: string[] = [];
  let list: string[] = [];

  function flushPara(key: string) {
    if (para.length > 0) {
      blocks.push(
        <p className="strategy-p" key={`p-${key}`}>
          {para.map((l, i) => (
            <span key={i}>
              {i > 0 && " "}
              {renderInline(l, `p-${key}-${i}`)}
            </span>
          ))}
        </p>
      );
      para = [];
    }
  }
  function flushList(key: string) {
    if (list.length > 0) {
      blocks.push(
        <ul className="strategy-list" key={`ul-${key}`}>
          {list.map((l, i) => (
            <li key={i}>{renderInline(l, `li-${key}-${i}`)}</li>
          ))}
        </ul>
      );
      list = [];
    }
  }

  lines.forEach((raw, idx) => {
    const line = raw.trim();
    const headingMatch = /^#{1,4}\s+(.*)$/.exec(line);
    const bulletMatch = /^[-*]\s+(.*)$/.exec(line);

    if (line === "") {
      flushPara(String(idx));
      flushList(String(idx));
      return;
    }
    if (headingMatch) {
      flushPara(String(idx));
      flushList(String(idx));
      blocks.push(
        <h4 className="strategy-heading" key={`h-${idx}`}>
          {renderInline(headingMatch[1], `h-${idx}`)}
        </h4>
      );
      return;
    }
    if (bulletMatch) {
      flushPara(String(idx));
      list.push(bulletMatch[1]);
      return;
    }
    flushList(String(idx));
    para.push(line);
  });
  flushPara("end");
  flushList("end");

  return <div className="strategy-markdown">{blocks}</div>;
}
