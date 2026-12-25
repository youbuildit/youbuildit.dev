import { expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import MDXContent from '@/components/mdx/MDXContent';
import { readSections } from '@/lib/brief';

// Intent: the approved plan, each numbered step gets a checkbox labelled with
// its title, split lists included. The tail brief, one title no longer bold.
const brief = `## Implementation Steps
### Core Functionality:
1. **Basic Line Reading**:
   - Efficiently find the last N lines without reading entire file
### Advanced Features:
2. File Following (tail -f <file>)
   - Monitor file for changes using appropriate system calls
`;

it('counts and boxes the same numbered steps, bold or not, across lists', () => {
  const sections = readSections(brief);
  render(
    <MDXContent
      content={brief}
      slug="build-your-own-tail"
      sections={sections}
      hasSolution={false}
    />
  );
  const titles = ['Basic Line Reading', 'File Following (tail -f <file>)'];
  expect(sections[0].steps.map(step => step.title)).toEqual(titles);
  const boxes = screen.getAllByRole('checkbox');
  expect(boxes).toHaveLength(2);
  titles.forEach((title, i) =>
    expect(boxes[i]).toHaveAccessibleName(`${i + 1}. ${title}`)
  );
});
