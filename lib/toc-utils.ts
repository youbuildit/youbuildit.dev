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
