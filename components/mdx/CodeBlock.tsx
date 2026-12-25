import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import CopyButton from '@/components/docs/CopyButton';
import CodeFold from './CodeFold';

// The theme's CDATA grey falls below 4.5 to 1 on its own background.
const theme = { ...vscDarkPlus, cdata: { color: '#9a9a9a' } };

export default function CodeBlock({
  code,
  language,
  fold,
}: {
  code: string;
  language: string;
  fold?: boolean;
}) {
  const lines = code.split('\n').length;
  const sample = (
    // The scrolling element takes focus so arrow keys can scroll it.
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
  );
  return (
    <figure className="brief-code">
      <figcaption>
        <span>{language}</span>
        <CopyButton key={code} text={code} />
      </figcaption>
      {fold && lines > 60 ? (
        <CodeFold lines={lines}>{sample}</CodeFold>
      ) : (
        sample
      )}
    </figure>
  );
}
