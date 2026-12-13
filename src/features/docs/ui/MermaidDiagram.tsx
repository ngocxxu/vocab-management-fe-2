'use client';

import { useEffect, useId, useState } from 'react';
import { useTheme } from '@/hooks/useTheme';

type TDiagramState
  = | { status: 'loading' }
    | { status: 'ready'; svg: string }
    | { status: 'error' };

// Mermaid is imported inside the effect, so it loads only on docs pages that contain a diagram.
export function MermaidDiagram({ chart }: Readonly<{ chart: string }>) {
  const reactId = useId();
  const { theme } = useTheme();
  const [state, setState] = useState<TDiagramState>({ status: 'loading' });

  useEffect(() => {
    let isCurrent = true;
    // useId returns characters that are not valid in every DOM id, so strip them.
    const renderId = `mermaid${reactId.replace(/[^a-z0-9]/gi, '')}`;

    async function renderDiagram() {
      try {
        const { default: mermaid } = await import('mermaid');
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: theme === 'dark' ? 'dark' : 'default',
        });
        const { svg } = await mermaid.render(renderId, chart);
        if (isCurrent) {
          setState({ status: 'ready', svg });
        }
      } catch {
        // Mermaid leaves its failed render in <body>; remove it so it is not shown on the page.
        document.getElementById(`d${renderId}`)?.remove();
        if (isCurrent) {
          setState({ status: 'error' });
        }
      }
    }

    renderDiagram();
    return () => {
      isCurrent = false;
    };
  }, [chart, reactId, theme]);

  if (state.status === 'ready') {
    // The SVG comes from mermaid with securityLevel 'strict', which sanitises its output.
    return (
      <div
        className="mb-5 overflow-x-auto rounded-xl border border-border bg-background p-4 [&_svg]:mx-auto [&_svg]:h-auto [&_svg]:max-w-full"
        // eslint-disable-next-line react-dom/no-dangerously-set-innerhtml -- mermaid sanitises this SVG with DOMPurify when securityLevel is 'strict'
        dangerouslySetInnerHTML={{ __html: state.svg }}
      />
    );
  }

  if (state.status === 'error') {
    // Show the source, so a broken diagram is visible instead of blank.
    return (
      <pre className="mb-5 overflow-x-auto rounded-xl border border-border bg-muted p-4 font-mono text-sm text-foreground">
        {chart}
      </pre>
    );
  }

  return <div aria-hidden="true" className="mb-5 h-48 animate-pulse rounded-xl bg-muted" />;
}
