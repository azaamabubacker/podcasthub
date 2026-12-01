import { describe, expect, it } from 'vitest';
import { formatHours, titleCase } from './format';

describe('titleCase', () => {
  it('title-cases the uppercase taglines from the source', () => {
    expect(titleCase('CORPORATE & PREMIUM')).toBe('Corporate & Premium');
    expect(titleCase('SOLO & FOCUSED')).toBe('Solo & Focused');
    expect(titleCase(null)).toBeNull();
  });
});

describe('formatHours', () => {
  it('renders 24h opening hours as a short 12h label', () => {
    expect(formatHours({ days: 'Mon–Sat', opens: '10:00', closes: '22:00' })).toBe('Mon–Sat · 10 AM – 10 PM');
    expect(formatHours({ days: 'Mon–Sat', opens: '11:00', closes: '20:00' })).toBe('Mon–Sat · 11 AM – 8 PM');
  });
});
