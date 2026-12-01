import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { StudiosPage } from './StudiosPage';

describe('StudiosPage (server render)', () => {
  it('renders all 9 sets into the HTML with only the initial one visible', () => {
    const { container } = render(<StudiosPage initialIndex={7} />);
    const articles = container.querySelectorAll('article[id^="set-"]');
    expect(articles).toHaveLength(9);
    const visible = [...articles].filter((a) => !a.closest("[hidden]")).map((a) => a.id);
    expect(visible).toEqual(['set-the-study']);
  });

  it('links the visible set to its own booking page with a descriptive name', () => {
    render(<StudiosPage initialIndex={7} />);
    const study = document.getElementById('set-the-study')!;
    const cta = within(study).getByRole('link', { name: /^Book this set ?: The Study \(opens booking\.podcasthub\.ae in a new tab\)$/ });
    expect(cta).toHaveAttribute('href', 'https://booking.podcasthub.ae/set?setup=6ad0f71b-3f42-4901-80e6-a4c3b8363c2f');
    expect(cta).toHaveAttribute('target', '_blank');
  });

  it('shows a placeholder instead of inventing Dunkin copy', () => {
    render(<StudiosPage initialIndex={0} />);
    expect(document.getElementById('set-podcasthub-x-dunkin')).toHaveTextContent('Description coming soon.');
  });

  it('has exactly one page heading and one h2 per set', () => {
    render(<StudiosPage initialIndex={0} />);
    expect(screen.getAllByRole('heading', { level: 1, hidden: true })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, hidden: true })).toHaveTextContent('PodcastHub studios in Dubai');
    expect(document.querySelectorAll('article h2')).toHaveLength(9);
  });

  it('shows hours, capacity and the shared-room note for the visible set', () => {
    render(<StudiosPage initialIndex={1} />);
    const aura = document.getElementById('set-aura')!;
    expect(aura).toHaveTextContent('1–5 guests');
    expect(aura).toHaveTextContent('Mon–Sat · 10 AM – 10 PM');
    expect(aura).toHaveTextContent('Shares a room with Amber');
    expect(aura).toHaveTextContent('Golden & Cinematic');
  });
});
