'use client';

import { useEffect, useId, useState } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { DiagramViewer } from './DiagramViewer';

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
          // SVG text, not HTML labels: an HTML label sits in a foreignObject that clips any text wider
          // than its box, and that is what cut the labels. SVG text is never clipped by its box.
          htmlLabels: false,
          fontFamily: 'var(--font-sans)',
          themeVariables: { fontSize: '14px' },
          flowchart: { useMaxWidth: true, padding: 12 },
          sequence: { useMaxWidth: true },
        });
        // Mermaid measures label widths with the font it has at that moment. Wait for the page font,
        // so the boxes are sized for the real font and not a fallback.
        await document.fonts.ready;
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
    return <DiagramViewer svg={state.svg} />;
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
