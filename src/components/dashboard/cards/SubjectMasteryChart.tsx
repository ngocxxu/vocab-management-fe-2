'use client';

import { getMasteryBarClass } from '@/features/dashboard/utils/masteryThresholds';
import { cn } from '@/libs/utils';
import type { SubjectMasteryChartProps } from '@/types';
import { useTranslations } from 'next-intl';
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const SubjectMasteryChart: React.FC<SubjectMasteryChartProps> = ({ data }) => {
  const t = useTranslations('dashboard');

  if (!data || data.length === 0) {
    return (
      <Card className="h-full overflow-hidden border-0 bg-card shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl font-bold text-foreground">{t('subjectMastery.title')}</CardTitle>
        </CardHeader>
        <CardContent className="p-6 max-md:p-4">
          <div className="flex h-64 items-center justify-center text-muted-foreground">
            {t('noData')}
          </div>
        </CardContent>
      </Card>
    );
  }

  const sortedData = [...data].sort((a, b) => b.averageMastery - a.averageMastery);

  return (
    <Card className="h-full overflow-hidden border-0 bg-card shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-bold text-foreground">{t('subjectMastery.title')}</CardTitle>
      </CardHeader>
      <CardContent className="p-6 max-md:p-4">
        <div className="space-y-4">
          {sortedData.map((item) => {
            const pct = Math.round((item.averageMastery / 10) * 100);
            return (
              <div key={item.subjectId} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">{item.subjectName}</span>
                  <span className="font-medium text-foreground">{item.averageMastery.toFixed(1)}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn('h-full rounded-full transition-all duration-300', getMasteryBarClass(item.averageMastery))}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
