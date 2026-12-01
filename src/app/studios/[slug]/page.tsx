import { notFound } from 'next/navigation';
import { STUDIOS } from '@/data/studios';
import { StudiosPage } from '@/components/studios/StudiosPage';
import { findSetIndex } from '@/lib/studios/photos';
import { buildJsonLd, buildMetadata, jsonLdScript } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return STUDIOS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<'/studios/[slug]'>) {
  const { slug } = await params;
  const i = findSetIndex(slug);
  return i < 0 ? {} : buildMetadata(STUDIOS[i]);
}

export default async function Page({ params }: PageProps<'/studios/[slug]'>) {
  const { slug } = await params;
  const i = findSetIndex(slug);
  if (i < 0) notFound();
  return (
    <>
      <StudiosPage initialIndex={i} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(buildJsonLd()) }} />
    </>
  );
}
