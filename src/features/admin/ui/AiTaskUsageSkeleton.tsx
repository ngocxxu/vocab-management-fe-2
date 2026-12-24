import { Skeleton } from '@/shared/ui/skeleton';

const SKELETON_BARS = ['w-full', 'w-11/12', 'w-4/5', 'w-2/3'];

type TAiTaskUsageSkeletonProps = Readonly<{
  label: string;
}>;

/** Placeholder bars while the usage loads. The label is read aloud. The pulse stops when the user prefers reduced motion. */
export function AiTaskUsageSkeleton({ label }: TAiTaskUsageSkeletonProps) {
  return (
    <div role="status" className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <span className="sr-only">{label}</span>
      {SKELETON_BARS.map(width => (
        <Skeleton key={width} className={`h-5 ${width} motion-reduce:animate-none`} />
      ))}
    </div>
  );
}
