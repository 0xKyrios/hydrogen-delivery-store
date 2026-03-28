export function wrapHtmlTables(html: string): string {
  if (!html) return '';

  const wrappedOpenTags = html.replace(
    /<table\b/gi,
    '<div class="blog-table-wrapper"><table',
  );

  return wrappedOpenTags.replace(/<\/table>/gi, '</table></div>');
}

export function normalizeEmbeddedMedia(html: string): string {
  if (!html) return '';

  let result = html;

  // Wrap YouTube/Vimeo iframes with video wrapper and ensure allowfullscreen
  result = result.replace(
    /<iframe\b([^>]*)src=["']([^"']*(?:youtube|vimeo)[^"']*)["']([^>]*)><\/iframe>/gi,
    '<div class="blog-video-wrapper"><iframe$1src="$2"$3 allowfullscreen></iframe></div>',
  );

  // Wrap native video elements
  result = result.replace(
    /<video\b([^>]*)>/gi,
    '<div class="blog-video-wrapper"><video$1>',
  );
  result = result.replace(/<\/video>/gi, '</video></div>');

  return result;
}

export function normalizeFigures(html: string): string {
  if (!html) return '';

  return html.replace(/<figure\b([^>]*)>/gi, (_match, attrs: string) => {
    const classMatch = attrs.match(/\bclass\s*=\s*(["'])(.*?)\1/i);

    if (!classMatch) {
      return `<figure class="blog-figure"${attrs}>`;
    }

    const quote = classMatch[1];
    const classes = classMatch[2].split(/\s+/).filter(Boolean);

    if (!classes.includes('blog-figure')) {
      classes.unshift('blog-figure');
    }

    const updatedAttrs = attrs.replace(
      /\bclass\s*=\s*(["'])(.*?)\1/i,
      `class=${quote}${classes.join(' ')}${quote}`,
    );

    return `<figure${updatedAttrs}>`;
  });
}

export function normalizeContentHtml(html: string): string {
  if (!html) return '';

  let result = html;
  result = wrapHtmlTables(result);
  result = normalizeEmbeddedMedia(result);
  result = normalizeFigures(result);

  return result;
}
