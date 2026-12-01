import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { useSwipe } from './useSwipe';

function Zone({ onSwipe }: { onSwipe: (d: 1 | -1) => void }) {
  const handlers = useSwipe(onSwipe);
  return (
    <div data-testid="zone" {...handlers}>
      <button type="button">btn</button>
    </div>
  );
}

const swipe = (el: Element, from: [number, number], to: [number, number], pointerType = 'touch') => {
  fireEvent.pointerDown(el, { clientX: from[0], clientY: from[1], pointerType, pointerId: 1 });
  fireEvent.pointerUp(el, { clientX: to[0], clientY: to[1], pointerType, pointerId: 1 });
};

describe('useSwipe', () => {
  it('maps a left swipe to next and a right swipe to previous', () => {
    const onSwipe = vi.fn();
    const { getByTestId } = render(<Zone onSwipe={onSwipe} />);
    swipe(getByTestId('zone'), [300, 200], [220, 205]);
    swipe(getByTestId('zone'), [100, 200], [180, 195]);
    expect(onSwipe.mock.calls).toEqual([[1], [-1]]);
  });

  it('ignores vertical drags, short moves and mouse pointers', () => {
    const onSwipe = vi.fn();
    const { getByTestId } = render(<Zone onSwipe={onSwipe} />);
    swipe(getByTestId('zone'), [200, 100], [230, 220]);
    swipe(getByTestId('zone'), [200, 100], [180, 100]);
    swipe(getByTestId('zone'), [300, 100], [100, 100], 'mouse');
    expect(onSwipe).not.toHaveBeenCalled();
  });

  it('ignores gestures that start on a button', () => {
    const onSwipe = vi.fn();
    const { getByRole } = render(<Zone onSwipe={onSwipe} />);
    swipe(getByRole('button'), [300, 100], [100, 100]);
    expect(onSwipe).not.toHaveBeenCalled();
  });
});
