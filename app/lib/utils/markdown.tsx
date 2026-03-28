import { Fragment, type ReactNode } from 'react';

/**
 * Simple hash function for generating stable keys from content
 */
function hashString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(36);
}

/**
 * Parses markdown bold syntax (**text**) and returns React nodes
 */
export function parseMarkdownBold(text: string): ReactNode {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  let boldCount = 0;
  let textCount = 0;

  return parts.map((part) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      boldCount += 1;
      const content = part.slice(2, -2);
      return <strong key={`bold-${boldCount}-${hashString(content)}`}>{content}</strong>;
    }
    textCount += 1;
    return <Fragment key={`text-${textCount}-${hashString(part)}`}>{part}</Fragment>;
  });
}

/**
 * Renders paragraphs with markdown bold syntax support
 */
export function renderFormattedParagraphs(text: string): ReactNode[] {
  let paragraphCount = 0;

  return text.split('\n\n').map((paragraph) => {
    paragraphCount += 1;
    return <p key={`para-${paragraphCount}-${hashString(paragraph)}`}>{parseMarkdownBold(paragraph)}</p>;
  });
}
