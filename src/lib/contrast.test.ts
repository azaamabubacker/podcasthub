import { describe, expect, it } from 'vitest';
import { contrastRatio } from './contrast';

describe('design token contrast (spec §6)', () => {
  it('computes WCAG ratios', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
  });
  it('secondary text, primary and CTA text meet AA; focus ring meets 3:1', () => {
    expect(contrastRatio('#C3C7D1', '#0A0C13')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#74A3E4', '#0A0C13')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#FFFFFF', '#0066D6')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#F5B82E', '#0A0C13')).toBeGreaterThanOrEqual(3);
  });
});
