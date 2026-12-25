import ReactMarkdown, { type Components } from 'react-markdown';
import MDXComponents, { PreComponent, getTextContent } from './MDXComponents';
import { SectionEnd, StepBox } from './Marks';
import { rehypeBrief, type Section } from '@/lib/brief';

const Heading = MDXComponents.h2 as React.ElementType;
const Strong = MDXComponents.strong as React.ElementType;

export default function MDXContent({
  content,
  slug,
  sections,
  hasSolution,
}: {
  content: string;
  slug: string;
  sections: Section[];
  hasSolution: boolean;
}) {
  const components: Components = {
    ...MDXComponents,
    // The page's section list takes the place of the brief's own contents.
    h2: ({ children }) =>
      /table of contents/i.test(getTextContent(children)) ? null : (
        <Heading tabIndex={-1}>{children}</Heading>
      ),
    pre: props => <PreComponent {...props} fold />,
    strong: props => {
      const { 'data-step': place, 'data-number': number } = props as {
        'data-step'?: string;
        'data-number'?: number;
      };
      const [at, index] = place?.split('.').map(Number) ?? [];
      const step = sections[at]?.steps[index];
      return step ? (
        <StepBox slug={slug} section={sections[at]} step={step}>
          {number}. {props.children}
        </StepBox>
      ) : (
        <Strong {...props} />
      );
    },
    footer: props => {
      const at = Number((props as { 'data-section'?: number })['data-section']);
      return (
        <SectionEnd
          slug={slug}
          section={sections[at]}
          next={
            sections[at + 1] ??
            (hasSolution
              ? { id: 'reference-solution', text: 'Reference solution' }
              : undefined)
          }
        />
      );
    },
  };
  return (
    <ReactMarkdown
      components={components}
      rehypePlugins={[rehypeBrief(sections)]}
    >
      {content}
    </ReactMarkdown>
  );
}
