import { describe, it, expect } from 'vitest';
import { formatDate, getDateFormat, parseDate } from './dateText';

describe('dateText', () => {
  it('reads the order, separator and hint from the locale', () => {
    expect(getDateFormat('en-US')).toMatchObject({ order: ['month', 'day', 'year'], separator: '/', placeholder: 'mm/dd/yyyy' });
    expect(getDateFormat('en-GB').placeholder).toBe('dd/mm/yyyy');
    expect(getDateFormat('de-DE')).toMatchObject({ separator: '.', placeholder: 'dd.mm.yyyy' });
    expect(getDateFormat('ja-JP').order).toEqual(['year', 'month', 'day']);
  });

  it('formats and parses back to the same day in several locales', () => {
    const date = new Date(2026, 11, 20);
    for (const locale of ['en-US', 'en-GB', 'de-DE', 'ja-JP', 'fr-FR', 'ar-EG', 'ko-KR', 'hu-HU']) {
      expect(parseDate(formatDate(date, locale), locale)).toEqual(date);
    }
    expect(formatDate(date, 'en-GB')).toBe('20/12/2026');
    expect(formatDate(date, 'en-US')).toBe('12/20/2026');
  });

  it('accepts any separator and ISO', () => {
    expect(parseDate('20.12.2026', 'en-GB')).toEqual(new Date(2026, 11, 20));
    expect(parseDate('20 12 2026', 'en-GB')).toEqual(new Date(2026, 11, 20));
    expect(parseDate('2026-12-20', 'en-US')).toEqual(new Date(2026, 11, 20));
    expect(parseDate(' 1/2/2026 ', 'en-GB')).toEqual(new Date(2026, 1, 1));
  });

  it('rejects things that are not a real day', () => {
    for (const text of ['', '31/02/2026', '32/01/2026', '0/1/2026', '1/13/2026'.replace('1/13', '13/13'), 'tomorrow', '1/2', '1/2/3/4', '1/2/202']) {
      expect(parseDate(text, 'en-GB')).toBeNull();
    }
    expect(parseDate('29/02/2024', 'en-GB')).toEqual(new Date(2024, 1, 29));
    expect(parseDate('29/02/2025', 'en-GB')).toBeNull();
  });

  it('takes a two-digit year when finished, but not while typing', () => {
    expect(parseDate('1/1/26', 'en-GB')).toEqual(new Date(2026, 0, 1));
    expect(parseDate('1/1/26', 'en-GB', { strict: true })).toBeNull();
    expect(parseDate('1/1/2026', 'en-GB', { strict: true })).toEqual(new Date(2026, 0, 1));
  });

  it('keeps years below 100 as typed', () => {
    expect(parseDate('1/1/0099', 'en-GB')?.getFullYear()).toBe(99);
  });
});
