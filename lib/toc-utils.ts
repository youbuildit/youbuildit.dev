// Utility functions for extracting headings and generating table of contents

// Headings and the section list must share these ids.
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
}

// Following a link scrolls; this brings keyboard focus along.
export function focusTarget(id: string) {
  document.getElementById(id)?.focus({ preventScroll: true });
}

export interface HeadingData {
  level: number;
  text: string;
  id: string;
}

// Extract headings from markdown content
export function extractHeadings(content: string): HeadingData[] {
  const headings: HeadingData[] = [];
  const lines = content.split('\n');

  for (const line of lines) {
    // Match markdown headings (## Header, ### Header, etc.)
    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2].trim();
      const id = slugify(text);

      // Skip the Table of Contents heading itself
      if (!text.toLowerCase().includes('table of contents')) {
        headings.push({ level, text, id });
      }
    }
  }

  return headings;
}
