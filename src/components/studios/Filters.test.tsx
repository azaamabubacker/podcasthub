import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StudiosPage } from './StudiosPage';

const strip = () => screen.getByRole('navigation', { name: 'All studio sets' });
const thumbs = () => within(strip()).getAllByRole('link');
const dimmed = () => thumbs().filter((t) => t.getAttribute('data-dim') === 'true').length;
const group = (name: string) => screen.getByRole('group', { name });
const visiblePanel = () => [...document.querySelectorAll('article[id^="set-"]')].find((a) => !a.closest('[hidden]'))!.id;

beforeEach(() => window.history.replaceState(null, '', '/studios'));

describe('Filters', () => {
  it('offers labelled toggle groups with Any/All pressed by default', () => {
    render(<StudiosPage initialIndex={0} />);
    expect(within(group('Filter by location')).getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
    expect(within(group('Filter by guests')).getByRole('button', { name: 'Any' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('9 of 9 sets match')).toBeInTheDocument();
  });

  it('dims non-matching sets and moves the selection to the first match', async () => {
    render(<StudiosPage initialIndex={0} />);
    await userEvent.click(within(group('Filter by location')).getByRole('button', { name: 'DIFC' }));
    expect(dimmed()).toBe(8);
    expect(visiblePanel()).toBe('set-podcasthub-x-dunkin');
    expect(screen.getByText('1 of 9 sets match')).toBeInTheDocument();
  });

  it('keeps dimmed sets focusable and selectable', async () => {
    render(<StudiosPage initialIndex={0} />);
    await userEvent.click(within(group('Filter by guests')).getByRole('button', { name: '5' }));
    const view = thumbs()[0];
    expect(view).toHaveAttribute('data-dim', 'true');
    await userEvent.click(view);
    expect(visiblePanel()).toBe('set-view');
  });

  it('shows an empty state with reset, without changing the selection', async () => {
    render(<StudiosPage initialIndex={0} />);
    await userEvent.click(within(group('Filter by guests')).getByRole('button', { name: '5' }));
    expect(visiblePanel()).toBe('set-aura');
    await userEvent.click(within(group('Filter by location')).getByRole('button', { name: 'SZR' }));
    expect(screen.getByText('No sets match. Try fewer guests.')).toBeInTheDocument();
    expect(visiblePanel()).toBe('set-aura');
    expect(dimmed()).toBe(9);
    await userEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(dimmed()).toBe(0);
    expect(screen.getByText('9 of 9 sets match')).toBeInTheDocument();
  });
});
