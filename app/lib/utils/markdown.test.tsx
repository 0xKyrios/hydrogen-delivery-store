import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { parseMarkdownBold, renderFormattedParagraphs } from './markdown';

describe('parseMarkdownBold', () => {
  it('should render plain text without bold syntax', () => {
    const result = parseMarkdownBold('Hello world');
    const { container } = render(<div>{result}</div>);
    expect(container.textContent).toBe('Hello world');
    expect(container.querySelector('strong')).toBeNull();
  });

  it('should render bold text correctly', () => {
    const result = parseMarkdownBold('Hello **world**!');
    const { container } = render(<div>{result}</div>);
    expect(container.textContent).toBe('Hello world!');
    expect(container.querySelector('strong')?.textContent).toBe('world');
  });

  it('should handle multiple bold segments', () => {
    const result = parseMarkdownBold('**First** and **second**');
    const { container } = render(<div>{result}</div>);
    const strongs = container.querySelectorAll('strong');
    expect(strongs).toHaveLength(2);
    expect(strongs[0].textContent).toBe('First');
    expect(strongs[1].textContent).toBe('second');
  });

  it('should handle consecutive bold segments', () => {
    const result = parseMarkdownBold('**Bold1****Bold2**');
    const { container } = render(<div>{result}</div>);
    const strongs = container.querySelectorAll('strong');
    expect(strongs).toHaveLength(2);
    expect(strongs[0].textContent).toBe('Bold1');
    expect(strongs[1].textContent).toBe('Bold2');
  });

  it('should handle bold at start and end', () => {
    const result = parseMarkdownBold('**Start** middle **end**');
    const { container } = render(<div>{result}</div>);
    expect(container.textContent).toBe('Start middle end');
    const strongs = container.querySelectorAll('strong');
    expect(strongs).toHaveLength(2);
  });

  it('should use content-based keys for stable rendering', () => {
    const result = parseMarkdownBold('**test**');
    const { container, rerender } = render(<div>{result}</div>);
    const firstStrong = container.querySelector('strong');

    // Re-render with same content
    const result2 = parseMarkdownBold('**test**');
    rerender(<div>{result2}</div>);
    const secondStrong = container.querySelector('strong');

    // Keys should be stable for same content
    expect(firstStrong?.getAttribute('data-key')).toBe(secondStrong?.getAttribute('data-key'));
  });
});

describe('renderFormattedParagraphs', () => {
  it('should render single paragraph', () => {
    const result = renderFormattedParagraphs('Single paragraph');
    const { container } = render(<div>{result}</div>);
    const paragraphs = container.querySelectorAll('p');
    expect(paragraphs).toHaveLength(1);
    expect(paragraphs[0].textContent).toBe('Single paragraph');
  });

  it('should split text into multiple paragraphs', () => {
    const result = renderFormattedParagraphs('First paragraph\n\nSecond paragraph');
    const { container } = render(<div>{result}</div>);
    const paragraphs = container.querySelectorAll('p');
    expect(paragraphs).toHaveLength(2);
    expect(paragraphs[0].textContent).toBe('First paragraph');
    expect(paragraphs[1].textContent).toBe('Second paragraph');
  });

  it('should handle paragraphs with bold text', () => {
    const result = renderFormattedParagraphs('**Bold** paragraph\n\nAnother **bold** one');
    const { container } = render(<div>{result}</div>);
    const paragraphs = container.querySelectorAll('p');
    const strongs = container.querySelectorAll('strong');

    expect(paragraphs).toHaveLength(2);
    expect(strongs).toHaveLength(2);
    expect(strongs[0].textContent).toBe('Bold');
    expect(strongs[1].textContent).toBe('bold');
  });

  it('should handle empty lines gracefully', () => {
    const result = renderFormattedParagraphs('First\n\n\n\nSecond');
    const { container } = render(<div>{result}</div>);
    const paragraphs = container.querySelectorAll('p');
    // Empty paragraphs should still be rendered
    expect(paragraphs.length).toBeGreaterThanOrEqual(2);
  });

  it('should use content-based keys for paragraphs', () => {
    const text = 'Paragraph one\n\nParagraph two';
    const result1 = renderFormattedParagraphs(text);
    const result2 = renderFormattedParagraphs(text);

    const { container: container1 } = render(<div>{result1}</div>);
    const { container: container2 } = render(<div>{result2}</div>);

    // Same content should produce consistent keys
    expect(container1.innerHTML).toBe(container2.innerHTML);
  });
});
