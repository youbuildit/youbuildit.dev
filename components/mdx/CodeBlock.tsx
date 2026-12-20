import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import CopyButton from '@/components/docs/CopyButton';

// The theme's CDATA grey falls below 4.5 to 1 on its own background.
const theme = { ...vscDarkPlus, cdata: { color: '#9a9a9a' } };

export default function CodeBlock({
  code,
  language,
}: {
  code: string;
  language: string;
}) {
  return (
    <figure className="brief-code">
      <figcaption>
        <span>{language}</span>
        <CopyButton key={code} text={code} />
      </figcaption>
      {/* The scrolling element takes focus so arrow keys can scroll it. */}
      <SyntaxHighlighter
        style={theme}
        language={language}
        PreTag="pre"
        tabIndex={0}
        role="group"
        aria-label={`${language} code`}
        customStyle={{ margin: 0, borderRadius: 0 }}
      >
        {code}
      </SyntaxHighlighter>
    </figure>
  );
}
