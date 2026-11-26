import { useMemo } from 'react';
import katex from 'katex';
import { parseLatexSegments } from '../utils/latexParser';

interface MathTextProps {
  text: string;
  className?: string;
}

function renderBoldText(text: string, keyPrefix: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={`${keyPrefix}-t-${idx}`}>{part}</span>;
  });
}

export function MathText({ text, className = '' }: MathTextProps) {
  const renderedSegments = useMemo(() => {
    const segments = parseLatexSegments(text);
    return segments.map((segment, index) => {
      if (segment.type === 'text') {
        return { kind: 'text' as const, content: segment.content, key: `seg-${index}` };
      }
      const html = katex.renderToString(segment.content, {
        displayMode: segment.type === 'block',
        throwOnError: false,
        strict: 'ignore',
      });
      return {
        kind: segment.type,
        html,
        key: `seg-${index}`,
      };
    });
  }, [text]);

  return (
    <span className={className}>
      {renderedSegments.map((seg) => {
        if (seg.kind === 'text') {
          return <span key={seg.key}>{renderBoldText(seg.content, seg.key)}</span>;
        }
        if (seg.kind === 'block') {
          return (
            <span
              key={seg.key}
              className="block my-3 overflow-x-auto text-center"
              dangerouslySetInnerHTML={{ __html: seg.html }}
            />
          );
        }
        return (
          <span
            key={seg.key}
            className="inline-block align-baseline mx-0.5"
            dangerouslySetInnerHTML={{ __html: seg.html }}
          />
        );
      })}
    </span>
  );
}
