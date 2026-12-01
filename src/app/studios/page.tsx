import { StudiosPage } from '@/components/studios/StudiosPage';
import { buildJsonLd, buildMetadata, jsonLdScript } from '@/lib/seo';

export const metadata = buildMetadata(null);

export default function Page() {
  return (
    <>
      <StudiosPage initialIndex={0} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(buildJsonLd()) }} />
    </>
  );
}
