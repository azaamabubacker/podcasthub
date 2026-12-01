import { STUDIOS } from '@/data/studios';
import { Header } from '@/components/site/Header';
import { SetPanel } from './SetPanel';
import { StudioExplorer } from './StudioExplorer';

export function StudiosPage({ initialIndex }: { initialIndex: number }) {
  return (
    <>
      <a href="#sets" className="skip-link">
        Skip to studio list
      </a>
      <StudioExplorer
        initialIndex={initialIndex}
        header={<Header />}
        panels={STUDIOS.map((s, i) => (
          <SetPanel key={s.slug} set={s} index={i} />
        ))}
      />
    </>
  );
}
