import type { TAiTaskUsageLabels } from '../services/server/getAiTaskUsageLabels';
import { ClockCircle, DangerTriangle } from '@solar-icons/react/ssr';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { AiTaskUsageRetry } from './AiTaskUsageRetry';

type TAiTaskUsageFailureProps = Readonly<{
  status: 'rate-limited' | 'error';
  labels: TAiTaskUsageLabels;
}>;

/** A failed load. A rate limit and a generic error each get their own copy and icon, and both offer a retry. */
export function AiTaskUsageFailure({ status, labels }: TAiTaskUsageFailureProps) {
  const isRateLimited = status === 'rate-limited';
  const Icon = isRateLimited ? ClockCircle : DangerTriangle;

  return (
    <Alert variant={isRateLimited ? 'default' : 'destructive'}>
      <Icon weight="BoldDuotone" size={16} aria-hidden="true" />
      <AlertDescription className="flex flex-wrap items-center justify-between gap-3 text-foreground">
        <span>{isRateLimited ? labels.rateLimited : labels.loadError}</span>
        <AiTaskUsageRetry label={labels.retry} />
      </AlertDescription>
    </Alert>
  );
}
