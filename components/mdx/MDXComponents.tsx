import React, { isValidElement, ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Components } from 'react-markdown';
import CodeBlock from './CodeBlock';
import { slugify } from '@/lib/toc-utils';

// Helper function to extract text content from React children
export function getTextContent(children: ReactNode): string {
  if (typeof children === 'string') {
    return children;
  }
  if (Array.isArray(children)) {
    return children.map(getTextContent).join('');
  }
  if (children && typeof children === 'object' && 'props' in children) {
    return getTextContent(
      (children as { props: { children: ReactNode } }).props.children
    );
  }
  return '';
}

// A heading links to itself, so its address can be shared.
function heading(Tag: 'h1' | 'h2' | 'h3' | 'h4', classes: string) {
  return function Heading({
    children,
    ...props
  }: React.HTMLAttributes<HTMLHeadingElement>) {
    const id = slugify(getTextContent(children));
    return (
      <Tag id={id} className={`text-foreground ${classes}`} {...props}>
        <Link
          href={`#${id}`}
          className="no-underline hover:underline text-foreground"
        >
          {children}
        </Link>
      </Tag>
    );
  };
}

function CodeComponent(props: React.ComponentProps<'code'>) {
  return (
    <code
      className="bg-secondary px-2 py-1 rounded text-sm font-mono text-secondary-foreground border border-border"
      {...props}
    />
  );
}

// Fenced blocks arrive as a <pre> around one <code>; inline code never does.
export function PreComponent({
  children,
  fold,
}: React.ComponentProps<'pre'> & { fold?: boolean }) {
  const { className, children: code } = isValidElement<
    React.ComponentProps<'code'>
  >(children)
    ? children.props
    : { className: '', children };
  return (
    <CodeBlock
      fold={fold}
      code={getTextContent(code).replace(/\n$/, '')}
      language={/language-([\w+-]+)/.exec(className ?? '')?.[1] ?? 'text'}
    />
  );
}

const MDXComponents: Components = {
  // Headings
  h1: heading('h1', 'text-3xl font-bold mb-6 mt-8'),
  h2: heading('h2', 'text-2xl font-semibold mb-4 mt-8'),
  h3: heading('h3', 'text-xl font-semibold mb-3 mt-6'),
  h4: heading('h4', 'text-lg font-semibold mb-2 mt-4'),

  // Text elements
  p: ({ children, ...props }) => (
    <p className="text-foreground leading-7 mb-4" {...props}>
      {children}
    </p>
  ),

  // Lists - with proper styling
  ul: ({ children, ...props }) => (
    <ul
      className="list-disc list-outside ml-6 text-foreground mb-6 space-y-2"
      {...props}
    >
      {children}
    </ul>
  ),

  ol: ({ children, ...props }) => (
    <ol
      className="list-decimal list-outside ml-6 text-foreground mb-6 space-y-2"
      {...props}
    >
      {children}
    </ol>
  ),

  li: ({ children, ...props }) => (
    <li className="text-foreground leading-6" {...props}>
      {children}
    </li>
  ),

  // Links
  a: ({ href, children, ...props }) => {
    if (!href) {
      return (
        <span className="text-[var(--brand)]" {...props}>
          {children}
        </span>
      );
    }

    const isExternal = href.startsWith('http');

    if (isExternal) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[var(--brand)] hover:text-green-600 underline transition-colors"
          {...props}
        >
          {children}
        </a>
      );
    }

    return (
      <Link
        href={href}
        className="text-[var(--brand)] hover:text-green-600 underline transition-colors"
        {...props}
      >
        {children}
      </Link>
    );
  },

  // Code
  code: CodeComponent,

  pre: PreComponent,

  // Blockquote
  blockquote: ({ children, ...props }) => (
    <blockquote
      className="border-l-4 border-[var(--brand)] pl-6 py-2 my-6 italic text-muted-foreground bg-secondary"
      {...props}
    >
      {children}
    </blockquote>
  ),

  // Tables
  table: ({ children, ...props }) => (
    <div
      className="overflow-x-auto mb-6"
      tabIndex={0}
      role="group"
      aria-label="Table"
    >
      <table
        className="min-w-full divide-y divide-border border border-border rounded-lg"
        {...props}
      >
        {children}
      </table>
    </div>
  ),

  thead: ({ children, ...props }) => (
    <thead className="bg-secondary" {...props}>
      {children}
    </thead>
  ),

  tbody: ({ children, ...props }) => (
    <tbody className="bg-card divide-y divide-border" {...props}>
      {children}
    </tbody>
  ),

  tr: ({ children, ...props }) => <tr {...props}>{children}</tr>,

  th: ({ children, ...props }) => (
    <th
      className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider"
      {...props}
    >
      {children}
    </th>
  ),

  td: ({ children, ...props }) => (
    <td
      className="px-6 py-4 whitespace-nowrap text-sm text-card-foreground"
      {...props}
    >
      {children}
    </td>
  ),

  // Strong/Bold
  strong: ({ children, ...props }) => (
    <strong className="font-semibold text-foreground" {...props}>
      {children}
    </strong>
  ),

  // Emphasis/Italic
  em: ({ children, ...props }) => (
    <em className="italic" {...props}>
      {children}
    </em>
  ),

  // Horizontal rule
  hr: ({ ...props }) => <hr className="my-8 border-border" {...props} />,

  // Images
  img: ({ src, alt, ...props }) => {
    if (!src || typeof src !== 'string') {
      return null;
    }

    // For external images or images that might not work with Next.js Image,
    // fall back to regular img tag
    const isExternalImage =
      src.startsWith('http://') || src.startsWith('https://');

    if (isExternalImage) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt || ''}
          className="max-w-full h-auto rounded-lg shadow-sm mb-6"
          {...props}
        />
      );
    }

    // For local images, use Next.js Image component
    return (
      <div className="mb-6">
        <Image
          src={src}
          alt={alt || ''}
          width={800}
          height={400}
          className="rounded-lg shadow-sm"
          style={{ width: '100%', height: 'auto' }}
          unoptimized // Add this for compatibility
        />
      </div>
    );
  },
};

export default MDXComponents;
