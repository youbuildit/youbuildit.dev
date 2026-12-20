import ReactMarkdown, { type Components } from 'react-markdown';
import MDXComponents, { getTextContent } from './MDXComponents';
import DoneButton from './DoneButton';
import { slugify } from '@/lib/toc-utils';

const Heading = MDXComponents.h2 as React.ElementType;

export default function MDXContent({
  content,
  slug,
}: {
  content: string;
  slug: string;
}) {
  const components: Components = {
    ...MDXComponents,
    h2: ({ children }) => {
      const title = getTextContent(children);
      // The page's section list takes the place of the brief's own contents.
      if (/table of contents/i.test(title)) return null;
      return (
        <div className="brief-section">
          <Heading tabIndex={-1}>{children}</Heading>
          <DoneButton slug={slug} id={slugify(title)} title={title} />
        </div>
      );
    },
  };
  return <ReactMarkdown components={components}>{content}</ReactMarkdown>;
}
