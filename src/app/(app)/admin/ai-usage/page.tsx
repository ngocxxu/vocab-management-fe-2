import { AiTaskUsageSection, parseAiUsageDays, parseAiUsageFilter, parseAiUsageQuery } from '@/features/admin';
import { verifyUser } from '@/actions';
import { getExpiredSessionRedirect } from '@/utils/auth-error';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

type TAdminAiUsagePageProps = Readonly<{
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}>;

/** The AI usage tab. The window, the filter and the search text are read from the URL, so each view can be linked. */
export default async function AdminAiUsagePage({ searchParams }: TAdminAiUsagePageProps) {
  const user = await verifyUser();
  if (!user) {
    redirect(getExpiredSessionRedirect('/admin/ai-usage'));
  }

  const params = await searchParams;

  // An invalid ?days= value falls back to the default window and is flagged inside the block.
  return (
    <AiTaskUsageSection
      usageWindow={parseAiUsageDays(params.days)}
      filter={parseAiUsageFilter(params.status)}
      query={parseAiUsageQuery(params.q)}
    />
  );
}
