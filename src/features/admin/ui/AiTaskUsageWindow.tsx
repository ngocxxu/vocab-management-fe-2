import type { TAiTaskUsageLabels } from '../services/server/getAiTaskUsageLabels';
import type { TAiUsageWindow } from '../utils/ai-task-usage';
import Form from 'next/form';
import Link from 'next/link';
import { AI_USAGE_MAX_DAYS, AI_USAGE_MIN_DAYS, AI_USAGE_PRESET_DAYS } from '@/constants/admin';
import { Button, buttonVariants } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';

const SYSTEM_PATH = '/admin/system';
const DAYS_INPUT_ID = 'admin-system-ai-usage-days';
const DAYS_HINT_ID = 'admin-system-ai-usage-days-hint';

type TAiTaskUsageWindowProps = Readonly<{
  usageWindow: TAiUsageWindow;
  labels: TAiTaskUsageLabels;
}>;

type TPresetLinksProps = Readonly<{
  activeDays: number;
  labels: TAiTaskUsageLabels;
}>;

/** Links to the preset windows. Each one is a plain link, so a click is one navigation. */
function PresetLinks({ activeDays, labels }: TPresetLinksProps) {
  return (
    <div role="group" aria-label={labels.windowControl} className="flex flex-wrap gap-2">
      {AI_USAGE_PRESET_DAYS.map((days) => {
        const isActive = days === activeDays;

        return (
          <Link
            key={days}
            href={`${SYSTEM_PATH}?days=${days}`}
            prefetch={false}
            scroll={false}
            aria-current={isActive ? 'true' : undefined}
            className={buttonVariants({ variant: isActive ? 'default' : 'outline', size: 'sm' })}
          >
            {labels.presetDays(days)}
          </Link>
        );
      })}
    </div>
  );
}

type TDaysFormProps = Readonly<{
  usageWindow: TAiUsageWindow;
  labels: TAiTaskUsageLabels;
}>;

/** A GET form for a custom number of days. It has noValidate, so the hint below explains a bad value instead of the browser. */
function DaysForm({ usageWindow, labels }: TDaysFormProps) {
  const hasError = !usageWindow.isValid;

  return (
    <Form action={SYSTEM_PATH} scroll={false} noValidate className="flex flex-wrap items-end gap-2">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={DAYS_INPUT_ID}>{labels.customLabel}</Label>
        <Input
          key={usageWindow.raw}
          id={DAYS_INPUT_ID}
          name="days"
          type="number"
          min={AI_USAGE_MIN_DAYS}
          max={AI_USAGE_MAX_DAYS}
          step={1}
          inputMode="numeric"
          defaultValue={usageWindow.raw}
          aria-invalid={hasError ? true : undefined}
          aria-describedby={hasError ? DAYS_HINT_ID : undefined}
          className="w-24"
        />
      </div>
      <Button type="submit" variant="outline" size="sm">{labels.apply}</Button>
    </Form>
  );
}

/** The window controls: preset links, a custom days field, and a hint when the URL value is not a valid window. */
export function AiTaskUsageWindow({ usageWindow, labels }: TAiTaskUsageWindowProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3 shadow-sm md:flex-row md:flex-wrap md:items-end md:justify-between">
      <PresetLinks activeDays={usageWindow.days} labels={labels} />
      <DaysForm usageWindow={usageWindow} labels={labels} />
      {usageWindow.isValid
        ? null
        : (
            <p id={DAYS_HINT_ID} role="status" className="w-full text-sm text-muted-foreground">
              {labels.invalidDays(labels.windowLabel(usageWindow.days))}
            </p>
          )}
    </div>
  );
}
