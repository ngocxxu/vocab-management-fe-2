import type { TAiTaskUsageGroup, TAiTaskUsageItem } from '@/types/admin';
import type { TAiTaskUsageLabels } from '../services/server/getAiTaskUsageLabels';
import { ClockCircle, DangerTriangle } from '@solar-icons/react/ssr';
import { cn } from '@/libs/utils';
import { isAiProvider, toLatencyMs, toRatePercent } from '../utils/ai-task-usage';

type TProviderModelProps = Readonly<{
  provider: string;
  model: string;
  labels: TAiTaskUsageLabels;
}>;

/** The provider name and the model id. A provider the copy does not name is shown as it is, in the mono font. */
export function ProviderModel({ provider, model, labels }: TProviderModelProps) {
  return (
    <span className="flex flex-col gap-0.5">
      <span className="font-medium text-foreground">
        {isAiProvider(provider) ? labels.provider[provider] : <span className="font-mono">{provider}</span>}
      </span>
      <span className="font-mono text-xs break-all text-muted-foreground">{model}</span>
    </span>
  );
}

type TTaskConfigLinesProps = Readonly<{
  configured: TAiTaskUsageGroup['configured'];
  effective: TAiTaskUsageGroup['effective'];
  labels: TAiTaskUsageLabels;
}>;

/** The task override, and the provider in use now with the source of that setting. */
export function TaskConfigLines({ configured, effective, labels }: TTaskConfigLinesProps) {
  const overrideText = configured ? `${labels.provider[configured.provider]} · ${configured.model}` : labels.none;
  const inUseText = effective
    ? `${labels.provider[effective.provider]} · ${effective.model} · ${labels.source[effective.source]}`
    : labels.notReady;

  return (
    <div className="mt-1 flex flex-col gap-0.5 text-xs font-normal text-muted-foreground">
      <p>{`${labels.overrideLabel}: ${overrideText}`}</p>
      <p>{`${labels.inUseLabel}: ${inUseText}`}</p>
    </div>
  );
}

/** A dash with a screen-reader note, for a value that has no data yet. The dash itself is hidden from screen readers. */
export function MissingValue({ label }: { label: string }) {
  return (
    <>
      <span aria-hidden="true">—</span>
      <span className="sr-only">{label}</span>
    </>
  );
}

type TSuccessValueProps = Readonly<{
  item: TAiTaskUsageItem;
  labels: TAiTaskUsageLabels;
}>;

/** The success rate, with the count of successful calls under it. */
export function SuccessValue({ item, labels }: TSuccessValueProps) {
  const percent = toRatePercent(item.successRate);
  if (percent === null) {
    return <MissingValue label={labels.noValue} />;
  }

  return (
    <span className="flex flex-col items-end gap-0.5">
      <span className="text-foreground">{labels.percent(percent)}</span>
      <span className="text-xs text-muted-foreground">{labels.successDetail(item.ok)}</span>
    </span>
  );
}

type TLatencyValueProps = Readonly<{
  latencyMs: number | null;
  labels: TAiTaskUsageLabels;
}>;

/** A latency in whole milliseconds. Null means no call has succeeded yet. */
export function LatencyValue({ latencyMs, labels }: TLatencyValueProps) {
  const rounded = toLatencyMs(latencyMs);
  if (rounded === null) {
    return <MissingValue label={labels.noLatency} />;
  }

  return <span>{labels.latency(rounded)}</span>;
}

type TCountValueProps = Readonly<{
  count: number;
  kind: 'timeout' | 'error';
}>;

/** A count. A non-zero timeout or error count also gets an icon, so colour is not the only signal. */
export function CountValue({ count, kind }: TCountValueProps) {
  if (count === 0) {
    return <span>{count}</span>;
  }

  const Icon = kind === 'error' ? DangerTriangle : ClockCircle;

  return (
    <span className={cn('inline-flex items-center gap-1', kind === 'error' ? 'text-foreground' : 'text-muted-foreground')}>
      <Icon weight="BoldDuotone" size={16} aria-hidden="true" className={kind === 'error' ? 'text-destructive' : undefined} />
      {count}
    </span>
  );
}
