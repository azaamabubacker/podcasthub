import { STUDIOS } from '@/data/studios';
import { Header } from '@/components/site/Header';
import { Backdrop } from './Backdrop';
import { SetPanel } from './SetPanel';

export function StudiosPage({ initialIndex }: { initialIndex: number }) {
  const initial = STUDIOS[initialIndex];
  return (
    <>
      <a href="#sets" className="skip-link">
        Skip to studio list
      </a>
      <div className="app-shell">
        <Backdrop set={initial} />
        <Header />
        <main id="main" className="stage">
          <h1 className="sr-only">PodcastHub studios in Dubai</h1>
          <div className="info" aria-live="polite">
            {STUDIOS.map((s, i) => (
              <SetPanel key={s.slug} set={s} index={i} hidden={i !== initialIndex} />
            ))}
          </div>
        </main>
        <nav id="sets" aria-label="All studio sets" className="strip" />
      </div>
    </>
  );
}
