import { beforeEach, describe, expect, it } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StudiosPage } from './StudiosPage';

const visiblePanels = () => [...document.querySelectorAll('article[id^="set-"]')].filter((a) => !a.closest('[hidden]')).map((a) => a.id);
const backdropImgs = () => [...document.querySelectorAll<HTMLImageElement>('.backdrop img')];
const shownBackdrop = () => document.querySelector<HTMLImageElement>('.backdrop img.is-on');
const strip = () => screen.getByRole('navigation', { name: 'All studio sets' });
const thumb = (name: RegExp) => within(strip()).getByRole('link', { name });

beforeEach(() => window.history.replaceState(null, '', '/studios'));

describe('StudioExplorer', () => {
  it('renders a thumbnail link for every set', () => {
    render(<StudiosPage initialIndex={0} />);
    const links = within(strip()).getAllByRole('link');
    expect(links).toHaveLength(9);
    expect(links[7]).toHaveAttribute('href', '/studios/the-study');
    expect(links[7]).toHaveAccessibleName(/^The Study ?, Studio Republik, SZR, 1 guest$/);
    expect(links[0]).toHaveAttribute('aria-current', 'true');
  });

  it('selects a set in place and updates the URL', async () => {
    render(<StudiosPage initialIndex={0} />);
    await userEvent.click(thumb(/^The Study/));
    expect(visiblePanels()).toEqual(['set-the-study']);
    expect(window.location.pathname).toBe('/studios/the-study');
    expect(thumb(/^The Study/)).toHaveAttribute('aria-current', 'true');
    await userEvent.click(thumb(/^View/));
    expect(window.location.pathname).toBe('/studios');
  });

  it('cycles photos with next/previous and wraps', async () => {
    render(<StudiosPage initialIndex={0} />);
    const dots = () => screen.getAllByRole('button', { name: /^Photo \d of 3$/ });
    const next = screen.getByRole('button', { name: 'Next photo' });
    await userEvent.click(next);
    expect(dots()[1]).toHaveAttribute('aria-current', 'true');
    await userEvent.click(next);
    await userEvent.click(next);
    expect(dots()[0]).toHaveAttribute('aria-current', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Previous photo' }));
    expect(dots()[2]).toHaveAttribute('aria-current', 'true');
  });

  it('creates the video only when Play is pressed, and removes it on set change', async () => {
    const { container } = render(<StudiosPage initialIndex={0} />);
    expect(container.querySelector('video')).toBeNull();
    const play = screen.getByRole('button', { name: 'Play video' });
    await userEvent.click(play);
    const video = container.querySelector('video')!;
    expect(video).not.toBeNull();
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.getAttribute('playsinline')).not.toBeNull();
    expect(video.src).toContain('/storage/v1/object/public/setup-videos/view-loop-720.mp4');
    expect(screen.getByRole('button', { name: 'Pause video' })).toBeInTheDocument();
    await userEvent.click(thumb(/^Aura/));
    expect(container.querySelector('video')).toBeNull();
  });

  it('ignores stale image load: only the latest selection can appear', async () => {
    render(<StudiosPage initialIndex={0} />);
    await userEvent.click(thumb(/^Aura/));
    await userEvent.click(thumb(/^Delegate/));
    const aura = backdropImgs().find((i) => i.src.includes('1778708792093314000'));
    if (aura) act(() => fireEvent.load(aura));
    expect(shownBackdrop()?.src).not.toContain('1778708792093314000');
    const delegate = backdropImgs().find((i) => i.src.includes('1778709827972718000'))!;
    act(() => fireEvent.load(delegate));
    expect(shownBackdrop()?.src).toContain('1778709827972718000');
  });

  it('shows a named placeholder when the backdrop image fails', async () => {
    render(<StudiosPage initialIndex={0} />);
    await userEvent.click(thumb(/^Amber/));
    const amber = backdropImgs().find((i) => i.src.includes('amber-1'))!;
    act(() => fireEvent.error(amber));
    expect(document.querySelector('.backdrop')).toHaveTextContent('Amber');
  });

  it('reports a video failure and falls back to the photo', async () => {
    const { container } = render(<StudiosPage initialIndex={0} />);
    await userEvent.click(screen.getByRole('button', { name: 'Play video' }));
    act(() => fireEvent.error(container.querySelector('video')!));
    expect(container.querySelector('video')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('Video unavailable');
  });

  it('shows the video failure to sighted users, not only to screen readers', async () => {
    const { container } = render(<StudiosPage initialIndex={0} />);
    await userEvent.click(screen.getByRole('button', { name: 'Play video' }));
    act(() => fireEvent.error(container.querySelector('video')!));
    expect(screen.getByRole('status')).not.toHaveClass('sr-only');
  });

  it('changes photo with arrow keys, except while focus is in the strip', async () => {
    render(<StudiosPage initialIndex={0} />);
    const dots = () => screen.getAllByRole('button', { name: /^Photo \d of 3$/ });
    await userEvent.keyboard('{ArrowRight}');
    expect(dots()[1]).toHaveAttribute('aria-current', 'true');
    thumb(/^Aura/).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(dots()[1]).toHaveAttribute('aria-current', 'true');
  });

  it('thumbnail image failure shows the set name placeholder', () => {
    render(<StudiosPage initialIndex={0} />);
    const aura = thumb(/^Aura/);
    act(() => fireEvent.error(aura.querySelector('img')!));
    expect(aura.querySelector('img')).toBeNull();
    expect(aura.querySelector('.set-thumb-fallback')).toHaveTextContent('Aura');
  });

  it('Play toggle is a plain button whose label states the action', async () => {
    render(<StudiosPage initialIndex={0} />);
    const play = screen.getByRole('button', { name: 'Play video' });
    expect(play).not.toHaveAttribute('aria-pressed');
    await userEvent.click(play);
    expect(screen.getByRole('button', { name: 'Pause video' })).not.toHaveAttribute('aria-pressed');
  });
});
