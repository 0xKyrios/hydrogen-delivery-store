import type {JsonLd} from '~/lib/utils/seoJsonLd';

interface SeoJsonLdProps {
  data: JsonLd | JsonLd[];
  nonce?: string;
}

/**
 * Escapes JSON string for safe embedding in HTML <script> tags.
 * Prevents XSS attacks by escaping sequences that could break out of the script context.
 */
export function escapeJsonForHtml(json: string): string {
  return json
    .replace(/<\//g, '<\\/') // All closing tags (not just </script>)
    .replace(/<!--/g, '<\\!--') // HTML comment start
    .replace(/-->/g, '--\\>') // HTML comment end
    .replace(/]]>/g, ']]\\>') // CDATA end marker
    .replace(/\u2028/g, '\\u2028') // Line separator (valid JSON, breaks <script>)
    .replace(/\u2029/g, '\\u2029'); // Paragraph separator (valid JSON, breaks <script>)
}

export function SeoJsonLd({data, nonce}: SeoJsonLdProps) {
  const json = escapeJsonForHtml(JSON.stringify(data));

  return (
    <script
      type="application/ld+json"
      nonce={nonce}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{__html: json}}
    />
  );
}
