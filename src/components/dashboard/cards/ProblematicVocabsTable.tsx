'use client';

import { TOP_PROBLEMATIC_LIMIT } from '@/constants/statistics';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { errorRateStatusConfig, getErrorRateTextClass } from '@/features/dashboard/utils/statusConfig';
import { Button } from '@/shared/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/shared/ui/tabs';
import type { TProblematicLanguage } from '@/types/statistics';
import type { TTextTarget } from '@/types/vocab-list';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import type { ProblematicVocabsTableProps } from '@/types';

function getDefinition(target: TTextTarget | undefined): string {
  if (!target) {
    return '—';
  }
  const part = target.wordType?.name
    ? `${target.wordType.name}. ${target.explanationTarget || target.explanationSource || ''}`.trim()
    : (target.explanationTarget || target.explanationSource || target.textTarget || '—');
  return part || target.textTarget || '—';
}

function toErrorRatePct(errorRate: number): number {
  return Math.round(errorRate * 100);
}

function languageLabel(language: TProblematicLanguage): string {
  return language.sourceLanguageName ?? language.sourceLanguageCode.toUpperCase();
}

export function ProblematicVocabsTable({ languages, itemsByLang }: ProblematicVocabsTableProps) {
  const t = useTranslations('dashboard');
  const [activeCode, setActiveCode] = useState(languages[0]?.sourceLanguageCode ?? '');

  if (languages.length === 0) {
    return (
      <Card className="overflow-hidden border-0 bg-card shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl font-bold text-foreground">{t('problematic.title')}</CardTitle>
          <p className="text-sm text-muted-foreground">{t('problematic.subtitle')}</p>
        </CardHeader>
        <CardContent className="p-6 max-md:p-4">
          <p className="text-center text-sm text-muted-foreground">
            {t('problematic.empty')}
          </p>
        </CardContent>
      </Card>
    );
  }

  // Fall back to the first language if the active code somehow no longer exists.
  // languages is non-empty here (guarded above), so languages[0] is defined.
  const activeLanguage = languages.find(language => language.sourceLanguageCode === activeCode) ?? languages[0]!;
  const activeCodeSafe = activeLanguage.sourceLanguageCode;

  const sortedData = [...(itemsByLang[activeCodeSafe] ?? [])]
    .sort((a, b) => b.errorRate - a.errorRate)
    .slice(0, TOP_PROBLEMATIC_LIMIT);

  // Shared by the table (md and up) and the card list (below md), so both show the same values.
  const rows = sortedData.map(item => ({
    item,
    errorRatePct: toErrorRatePct(item.errorRate),
    statusStyle: errorRateStatusConfig[item.healthStatus],
    definition: getDefinition(item.vocab.textTargets?.[0]),
  }));

  const totalAvailable = activeLanguage.total;
  const practiceCount = Math.min(totalAvailable, TOP_PROBLEMATIC_LIMIT);
  const showingSubset = totalAvailable > TOP_PROBLEMATIC_LIMIT;

  return (
    <Card className="overflow-hidden border-0 bg-card shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row">
          <div className="min-w-0 flex-1">
            <CardTitle className="text-xl font-bold text-foreground">{t('problematic.title')}</CardTitle>
            <p className="text-sm text-muted-foreground">
              {t('problematic.subtitle')}
              {showingSubset ? ` ${t('problematic.showing', { shown: sortedData.length, total: totalAvailable })}` : null}
            </p>
          </div>
          {practiceCount > 0 && (
            <Button asChild className="shrink-0 rounded-xl font-semibold max-md:h-11 max-md:w-full">
              <Link href={`/vocab-trainer?preset=problematic&sourceLanguageCode=${encodeURIComponent(activeCodeSafe)}`}>
                {t('problematic.practice', { count: practiceCount })}
              </Link>
            </Button>
          )}
        </div>
        <Tabs value={activeCodeSafe} onValueChange={setActiveCode} className="mt-4 w-full">
          <TabsList variant="underline" className="max-w-full max-md:overflow-x-auto max-md:pb-px">
            {languages.map(language => (
              <TabsTrigger key={language.sourceLanguageCode} value={language.sourceLanguageCode} variant="underline" className="max-md:shrink-0 max-md:whitespace-nowrap">
                {languageLabel(language)}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent className="">
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">{t('problematic.word')}</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">{t('problematic.errorRate')}</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">{t('problematic.status')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0
                ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-6 text-center text-sm text-muted-foreground">
                        {t('problematic.emptyLanguage')}
                      </td>
                    </tr>
                  )
                : rows.map(({ item, errorRatePct, statusStyle, definition }) => (
                    <tr
                      key={item.vocabId}
                      className="border-b border-border/60 transition-colors last:border-0 hover:bg-muted/30"
                    >
                      <td className="px-4 py-2.5">
                        <div className="flex flex-col">
                          <span className="font-medium text-foreground">{item.vocab.textSource}</span>
                          <span className="mt-0.5 text-xs text-muted-foreground">{definition}</span>
                        </div>
                      </td>
                      <td className={`px-4 py-2.5 font-medium ${getErrorRateTextClass(errorRatePct)}`}>
                        {errorRatePct}
                        %
                      </td>
                      <td className="px-4 py-2.5">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyle.className}`}>
                          {t(statusStyle.labelKey)}
                        </span>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>

        {/* Phone (below md): one card per word. Same values as the table row. */}
        <div className="md:hidden">
          {rows.length === 0
            ? (
                <p className="px-1 py-6 text-center text-sm text-muted-foreground">
                  {t('problematic.emptyLanguage')}
                </p>
              )
            : (
                <ul className="flex flex-col divide-y divide-border/60">
                  {rows.map(({ item, errorRatePct, statusStyle, definition }) => (
                    <li
                      key={item.vocabId}
                      className="py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium break-words text-foreground">{item.vocab.textSource}</p>
                          <p className="mt-0.5 text-xs break-words text-muted-foreground">{definition}</p>
                        </div>
                        <span className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyle.className}`}>
                          {t(statusStyle.labelKey)}
                        </span>
                      </div>
                      <p className="mt-3 text-sm text-muted-foreground">
                        {t('problematic.errorRate')}
                        {': '}
                        <span className={`font-medium ${getErrorRateTextClass(errorRatePct)}`}>
                          {errorRatePct}
                          %
                        </span>
                      </p>
                    </li>
                  ))}
                </ul>
              )}
        </div>
      </CardContent>
    </Card>
  );
}
