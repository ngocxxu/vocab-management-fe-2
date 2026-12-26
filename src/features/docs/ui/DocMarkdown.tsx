import type { Components } from 'react-markdown';
import { isValidElement } from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { MermaidDiagram } from './MermaidDiagram';

const linkClass = 'font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary';

type TDocImageSize = {
  width: number;
  height: number;
};

// Pixel size of each screenshot in public/docs/guide. Explicit sizes let the
// browser reserve the space before the image loads, so the page does not jump.
const DOC_IMAGE_SIZES: Record<string, TDocImageSize> = {
  '/docs/guide/classic-trainer-1.png': { width: 336, height: 650 },
  '/docs/guide/connect-ai-1.png': { width: 1456, height: 816 },
  '/docs/guide/dashboard-1.png': { width: 1568, height: 646 },
  '/docs/guide/dashboard-2.png': { width: 1184, height: 130 },
  '/docs/guide/library-1.png': { width: 1456, height: 816 },
  '/docs/guide/notifications-1.png': { width: 1456, height: 816 },
  '/docs/guide/profile-1.png': { width: 1456, height: 816 },
  '/docs/guide/profile-2.png': { width: 1456, height: 816 },
  '/docs/guide/spaced-repetition-1.png': { width: 1456, height: 738 },
  '/docs/guide/subjects-1.png': { width: 1456, height: 748 },
  '/docs/guide/vocab-list-1.png': { width: 1568, height: 420 },
};

const components: Components = {
  h1: ({ children }) => (
    <h1 className="mb-6 text-[26px] font-bold tracking-tight text-foreground max-md:leading-tight md:text-4xl">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="mt-12 mb-4 border-t border-border pt-8 text-2xl font-semibold text-foreground">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-8 mb-3 text-lg font-semibold text-foreground">{children}</h3>
  ),
  p: ({ children }) => <p className="mb-5 leading-relaxed text-muted-foreground max-md:text-[15px]">{children}</p>,
  ul: ({ children }) => (
    <ul className="mb-5 list-disc space-y-2 pl-6 text-muted-foreground marker:text-primary max-md:text-[15px]">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-5 list-decimal space-y-2 pl-6 text-muted-foreground marker:text-primary max-md:text-[15px]">{children}</ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
  blockquote: ({ children }) => (
    <blockquote className="mb-5 rounded-r-xl border-l-4 border-primary bg-muted/40 px-5 py-3 text-foreground">
      {children}
    </blockquote>
  ),
  pre: ({ children }) => {
    // A mermaid block becomes a diagram, so it must not sit inside a <pre>.
    if (isValidElement<{ className?: unknown; children?: unknown }>(children) && String(children.props.className ?? '').includes('language-mermaid')) {
      return <MermaidDiagram chart={String(children.props.children ?? '').trim()} />;
    }

    return (
      <pre className="mb-5 max-w-full overflow-x-auto rounded-xl border border-border bg-muted p-4 text-sm leading-relaxed text-foreground [&_code]:bg-transparent [&_code]:p-0">
        {children}
      </pre>
    );
  },
  code: ({ children }) => (
    <code className="rounded-md border border-foreground/15 bg-foreground/8 px-1.5 py-0.5 font-mono text-[0.9em] font-medium text-foreground">{children}</code>
  ),
  img: ({ src, alt }) => {
    const imageSrc = typeof src === 'string' ? src : '';
    const size: TDocImageSize | undefined = DOC_IMAGE_SIZES[imageSrc];
    return (
      // eslint-disable-next-line @next/next/no-img-element -- Guide screenshots are static files with explicit sizes; the image optimizer is not needed
      <img
        src={imageSrc}
        alt={alt ?? ''}
        width={size?.width}
        height={size?.height}
        loading="lazy"
        decoding="async"
        className="mb-5 h-auto max-w-full rounded-xl border border-border"
      />
    );
  },
  table: ({ children }) => (
    <div className="mb-5 max-w-full overflow-x-auto rounded-xl border border-foreground/20">
      <table className="w-full border-collapse text-left text-sm max-md:text-[13px]">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-muted/60 text-foreground">{children}</thead>,
  th: ({ children }) => <th className="border-b border-foreground/20 px-4 py-2.5 font-semibold">{children}</th>,
  td: ({ children }) => (
    <td className="border-t border-foreground/15 px-4 py-2.5 align-top text-muted-foreground [&_code]:whitespace-nowrap">{children}</td>
  ),
  a: ({ href = '', children }) => (
    /^https?:\/\//.test(href)
      ? <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>
      : <Link href={href} className={linkClass}>{children}</Link>
  ),
};

export function DocMarkdown({ markdown }: Readonly<{ markdown: string }>) {
  return <ReactMarkdown components={components} remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>;
}
