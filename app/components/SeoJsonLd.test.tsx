import {describe, expect, it} from 'vitest';
import {escapeJsonForHtml} from './SeoJsonLd';

describe('escapeJsonForHtml', () => {
  it('passes through basic JSON unchanged', () => {
    const json = '{"name":"Test Product","price":"29.99"}';
    expect(escapeJsonForHtml(json)).toBe(json);
  });

  it('escapes closing script tags', () => {
    const json = '{"content":"</script><script>alert(1)</script>"}';
    const escaped = escapeJsonForHtml(json);

    expect(escaped).not.toContain('</script>');
    expect(escaped).toContain('<\\/script>');
  });

  it('escapes all closing tags (not just script)', () => {
    const json = '{"html":"</div></span></style>"}';
    const escaped = escapeJsonForHtml(json);

    expect(escaped).not.toContain('</');
    expect(escaped).toBe('{"html":"<\\/div><\\/span><\\/style>"}');
  });

  it('escapes HTML comment start', () => {
    const json = '{"content":"<!--comment"}';
    const escaped = escapeJsonForHtml(json);

    expect(escaped).not.toContain('<!--');
    expect(escaped).toContain('<\\!--');
  });

  it('escapes HTML comment end', () => {
    const json = '{"content":"-->"}';
    const escaped = escapeJsonForHtml(json);

    expect(escaped).not.toContain('-->');
    expect(escaped).toContain('--\\>');
  });

  it('escapes CDATA end marker', () => {
    const json = '{"content":"]]>"}';
    const escaped = escapeJsonForHtml(json);

    expect(escaped).not.toContain(']]>');
    expect(escaped).toContain(']]\\>');
  });

  it('escapes Unicode line separator (U+2028)', () => {
    const json = `{"content":"line1\u2028line2"}`;
    const escaped = escapeJsonForHtml(json);

    expect(escaped).not.toContain('\u2028');
    expect(escaped).toContain('\\u2028');
  });

  it('escapes Unicode paragraph separator (U+2029)', () => {
    const json = `{"content":"para1\u2029para2"}`;
    const escaped = escapeJsonForHtml(json);

    expect(escaped).not.toContain('\u2029');
    expect(escaped).toContain('\\u2029');
  });

  it('handles multiple XSS vectors in one string', () => {
    const json = `{"attack":"</script><!--\u2028]]>-->"}`;
    const escaped = escapeJsonForHtml(json);

    expect(escaped).not.toContain('</script>');
    expect(escaped).not.toContain('<!--');
    expect(escaped).not.toContain('\u2028');
    expect(escaped).not.toContain(']]>');
    expect(escaped).not.toContain('-->');
  });

  it('is case-insensitive for closing tags', () => {
    const json = '{"content":"</SCRIPT></Script></sCrIpT>"}';
    const escaped = escapeJsonForHtml(json);

    // All variations should be escaped (the </  is what gets replaced)
    expect(escaped).not.toContain('</');
  });
});
