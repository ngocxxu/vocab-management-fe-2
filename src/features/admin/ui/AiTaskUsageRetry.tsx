'use client';

import { RefreshCircle } from '@solar-icons/react/ssr';
import { useRouter } from 'next/navigation';
import { Button } from '@/shared/ui/button';

type TAiTaskUsageRetryProps = Readonly<{
  label: string;
}>;

/** Asks the server to render the page again, which runs the usage request once more. */
export function AiTaskUsageRetry({ label }: TAiTaskUsageRetryProps) {
  const router = useRouter();

  return (
    <Button type="button" variant="outline" size="sm" onClick={() => router.refresh()}>
      <RefreshCircle weight="BoldDuotone" size={16} aria-hidden="true" />
      {label}
    </Button>
  );
}
