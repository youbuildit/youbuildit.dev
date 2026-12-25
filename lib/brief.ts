import type { Element, ElementContent, Root } from 'hast';
import { extractHeadings, slugify } from '@/lib/toc-utils';

export interface Step {
  id: string;
  title: string;
}

export interface Section {
  id: string;
  text: string;
  steps: Step[];
}

// The second-level sections of a brief, and the numbered steps of those whose
// heading ends in "Steps".
export function readSections(content: string): Section[] {
  // Fenced samples can hold lines that look like headings or steps.
  const parts = content
    .replace(/^ *```[\s\S]*?^ *```/gm, '')
    .split(/^(?=## )/m);
  const sections: Section[] = [];
  for (const part of parts) {
    const [heading] = extractHeadings(part);
    if (heading?.level !== 2) continue;
    const { id, text } = heading;
    const items = text.endsWith('Steps')
      ? part.matchAll(/^\d+[.)] +(?:\*\*(.+?)\*\*|(.+))/gm)
      : [];
    const steps = Array.from(items, ([, bold, plain]) => {
      const title = bold ?? plain;
      // Titles, not positions, so a mark stays on its step when others move.
      return { id: `step:${id}/${slugify(title)}`, title };
    });
    sections.push({ id, text, steps });
  }
  return sections;
}

const textOf = (node: ElementContent): string =>
  node.type === 'text'
    ? node.value
    : node.type === 'element'
      ? node.children.map(textOf).join('')
      : '';

const isElement = (node: unknown, tag: string): node is Element =>
  (node as Element).type === 'element' && (node as Element).tagName === tag;

// Flags each step's title and closes each section with a <footer>, which
// Markdown itself never produces.
export function rehypeBrief(sections: Section[]) {
  return () => (tree: Root) => {
    const children: Root['children'] = [];
    let at = -1;
    let step = 0;
    const close = () => {
      if (at >= 0)
        children.push({
          type: 'element',
          tagName: 'footer',
          properties: { dataSection: at },
          children: [],
        });
    };
    for (const node of tree.children) {
      if (isElement(node, 'h2')) {
        const found = sections.findIndex(s => s.id === slugify(textOf(node)));
        if (found >= 0) {
          close();
          at = found;
          step = 0;
        }
      }
      if (isElement(node, 'ol') && sections[at]?.steps.length) {
        node.properties.className = ['brief-steps'];
        let number = Number(node.properties.start ?? 1);
        for (const item of node.children.filter(c => isElement(c, 'li'))) {
          const holder = item.children.find(c => isElement(c, 'p')) ?? item;
          const title = holder.children.find(c => textOf(c).trim());
          if (title && isElement(title, 'strong')) {
            title.properties.dataStep = `${at}.${step++}`;
            title.properties.dataNumber = number++;
            // A colon left alone beside the checkbox's label reads as a slip.
            if (textOf(holder).trim() === `${textOf(title)}:`)
              holder.children = [title];
          }
        }
      }
      children.push(node);
    }
    close();
    tree.children = children;
  };
}
