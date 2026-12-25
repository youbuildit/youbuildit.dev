import type { Element, ElementContent, Root } from 'hast';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { slugify } from '@/lib/toc-utils';

export interface Step {
  id: string;
  title: string;
}

export interface Section {
  id: string;
  text: string;
  steps: Step[];
}

const textOf = (node: ElementContent): string =>
  'value' in node ? node.value : node.children.map(textOf).join('');

const tagOf = (node: Root['children'][number]) =>
  node.type === 'element' ? node.tagName : '';

// The step's title as one <strong>: its bold opening, else its first line.
function titleOf(item: Element) {
  const holder = (item.children.find(c => tagOf(c) === 'p') ?? item) as Element;
  const parts = holder.children as ElementContent[];
  const start = parts.findIndex(c => textOf(c).trim());
  const block = parts.findIndex(c => ['ul', 'ol', 'pre'].includes(tagOf(c)));
  const end = block < 0 ? parts.length : block;
  if (start < 0 || start >= end) return;
  const first = parts[start] as Element;
  if (first.tagName === 'strong') {
    // A colon left alone beside the checkbox's label reads as a slip.
    if (textOf(holder).trim() === `${textOf(first)}:`)
      holder.children = [first];
    return first;
  }
  const title: Element = {
    type: 'element',
    tagName: 'strong',
    properties: {},
    children: parts.slice(start, end),
  };
  parts.splice(start, end - start, title);
  return title;
}

// Reads a brief's second-level sections and their "Steps" lists, flags step
// titles and ends each section with a <footer>, which Markdown never produces.
// The section list and the rendered brief share it, so they cannot disagree.
function markBrief(tree: Root) {
  const sections: Section[] = [];
  const children: Root['children'] = [];
  const close = () => {
    if (sections.length)
      children.push({
        type: 'element',
        tagName: 'footer',
        properties: { dataSection: sections.length - 1 },
        children: [],
      });
  };
  for (const node of tree.children) {
    const section = sections.at(-1);
    if (tagOf(node) === 'h2') {
      const text = textOf(node as Element).trim();
      if (!/table of contents/i.test(text)) {
        close();
        sections.push({ id: slugify(text), text, steps: [] });
      }
    } else if (tagOf(node) === 'ol' && section?.text.endsWith('Steps')) {
      const list = node as Element;
      list.properties.className = ['brief-steps'];
      let number = Number(list.properties.start ?? 1);
      for (const item of list.children.filter(c => tagOf(c) === 'li')) {
        const title = titleOf(item as Element);
        if (title) {
          const words = textOf(title).trim();
          title.properties.dataStep = `${sections.length - 1}.${section.steps.length}`;
          title.properties.dataNumber = number;
          // Titles, not positions, so a mark stays put when others move.
          section.steps.push({
            id: `step:${section.id}/${slugify(words)}`,
            title: words,
          });
        }
        number++;
      }
    }
    children.push(node);
  }
  close();
  tree.children = children;
  return sections;
}

// react-markdown keeps raw HTML as text, so this must too.
const parser = unified()
  .use(remarkParse)
  .use(remarkRehype, { allowDangerousHtml: true });

export const readSections = (content: string): Section[] =>
  markBrief(parser.runSync(parser.parse(content)) as Root);

export const rehypeBrief = () => (tree: Root) => void markBrief(tree);
