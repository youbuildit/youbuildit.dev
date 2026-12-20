import { describe, it, expect } from 'vitest';
import { slugify, extractHeadings } from '../toc-utils';

describe('slugify', () => {
  it('should convert text to lowercase', () => {
    expect(slugify('Hello World')).toBe('hello-world');
  });

  it('should replace spaces with hyphens', () => {
    expect(slugify('This is a test')).toBe('this-is-a-test');
  });

  it('should remove special characters', () => {
    expect(slugify('Hello! @World#')).toBe('hello-world');
  });

  it('should replace multiple spaces with single hyphen', () => {
    expect(slugify('Hello    World')).toBe('hello-world');
  });

  it('should remove leading and trailing hyphens', () => {
    expect(slugify('  Hello World  ')).toBe('hello-world');
  });

  it('should handle underscores', () => {
    expect(slugify('hello_world_test')).toBe('hello-world-test');
  });

  it('should handle mixed case with special chars', () => {
    expect(slugify('Getting Started (Part 1)')).toBe('getting-started-part-1');
  });
});

describe('extractHeadings', () => {
  it('should extract h1 headings', () => {
    const content = '# Main Title\nSome content';
    const result = extractHeadings(content);
    expect(result).toEqual([
      { level: 1, text: 'Main Title', id: 'main-title' },
    ]);
  });

  it('should extract multiple heading levels', () => {
    const content = `# Title
## Subtitle
### Sub-subtitle`;
    const result = extractHeadings(content);
    expect(result).toEqual([
      { level: 1, text: 'Title', id: 'title' },
      { level: 2, text: 'Subtitle', id: 'subtitle' },
      { level: 3, text: 'Sub-subtitle', id: 'sub-subtitle' },
    ]);
  });

  it('should skip Table of Contents heading', () => {
    const content = `# Main Title
## Table of Contents
## Real Heading`;
    const result = extractHeadings(content);
    expect(result).toEqual([
      { level: 1, text: 'Main Title', id: 'main-title' },
      { level: 2, text: 'Real Heading', id: 'real-heading' },
    ]);
  });

  it('should handle headings with trailing whitespace', () => {
    const content = '##  Heading with spaces  ';
    const result = extractHeadings(content);
    expect(result).toEqual([
      { level: 2, text: 'Heading with spaces', id: 'heading-with-spaces' },
    ]);
  });

  it('should extract headings up to h6', () => {
    const content = `# H1
## H2
### H3
#### H4
##### H5
###### H6`;
    const result = extractHeadings(content);
    expect(result.length).toBe(6);
    expect(result[5]).toEqual({ level: 6, text: 'H6', id: 'h6' });
  });

  it('should ignore lines that are not headings', () => {
    const content = `# Real Heading
Not a heading
## Another Heading
Just text`;
    const result = extractHeadings(content);
    expect(result).toEqual([
      { level: 1, text: 'Real Heading', id: 'real-heading' },
      { level: 2, text: 'Another Heading', id: 'another-heading' },
    ]);
  });

  it('should return empty array for content without headings', () => {
    const content = 'Just some text\nNo headings here';
    const result = extractHeadings(content);
    expect(result).toEqual([]);
  });
});
