'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { ComponentContract } from '@vhyxui/core';
import { calendarContract } from '@vhyxui/core';
import { withAgentContract } from '@vhyxseal/react';
import { ChevronLeftIcon, ChevronRightIcon } from '@vhyxui/icons';
import styles from './Calendar.module.css';

/** Props for Calendar. */
export interface CalendarProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Selected day (controlled). `null` means nothing is selected. */
  value?: Date | null;
  /** Selected day when uncontrolled. */
  defaultValue?: Date | null;
  /** Called with the chosen day, at local midnight. */
  onChange?: (date: Date) => void;
  /** Earliest day that can be chosen. */
  min?: Date | undefined;
  /** Latest day that can be chosen. */
  max?: Date | undefined;
  /** Return true for days that cannot be chosen, e.g. weekends or booked days. */
  isDateDisabled?: ((date: Date) => boolean) | undefined;
  /** BCP 47 tag for month and weekday names. Defaults to the browser language. */
  locale?: string | undefined;
  /**
   * First column of the week: 0 is Sunday, 1 is Monday. Defaults to the first day of the week in
   * `locale` when one is given (Monday for en-GB), otherwise Sunday.
   */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | undefined;
  /** Month shown first when nothing is selected. Defaults to the current month. */
  defaultMonth?: Date | undefined;
  /** Highlights a span of days (for range pickers). Endpoints look selected; days between are tinted. */
  range?: { from: Date | null; to: Date | null };
  /** Called with the day under the pointer or keyboard focus, and `null` when it leaves the grid. */
  onDayHover?: (date: Date | null) => void;
  /** Moves focus to the selected (or today's) day when the calendar mounts, e.g. inside a popover. */
  autoFocus?: boolean;
  /** VhyxSeal contract override — merged with the default calendar contract. */
  contract?: Partial<ComponentContract>;
}

/** First day of the week in a locale, as 0 (Sunday) to 6. Sunday when the browser cannot tell. */
export function localeWeekStart(locale: string | undefined): number {
  if (!locale) return 0;
  try {
    const l = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const info = l.getWeekInfo?.() ?? l.weekInfo;
    return info ? info.firstDay % 7 : 0;
  } catch {
    return 0;
  }
}

/** True when `date` is outside `min`/`max` or matched by `isDateDisabled`. */
export function isDateBlocked(
  date: Date,
  rules: { min?: Date | undefined; max?: Date | undefined; isDateDisabled?: ((date: Date) => boolean) | undefined },
): boolean {
  const day = startOfDay(date);
  return (
    (rules.min !== undefined && day < startOfDay(rules.min)) ||
    (rules.max !== undefined && day > startOfDay(rules.max)) ||
    !!rules.isDateDisabled?.(day)
  );
}

/** The same calendar day at local midnight. Calendar works in local days, never UTC. */
export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function isSameDay(a: Date | null | undefined, b: Date | null | undefined): boolean {
  return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** Adds days at local midnight; safe across daylight-saving changes. */
export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Adds months and keeps the day when it exists, otherwise uses the last day of that month. */
export function addMonths(date: Date, months: number): Date {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(date.getDate(), last));
}

/** The weeks of a month as rows of seven days; days of other months are `null`. */
export function monthGrid(year: number, month: number, weekStartsOn: number): (Date | null)[][] {
  const lead = (new Date(year, month, 1).getDay() - weekStartsOn + 7) % 7;
  const total = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: total }, (_, i) => new Date(year, month, i + 1)),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, row) => cells.slice(row * 7, row * 7 + 7));
}

/**
 * Calendar — a month grid for choosing one day.
 *
 * Keyboard: arrows move by day or week, Home/End go to the start/end of the week, PageUp/PageDown
 * change month (with Shift, year), Enter or Space chooses. Days outside `min`/`max` or matched by
 * `isDateDisabled` are dimmed and cannot be chosen.
 *
 * @example
 * <Calendar value={date} onChange={setDate} min={new Date()} weekStartsOn={1} />
 */
