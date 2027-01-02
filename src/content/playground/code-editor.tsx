/// <reference types="react-syntax-highlighter" />
"use client";

import { useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import SyntaxHighlighter from "react-syntax-highlighter/dist/esm/prism-light";
import tsx from "react-syntax-highlighter/dist/esm/languages/prism/tsx";
import typescript from "react-syntax-highlighter/dist/esm/languages/prism/typescript";

SyntaxHighlighter.registerLanguage("tsx", tsx);
SyntaxHighlighter.registerLanguage("typescript", typescript);

// Past this size, coloring on every keystroke makes typing lag
const MAX_COLORED_LENGTH = 20_000;

const COLORS: Record<string, CSSProperties> = {
  comment: { color: "#8b95a3" },
  keyword: { color: "#2fd0bf" },
  string: { color: "#f2c078" },
  "template-string": { color: "#f2c078" },
  regex: { color: "#f2c078" },
  number: { color: "#ff9e80" },
  boolean: { color: "#ff9e80" },
  constant: { color: "#ff9e80" },
  function: { color: "#8fbcff" },
  "class-name": { color: "#c8a8ff" },
  builtin: { color: "#c8a8ff" },
  tag: { color: "#2fd0bf" },
  "attr-name": { color: "#c8a8ff" },
  "attr-value": { color: "#f2c078" },
  operator: { color: "#aab4c2" },
  punctuation: { color: "#aab4c2" },
};

function Layer({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}

interface CodeEditorProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
}

// A normal textarea with see-through text, over a colored copy of the code
export function CodeEditor({ id, value, onChange }: CodeEditorProps) {
  const layer = useRef<HTMLDivElement>(null);
  const colored = value.length <= MAX_COLORED_LENGTH;
  const hasJsx = /<\/|\/>/.test(value);

  function followScroll(textarea: HTMLTextAreaElement) {
    if (!layer.current) return;
    const { scrollLeft, scrollTop } = textarea;
    layer.current.style.transform = `translate(${-scrollLeft}px, ${-scrollTop}px)`;
  }

  return (
    <div className="code-editor">
      {colored && (
        <div className="code-editor-view" aria-hidden="true">
          <div ref={layer}>
            <SyntaxHighlighter
              language={hasJsx ? "tsx" : "typescript"}
              style={COLORS}
              PreTag={Layer}
              CodeTag={Layer}
            >
              {value}
            </SyntaxHighlighter>
          </div>
        </div>
      )}
      <textarea
        id={id}
        className={colored ? "code-editor-input colored" : "code-editor-input"}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        wrap="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={(e) => followScroll(e.currentTarget)}
      />
    </div>
  );
}
