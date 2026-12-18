export type DatePart = 'day' | 'month' | 'year';

export interface DateFormat {
  /** Order of the parts in the locale's numeric date, e.g. ['day', 'month', 'year'] for en-GB. */
  order: DatePart[];
  separator: string;
  /** Hint such as `dd/mm/yyyy` or `mm/dd/yyyy`. */
  placeholder: string;
}

const NUMERIC: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' };
const HINT: Record<DatePart, string> = { day: 'dd', month: 'mm', year: 'yyyy' };

/** How the locale writes a numeric date, read from Intl so every locale works. */
export function getDateFormat(locale?: string): DateFormat {
  const parts = new Intl.DateTimeFormat(locale, NUMERIC).formatToParts(new Date(2006, 10, 23));
  const order = parts
    .map((p) => p.type)
    .filter((t): t is DatePart => t === 'day' || t === 'month' || t === 'year');
  const separator = parts.find((p) => p.type === 'literal')?.value.trim() || '/';
  return { order, separator, placeholder: order.map((p) => HINT[p]).join(separator) };
}

/** The numeric date the field shows and accepts back, e.g. 20/12/2026 or 12/20/2026. */
export function formatDate(date: Date, locale?: string): string {
  return new Intl.DateTimeFormat(locale, NUMERIC).format(date);
}

/** Arabic-Indic and Persian digits to ASCII, and invisible direction marks removed, so such locales still parse. */
function asciiDigits(text: string): string {
  return text
    .replace(/[\u200e\u200f\u061c]/g, '')
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export interface ParseOptions {
  /** Live typing: require a 4-digit year, so `1/1/20` is not taken as year 2020 while still being typed. */
  strict?: boolean;
}

/**
 * Reads a typed date. Accepts the locale's order with any separator (`20/12/2026`, `20.12.2026`,
 * `20 12 2026`) and ISO `2026-12-20`. Returns null for anything that is not a real calendar day.
 */
export function parseDate(text: string, locale?: string, { strict = false }: ParseOptions = {}): Date | null {
  const input = asciiDigits(text.trim());
  if (!input || /[^\d\s./\-,]/.test(input)) return null;

  let day: string | undefined;
  let month: string | undefined;
  let year: string | undefined;

  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(input);
  if (iso) {
    [, year, month, day] = iso;
  } else {
    const numbers = input.split(/[\s./\-,]+/).filter(Boolean);
    if (numbers.length !== 3) return null;
    const byPart: Partial<Record<DatePart, string>> = {};
    getDateFormat(locale).order.forEach((part, i) => {
      const text = numbers[i];
      if (text !== undefined) byPart[part] = text;
    });
    ({ day, month, year } = byPart);
  }
  if (!day || !month || !year || day.length > 2 || month.length > 2) return null;

  let y = Number(year);
  if (year.length === 2 && !strict) y += 2000;
  else if (year.length !== 4) return null;

  const date = new Date(2000, 0, 1);
  date.setFullYear(y, Number(month) - 1, Number(day));
  return date.getFullYear() === y && date.getMonth() === Number(month) - 1 && date.getDate() === Number(day)
    ? date
    : null;
}
