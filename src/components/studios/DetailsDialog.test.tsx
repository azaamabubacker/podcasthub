import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StudiosPage } from './StudiosPage';

const detailsButton = (slug: string) => within(document.getElementById(`set-${slug}`)!).getByRole('button', { name: 'Details' });

beforeEach(() => window.history.replaceState(null, '', '/studios'));

describe('DetailsDialog', () => {
  it('opens with the selected set’s full description and features', async () => {
    render(<StudiosPage initialIndex={2} />);
    await userEvent.click(detailsButton('delegate'));
    const dialog = screen.getByRole('dialog', { name: 'Delegate' });
    expect(dialog).toHaveTextContent('An executive boardroom configuration with four-seat capacity');
    expect(dialog).toHaveTextContent('Corporate & Premium');
    expect(within(dialog).getByText('4-Seat Boardroom')).toBeInTheDocument();
  });

  it('shows the placeholder for a set without copy', async () => {
    render(<StudiosPage initialIndex={4} />);
    await userEvent.click(detailsButton('podcasthub-x-dunkin'));
    expect(screen.getByRole('dialog', { name: 'PodcastHub x Dunkin' })).toHaveTextContent('Description coming soon.');
  });

  it('closes on Escape and returns focus to the Details button', async () => {
    render(<StudiosPage initialIndex={0} />);
    const btn = detailsButton('view');
    await userEvent.click(btn);
    const dialog = screen.getByRole('dialog', { name: 'View' });
    fireEvent(dialog, new Event('cancel'));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(btn).toHaveFocus();
  });

  it('closes with the Close button', async () => {
    render(<StudiosPage initialIndex={0} />);
    await userEvent.click(detailsButton('view'));
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
