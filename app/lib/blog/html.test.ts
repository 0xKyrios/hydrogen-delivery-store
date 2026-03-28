import {describe, expect, it} from 'vitest';
import {
  wrapHtmlTables,
  normalizeEmbeddedMedia,
  normalizeFigures,
  normalizeContentHtml,
} from './html';

describe('wrapHtmlTables', () => {
  it('returns empty string for null/undefined input', () => {
    expect(wrapHtmlTables('')).toBe('');
  });

  it('wraps single table in responsive wrapper', () => {
    const html = '<table><tr><td>Cell</td></tr></table>';
    const result = wrapHtmlTables(html);
    expect(result).toBe(
      '<div class="blog-table-wrapper"><table><tr><td>Cell</td></tr></table></div>',
    );
  });

  it('wraps multiple tables', () => {
    const html =
      '<table><tr><td>1</td></tr></table><table><tr><td>2</td></tr></table>';
    const result = wrapHtmlTables(html);
    expect(result).toContain('blog-table-wrapper');
    expect(result.match(/blog-table-wrapper/g)?.length).toBe(2);
  });

  it('preserves table attributes', () => {
    const html =
      '<table class="data-table" border="1"><tr><td>Data</td></tr></table>';
    const result = wrapHtmlTables(html);
    expect(result).toContain('class="data-table"');
    expect(result).toContain('border="1"');
  });

  it('handles tables with complex content', () => {
    const html =
      '<table><thead><tr><th>Header</th></tr></thead><tbody><tr><td>Body</td></tr></tbody></table>';
    const result = wrapHtmlTables(html);
    expect(result).toContain('<thead>');
    expect(result).toContain('<tbody>');
  });
});

describe('normalizeEmbeddedMedia', () => {
  it('returns empty string for null/undefined input', () => {
    expect(normalizeEmbeddedMedia('')).toBe('');
  });

  it('wraps YouTube iframes in video wrapper', () => {
    const html = '<iframe src="https://www.youtube.com/embed/abc123"></iframe>';
    const result = normalizeEmbeddedMedia(html);
    expect(result).toContain('blog-video-wrapper');
    expect(result).toContain('allowfullscreen');
  });

  it('wraps Vimeo iframes in video wrapper', () => {
    const html =
      '<iframe src="https://player.vimeo.com/video/123456"></iframe>';
    const result = normalizeEmbeddedMedia(html);
    expect(result).toContain('blog-video-wrapper');
    expect(result).toContain('allowfullscreen');
  });

  it('preserves existing iframe attributes', () => {
    const html =
      '<iframe width="560" height="315" src="https://www.youtube.com/embed/test"></iframe>';
    const result = normalizeEmbeddedMedia(html);
    expect(result).toContain('width="560"');
    expect(result).toContain('height="315"');
  });

  it('wraps video elements in wrapper', () => {
    const html = '<video src="/video.mp4" controls></video>';
    const result = normalizeEmbeddedMedia(html);
    expect(result).toContain('blog-video-wrapper');
    expect(result).toContain('<video');
    expect(result).toContain('controls');
  });

  it('does not wrap non-video iframes', () => {
    const html = '<iframe src="https://example.com/embed"></iframe>';
    const result = normalizeEmbeddedMedia(html);
    expect(result).not.toContain('blog-video-wrapper');
  });
});

describe('normalizeFigures', () => {
  it('returns empty string for null/undefined input', () => {
    expect(normalizeFigures('')).toBe('');
  });

  it('adds blog-figure class to figure elements', () => {
    const html = '<figure><img src="/image.jpg" alt="Test"></figure>';
    const result = normalizeFigures(html);
    expect(result).toContain('class="blog-figure"');
  });

  it('preserves existing figure content', () => {
    const html =
      '<figure><img src="/image.jpg" alt="Test"><figcaption>Caption</figcaption></figure>';
    const result = normalizeFigures(html);
    expect(result).toContain('<figcaption>Caption</figcaption>');
  });

  it('preserves existing figure classes without duplicating class attributes', () => {
    const html =
      '<figure class="existing"><img src="/image.jpg" alt="Test"></figure>';
    const result = normalizeFigures(html);
    expect(result).toContain('class="blog-figure existing"');
    expect(result.match(/class=/g)?.length).toBe(1);
  });

  it('handles multiple figures', () => {
    const html =
      '<figure><img src="1.jpg"></figure><figure><img src="2.jpg"></figure>';
    const result = normalizeFigures(html);
    expect(result.match(/blog-figure/g)?.length).toBe(2);
  });
});

describe('normalizeContentHtml', () => {
  it('applies all transformations in order', () => {
    const html = `
      <figure><img src="/img.jpg"></figure>
      <table><tr><td>Data</td></tr></table>
      <iframe src="https://www.youtube.com/embed/test"></iframe>
    `;
    const result = normalizeContentHtml(html);

    expect(result).toContain('blog-figure');
    expect(result).toContain('blog-table-wrapper');
    expect(result).toContain('blog-video-wrapper');
    expect(result).toContain('allowfullscreen');
  });

  it('returns empty string for empty input', () => {
    expect(normalizeContentHtml('')).toBe('');
  });

  it('preserves text content', () => {
    const html = '<p>Hello world</p>';
    const result = normalizeContentHtml(html);
    expect(result).toContain('<p>Hello world</p>');
  });
});
