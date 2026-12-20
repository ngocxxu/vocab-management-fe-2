'use client';

import {
  Bolt,
  Cassette,
  Chart,
  Folder,
  Microphone,
  Settings,
  StarFall,
  User,
} from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';

export default function LandingFeatures() {
  const t = useTranslations('landing.features');

  return (
    <section id="features" className="scroll-mt-20 border-t border-border/80 bg-muted/50 py-20 dark:bg-muted/20">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center 2xl:max-w-4xl">
          <h2 className="font-sans text-2xl font-bold tracking-tight text-foreground sm:text-3xl 2xl:text-[4rem] 2xl:leading-tight">
            {t('title')}
          </h2>
          <p className="mt-3 font-sans text-[15px] leading-relaxed text-muted-foreground 2xl:mt-4 2xl:text-2xl">
            {t('subtitle')}
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-5xl grid-cols-1 gap-8 lg:grid-cols-3 2xl:max-w-7xl">
          <Card className="rounded-xl border border-border bg-card shadow-sm lg:col-span-2 2xl:p-6">
            <CardHeader className="flex flex-col gap-y-4 md:flex-row md:flex-nowrap md:gap-x-12">
              <div className="min-w-0 flex-1 md:min-w-[45%]">
                <div className="relative mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/15">
                  <Folder
                    size={24}
                    weight="BoldDuotone"
                    className="text-primary"
                  />
                  <Settings
                    size={14}
                    weight="BoldDuotone"
                    className="absolute top-0.5 right-0.5 text-primary"
                  />
                </div>
                <CardTitle className="font-sans text-lg font-bold tracking-tight text-card-foreground 2xl:text-3xl">
                  {t('libraryTitle')}
                </CardTitle>
                <p className="mt-2 font-sans text-[13px] leading-relaxed text-muted-foreground 2xl:mt-3 2xl:text-lg">
                  {t('libraryBody')}
                </p>
              </div>
              <div className="mt-auto min-w-0 flex-1 space-y-2 rounded-lg bg-muted/40 p-3 md:min-w-[50%]">
                {[
                  { from: '🇺🇸', to: '🇻🇳', label: t('pairVi'), active: true, opacity: 100 },
                  { from: '🇺🇸', to: '🇯🇵', label: t('pairJa'), active: false, opacity: 80 },
                  { from: '🇺🇸', to: '🇰🇷', label: t('pairKo'), active: false, opacity: 60 },
                ].map(({ from, to, label, active, opacity }) => (
                  <div
                    key={label}
                    className={`flex items-center gap-3 rounded-lg bg-card px-4 py-3 shadow-sm ${opacity === 60 ? 'opacity-60' : ''} ${opacity === 20 ? 'opacity-30' : ''}`}
                  >
                    <span className="text-lg leading-none 2xl:text-xl">{from}</span>
                    <span className="text-foreground">→</span>
                    <span className="text-lg leading-none 2xl:text-xl">{to}</span>
                    <span
                      className={`ml-auto min-w-0 font-sans text-sm 2xl:text-lg ${active ? 'font-semibold text-foreground' : 'font-normal text-foreground'}`}
                    >
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </CardHeader>
          </Card>

          <Card className="col-span-1 rounded-xl border border-border bg-card shadow-sm 2xl:p-6">
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-warning/20">
                <Bolt
                  size={24}
                  weight="BoldDuotone"
                  className="text-warning"
                />
              </div>
              <CardTitle className="font-sans text-lg font-bold tracking-tight text-card-foreground 2xl:text-3xl">
                {t('trainerTitle')}
              </CardTitle>
              <p className="font-sans text-[13px] leading-relaxed text-muted-foreground 2xl:text-lg">
                {t('trainerBody')}
              </p>
              <div className="mt-3 flex items-center gap-3 rounded-lg bg-warning px-4 py-3 2xl:mt-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-warning/90">
                  <Microphone size={20} weight="BoldDuotone" className="text-warning-foreground" />
                </div>
                <span className="text-sm font-medium tracking-wide text-warning-foreground uppercase">
                  {t('listening')}
                </span>
                <div className="ml-auto flex items-end gap-0.5">
                  {['h-3', 'h-5', 'h-7', 'h-5', 'h-3'].map((h, i) => (
                    <div key={i} className={`w-1 rounded bg-warning-foreground/90 ${h}`} />
                  ))}
                </div>
              </div>
            </CardHeader>
          </Card>
        </div>

        <div className="mx-auto mt-12 grid max-w-5xl gap-8 md:grid-cols-3 2xl:max-w-7xl">
          <Card className="rounded-xl border border-border bg-card shadow-sm 2xl:p-6">
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-success">
                <Chart
                  size={24}
                  weight="BoldDuotone"
                  className="text-success-foreground"
                />
              </div>
              <CardTitle className="font-sans text-lg font-bold tracking-tight text-card-foreground 2xl:text-3xl">
                {t('analyticsTitle')}
              </CardTitle>
              <p className="font-sans text-[13px] leading-relaxed text-muted-foreground 2xl:text-lg">
                {t('analyticsBody')}
              </p>
              <div className="mt-4 flex items-end gap-1">
                {['h-2', 'h-4', 'h-6', 'h-8', 'h-10'].map(h => (
                  <div
                    key={h}
                    className={`min-w-0 flex-1 rounded bg-success/90 ${h}`}
                  />
                ))}
              </div>
            </CardHeader>
          </Card>

          <Card className="rounded-xl border border-border bg-card p-6 shadow-sm md:col-span-2 2xl:p-6 2xl:px-10">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
              <div className="space-y-4">
                <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-primary shadow-md">
                  <StarFall size={24} weight="BoldDuotone" className="text-primary-foreground" />
                </div>
                <h3 className="font-sans text-2xl font-bold tracking-tight text-foreground 2xl:text-3xl">
                  {t('contextTitle')}
                </h3>
                <p className="font-sans text-base leading-relaxed text-muted-foreground 2xl:text-lg">
                  {t.rich('contextBody', {
                    accent: chunks => (
                      <span className="text-primary underline">{chunks}</span>
                    ),
                  })}
                </p>
                <div className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  <span className="font-sans text-sm font-normal text-foreground">
                    {t('level')}
                  </span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted">
                    <User size={18} weight="BoldDuotone" className="text-muted-foreground" />
                  </div>
                  <div className="rounded-lg bg-muted px-4 py-3">
                    <p className="font-sans text-base text-foreground">
                      {t('question')}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <div className="flex flex-1 flex-col overflow-hidden rounded-lg bg-primary">
                    <p className="px-4 py-3 font-sans text-base text-primary-foreground">
                      {t.rich('answer', {
                        hl: chunks => (
                          <span className="text-primary-foreground/80 underline">{chunks}</span>
                        ),
                      })}
                    </p>
                    <div className="border-t border-primary-foreground/20 px-4 py-2">
                      <div className="flex items-center gap-2 text-xs font-medium tracking-wide text-primary-foreground uppercase">
                        <Bolt size={12} weight="BoldDuotone" />
                        {t('tailored')}
                      </div>
                    </div>
                  </div>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/80">
                    <Cassette size={18} weight="BoldDuotone" className="text-primary-foreground" />
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