const CalendarBase = React.forwardRef<HTMLDivElement, CalendarProps>(function Calendar({
  value,
  defaultValue = null,
  onChange,
  min,
  max,
  isDateDisabled,
  locale,
  weekStartsOn: weekStartsOnProp,
  defaultMonth,
  range,
  onDayHover,
  autoFocus = false,
  contract,
  className,
  ...rest
}, ref) {
  const weekStartsOn = weekStartsOnProp ?? localeWeekStart(locale);
  const controlled = value !== undefined;
  const [inner, setInner] = useState<Date | null>(defaultValue);
  const selected = controlled ? value : inner;
  const today = useMemo(() => startOfDay(new Date()), []);
  const [focused, setFocused] = useState<Date>(() => startOfDay(selected ?? defaultMonth ?? today));
  const [hasFocus, setHasFocus] = useState(false);
  const gridRef = useRef<HTMLTableElement>(null);
  const titleId = useId();
  const instanceId = `vhyx-calendar-${titleId}`;

  const lo = min && startOfDay(min);
  const hi = max && startOfDay(max);
  const blocked = (date: Date): boolean => isDateBlocked(date, { min, max, isDateDisabled });

  // When the value changes from outside (typed in a field, a preset), show its month.
  const anchor = selected ?? (range ? (range.to ?? range.from) : null);
  const anchorKey = anchor ? startOfDay(anchor).getTime() : null;
  const anchored = useRef(false);
  useEffect(() => {
    if (!anchored.current) {
      anchored.current = true;
      return;
    }
    if (anchor) setFocused(startOfDay(anchor));
    // `anchorKey` is the anchor's identity; the Date object itself changes every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anchorKey]);

  const monthName = useMemo(() => new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }), [locale]);
  const dayLong = useMemo(() => new Intl.DateTimeFormat(locale, { dateStyle: 'full' }), [locale]);
  const weekdays = useMemo(() => {
    const short = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    const long = new Intl.DateTimeFormat(locale, { weekday: 'long' });
    // 2023-01-01 was a Sunday.
    return Array.from({ length: 7 }, (_, i) => {
      const day = new Date(2023, 0, 1 + ((i + weekStartsOn) % 7));
      return { short: short.format(day), long: long.format(day) };
    });
  }, [locale, weekStartsOn]);

  const year = focused.getFullYear();
  const month = focused.getMonth();
  const weeks = useMemo(() => monthGrid(year, month, weekStartsOn), [year, month, weekStartsOn]);

  const prevMonth = addMonths(new Date(year, month, 1), -1);
  const nextMonth = addMonths(new Date(year, month, 1), 1);
  const canPrev = lo === undefined || new Date(year, month, 0) >= lo;
  const canNext = hi === undefined || new Date(year, month + 1, 1) <= hi;

  const choose = (date: Date): void => {
    if (blocked(date)) return;
    if (!controlled) setInner(date);
    onChange?.(date);
  };

  // Keys change `focused`; the new cell exists only after the render, so focus it in an effect.
  const pendingFocus = useRef(false);
  useEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    gridRef.current?.querySelector<HTMLElement>('button[tabindex="0"]')?.focus();
  });

  useEffect(() => {
    if (autoFocus) gridRef.current?.querySelector<HTMLElement>('button[tabindex="0"]')?.focus({ preventScroll: true });
    // Only on mount: later focus changes belong to the user.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const moveFocus = (date: Date): void => {
    pendingFocus.current = true;
    setFocused(date);
  };

  const onKeyDown = (event: React.KeyboardEvent): void => {
    const offsetInWeek = (focused.getDay() - weekStartsOn + 7) % 7;
    const next: Date | undefined = {
      ArrowLeft: addDays(focused, -1),
      ArrowRight: addDays(focused, 1),
      ArrowUp: addDays(focused, -7),
      ArrowDown: addDays(focused, 7),
      Home: addDays(focused, -offsetInWeek),
      End: addDays(focused, 6 - offsetInWeek),
      PageUp: addMonths(focused, event.shiftKey ? -12 : -1),
      PageDown: addMonths(focused, event.shiftKey ? 12 : 1),
    }[event.key];
    if (!next) return;
    event.preventDefault();
    moveFocus(next);
  };

  const showMonth = (date: Date): void => setFocused(date);

  return (
    <div
      ref={ref}
      className={[styles['calendar'], className].filter(Boolean).join(' ')}
      data-vhyx-contract={JSON.stringify({ ...calendarContract, id: instanceId, ...contract })}
      {...rest}
    >
      <div className={styles['header']}>
        <button
          type="button"
          className={styles['nav']}
          aria-label="Previous month"
          disabled={!canPrev}
          onClick={() => showMonth(prevMonth)}
        >
          <ChevronLeftIcon />
        </button>
        <div id={titleId} className={styles['title']} aria-live="polite">
          {monthName.format(focused)}
        </div>
        <button
          type="button"
          className={styles['nav']}
          aria-label="Next month"
          disabled={!canNext}
          onClick={() => showMonth(nextMonth)}
        >
          <ChevronRightIcon />
        </button>
      </div>
      <table ref={gridRef} className={styles['grid']} role="grid" aria-labelledby={titleId} onKeyDown={onKeyDown}>
        <thead>
          <tr>
            {weekdays.map((day) => (
              <th key={day.long} scope="col" abbr={day.long} className={styles['weekday']}>
                {day.short.slice(0, 2)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody onPointerLeave={() => onDayHover?.(null)}>
          {weeks.map((week, row) => (
            <tr key={row}>
              {week.map((date, col) => {
                if (!date) return <td key={col} className={styles['cell']} />;
                const isSelected = isSameDay(date, selected);
                const isStart = !!range && isSameDay(date, range.from);
                const isEnd = !!range && isSameDay(date, range.to);
                const inRange = !!range && !!range.from && !!range.to && date > range.from && date < range.to;
                const isFocusTarget = isSameDay(date, focused);
                const off = blocked(date);
                return (
                  <td key={col} className={styles['cell']} role="gridcell" aria-selected={isSelected || isStart || isEnd || inRange}>
                    <button
                      type="button"
                      className={styles['day']}
                      tabIndex={isFocusTarget ? 0 : -1}
                      aria-label={dayLong.format(date)}
                      aria-disabled={off || undefined}
                      aria-current={isSameDay(date, today) ? 'date' : undefined}
                      data-selected={isSelected || isStart || isEnd || undefined}
                      data-range-start={isStart || undefined}
                      data-range-end={isEnd || undefined}
                      data-in-range={inRange || undefined}
                      data-today={isSameDay(date, today) || undefined}
                      data-disabled={off || undefined}
                      data-focused={hasFocus && isFocusTarget ? true : undefined}
                      onClick={() => choose(date)}
                      onPointerEnter={() => onDayHover?.(date)}
                      onFocus={() => {
                        setHasFocus(true);
                        setFocused(date);
                        onDayHover?.(date);
                      }}
                      onBlur={() => setHasFocus(false)}
                    >
                      {date.getDate()}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});

CalendarBase.displayName = 'VhyxCalendar';

const calendarSealContract = { ...calendarContract, id: 'vhyxui-calendar' } as Readonly<ComponentContract>;

export const Calendar = withAgentContract(CalendarBase, calendarSealContract) as React.ForwardRefExoticComponent<
  React.PropsWithoutRef<CalendarProps> & React.RefAttributes<HTMLDivElement>
>;
Calendar.displayName = 'VhyxCalendar';
