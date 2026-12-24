import type { ReactNode } from 'react';
import type { TAiTaskUsageLabels } from '../services/server/getAiTaskUsageLabels';
import type { TAiUsageKpis } from '../utils/ai-task-usage';
import { Bolt, CheckCircle, Stopwatch, Tuning2 } from '@solar-icons/react/ssr';
import { toLatencyMs, toRatePercent } from '../utils/ai-task-usage';

type TAiTaskUsageKpisProps = Readonly<{
  kpis: TAiUsageKpis;
  days: number;
  labels: TAiTaskUsageLabels;
}>;

/** The four headline numbers for the window: total calls, success rate, median latency and active tasks. */
export function AiTaskUsageKpis({ kpis, days, labels }: TAiTaskUsageKpisProps) {
  const successPercent = toRatePercent(kpis.successRate);
  const medianMs = toLatencyMs(kpis.medianLatencyMs);
  const p95Ms = toLatencyMs(kpis.p95LatencyMs);
  const failures = kpis.totalCalls - kpis.okCalls;
  const idleTasks = kpis.totalTasks - kpis.activeTasks;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        icon={<Bolt weight="BoldDuotone" size={18} aria-hidden="true" className="text-primary" />}
        title={labels.kpi.totalCalls}
        value={String(kpis.totalCalls)}
        detail={`${labels.windowLabel(days)} · ${labels.utcBadge}`}
      />
      <KpiCard
        icon={<CheckCircle weight="BoldDuotone" size={18} aria-hidden="true" className="text-primary" />}
        title={labels.kpi.successRate}
        value={successPercent === null ? labels.noValue : labels.percent(successPercent)}
        detail={`${labels.successDetail(kpis.okCalls)} · ${labels.failuresDetail(failures)}`}
      />
      <KpiCard
        icon={<Stopwatch weight="BoldDuotone" size={18} aria-hidden="true" className="text-primary" />}
        title={labels.kpi.medianLatency}
        value={medianMs === null ? labels.noLatency : labels.latency(medianMs)}
        detail={p95Ms === null ? labels.noLatency : labels.latencyDetail(p95Ms)}
      />
      <KpiCard
        icon={<Tuning2 weight="BoldDuotone" size={18} aria-hidden="true" className="text-primary" />}
        title={labels.kpi.activeTasks}
        value={`${kpis.activeTasks} / ${kpis.totalTasks}`}
        detail={labels.idleDetail(idleTasks)}
      />
    </div>
  );
}

type TKpiCardProps = Readonly<{
  icon: ReactNode;
  title: string;
  value: string;
  detail: string;
}>;

function KpiCard({ icon, title, value, detail }: TKpiCardProps) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-muted-foreground">
        <span>{title}</span>
        {icon}
      </div>
      <p className="text-3xl font-bold text-foreground tabular-nums">{value}</p>
      <p className="text-xs text-muted-foreground tabular-nums">{detail}</p>
    </div>
  );
}
