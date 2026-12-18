import type { VocabTrainerContentProps } from '@/types/vocab-trainer';
import { PAGE_CONTAINER_CLASS } from '@/components/shared/page-layout';
import { cn } from '@/libs/utils';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { VocabTrainerList } from './index';

const VocabTrainerContent = async ({ initialData, initialLanguagesData, currentUser, loadError }: VocabTrainerContentProps) => {
  const t = await getTranslations('trainer.breadcrumb');

  return (
    <div
      className="min-h-screen bg-background"
      suppressHydrationWarning
    >
      <div
        className={cn(PAGE_CONTAINER_CLASS, 'max-md:pt-2')}
        suppressHydrationWarning
      >
        <Breadcrumb className="mb-6 max-md:mb-3">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild className="max-md:-my-3 max-md:inline-flex max-md:items-center max-md:py-3">
                <Link href="/dashboard">{t('dashboard')}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{t('trainer')}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <VocabTrainerList
          initialData={initialData}
          initialLanguagesData={initialLanguagesData}
          currentUser={currentUser}
          loadError={loadError}
        />
      </div>
    </div>
  );
};

export default VocabTrainerContent;
