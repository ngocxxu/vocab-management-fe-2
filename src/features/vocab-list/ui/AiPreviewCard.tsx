'use client';

import type { TGeneratedResult } from '../hooks/useAIGenerate';
import { useTranslations } from 'next-intl';
import { Button } from '@/shared/ui/button';

type TAiPreviewCardProps = {
  result: TGeneratedResult;
  targetNumber: number;
  wordTypeName: string;
  onApply: () => void;
  onDismiss: () => void;
};

const AiPreviewCard: React.FC<TAiPreviewCardProps> = ({ result, targetNumber, wordTypeName, onApply, onDismiss }) => {
  const t = useTranslations('vocabList.addDialog');
  const firstExample = result.vocabExamples?.[0];

  const rows: Array<{ key: string; label: string; value: string; wide?: boolean }> = [
    { key: 'textTarget', label: t('aiPreviewTargetText'), value: result.textTarget },
    { key: 'wordType', label: t('aiPreviewWordType'), value: wordTypeName },
    { key: 'explanationSource', label: t('aiPreviewSourceExplanation'), value: result.explanationSource },
    { key: 'explanationTarget', label: t('aiPreviewTargetExplanation'), value: result.explanationTarget },
  ];

  if (firstExample) {
    rows.push({ key: 'example', label: t('aiPreviewExample'), value: `${firstExample.source} / ${firstExample.target}`, wide: true });
  }

  return (
    <div className="mb-4 rounded-lg border border-primary bg-muted p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-semibold">{t('aiPreviewTitle', { n: targetNumber })}</h4>
        <div className="flex gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={onDismiss}>
            {t('aiPreviewDismiss')}
          </Button>
          <Button type="button" size="sm" onClick={onApply}>
            {t('aiPreviewApply')}
          </Button>
        </div>
      </div>
      <dl className="grid grid-cols-1 gap-3 text-sm md:grid-cols-2">
        {rows.map(row => (
          <div key={row.key} className={row.wide ? 'md:col-span-2' : undefined}>
            <dt className="text-xs tracking-wide text-muted-foreground uppercase">{row.label}</dt>
            <dd className="mt-0.5 break-words">{row.value || '-'}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

export default AiPreviewCard;
