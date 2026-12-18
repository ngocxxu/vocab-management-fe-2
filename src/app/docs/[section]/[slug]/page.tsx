import type { Metadata } from 'next';
import { getLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { DocMarkdown, loadDocView } from '@/features/docs';

type TDocPageProps = {
  params: Promise<{ section: string; slug: string }>;
};

export async function generateMetadata({ params }: TDocPageProps): Promise<Metadata> {
  const { section, slug } = await params;
  const doc = await loadDocView(await getLocale(), section, slug);
  return { title: doc?.title ?? 'Docs' };
}

export default async function DocPage({ params }: TDocPageProps) {
  const { section, slug } = await params;
  const doc = await loadDocView(await getLocale(), section, slug);
  if (!doc) {
    notFound();
  }

  return (
    <article className="max-w-[68ch] min-w-0">
      <DocMarkdown markdown={doc.markdown} />
    </article>
  );
}
