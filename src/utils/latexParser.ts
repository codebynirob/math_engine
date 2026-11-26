export interface LatexSegment {
  type: 'text' | 'inline' | 'block';
  content: string;
}

/**
 * Splits a string containing inline `$...$` and block `$$...$$` LaTeX expressions
 * into ordered segments for safe rendering with KaTeX.
 */
export function parseLatexSegments(input: string): LatexSegment[] {
  if (!input) {
    return [];
  }

  const segments: LatexSegment[] = [];
  let cursor = 0;
  const len = input.length;

  while (cursor < len) {
    const nextDollar = input.indexOf('$', cursor);
    if (nextDollar === -1) {
      const remaining = input.slice(cursor);
      if (remaining) {
        segments.push({ type: 'text', content: remaining });
      }
      break;
    }

    // Handle escaped dollar signs `\$`
    if (nextDollar > 0 && input[nextDollar - 1] === '\\') {
      const before = input.slice(cursor, nextDollar - 1) + '$';
      if (segments.length > 0 && segments[segments.length - 1].type === 'text') {
        segments[segments.length - 1].content += before;
      } else {
        segments.push({ type: 'text', content: before });
      }
      cursor = nextDollar + 1;
      continue;
    }

    if (nextDollar > cursor) {
      const textChunk = input.slice(cursor, nextDollar);
      if (segments.length > 0 && segments[segments.length - 1].type === 'text') {
        segments[segments.length - 1].content += textChunk;
      } else {
        segments.push({ type: 'text', content: textChunk });
      }
    }

    // Block math $$...$$
    if (input[nextDollar + 1] === '$') {
      const closeBlock = input.indexOf('$$', nextDollar + 2);
      if (closeBlock !== -1) {
        segments.push({
          type: 'block',
          content: input.slice(nextDollar + 2, closeBlock).trim(),
        });
        cursor = closeBlock + 2;
        continue;
      }
      // Unclosed $$ treated as plain text
      segments.push({ type: 'text', content: input.slice(nextDollar) });
      break;
    }

    // Inline math $...$
    let closeInline = input.indexOf('$', nextDollar + 1);
    while (closeInline !== -1 && input[closeInline - 1] === '\\') {
      closeInline = input.indexOf('$', closeInline + 1);
    }

    if (closeInline !== -1) {
      segments.push({
        type: 'inline',
        content: input.slice(nextDollar + 1, closeInline).trim(),
      });
      cursor = closeInline + 1;
    } else {
      // Unclosed $ treated as plain text
      segments.push({ type: 'text', content: input.slice(nextDollar) });
      break;
    }
  }

  return segments;
}
