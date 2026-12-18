'use client';

import React, { useCallback, useMemo, useRef, useState } from 'react';
import type { ComponentContract } from '@vhyxui/core';
import { dateRangePickerContract } from '@vhyxui/core';
import { withAgentContract } from '@vhyxseal/react';
import { CalendarIcon, XIcon } from '@vhyxui/icons';
import { Calendar, isDateBlocked, isSameDay, startOfDay, type CalendarProps } from '../Calendar';
import { DateTextInput } from '../DatePicker/DateTextInput';
import { getDateFormat } from '../DatePicker/dateText';
import { toISODate } from '../DatePicker/DatePicker';
import { Popover } from '../Popover';
import { VisuallyHidden } from '../VisuallyHidden';
import fieldStyles from '../DatePicker/DatePicker.module.css';
import styles from './DateRangePicker.module.css';

/** A start and an end day. Either can be `null` while the range is being chosen. */
export interface DateRange {
  from: Date | null;
  to: Date | null;
}

/** A shortcut such as "Last 7 days". Use a function when the range depends on today's date. */
export interface DateRangePreset {
  label: string;
  range: DateRange | (() => DateRange);
}

/** Props for DateRangePicker. */
export interface DateRangePickerProps
  extends Pick<CalendarProps, 'min' | 'max' | 'isDateDisabled' | 'locale' | 'weekStartsOn' | 'defaultMonth'>,
    Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Selected range (controlled). */
  value?: DateRange;
  /** Selected range when uncontrolled. */
  defaultValue?: DateRange;
  /** Called whenever the start or end changes, including a half-chosen range (`to: null`). */
  onChange?: (range: DateRange) => void;
  /** Shortcuts listed beside the calendar. Choosing one applies it and closes the calendar. */
  presets?: DateRangePreset[];
  /** Shows a clear button while either end is set. @default true */
  clearable?: boolean;
  /** Close the calendar once both ends are chosen. @default true */
  closeOnComplete?: boolean;
  /** Names the pair for screen readers. @default 'Date range' */
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  readOnly?: boolean;
  /** Danger styling, for errors your form finds. Unreadable typed text sets it by itself. */
  error?: boolean;
  /** Text shown for a day. Give `parse` too if it is not the locale's numeric date. */
  format?: (date: Date) => string;
  /** Reads typed text. Defaults to the locale's numeric date and ISO. */
  parse?: (text: string) => Date | null;
  /** Hidden inputs submit each end as `yyyy-mm-dd` under these names. */
  nameFrom?: string;
  nameTo?: string;
  /** VhyxSeal contract override — merged with the default date range picker contract. */
  contract?: Partial<ComponentContract>;
}

const resolve = (range: DateRange | (() => DateRange)): DateRange => (typeof range === 'function' ? range() : range);
const EMPTY: DateRange = { from: null, to: null };

/**
 * DateRangePicker — start and end fields you can type into, with one calendar for both.
 *
 * In the calendar the first click sets the start, the second sets the end (an earlier second click
 * swaps them), and the days in between are previewed as you move. Typing a start later than the
 * end clears the end; an end earlier than the start is refused. Min, max and disabled days apply to
 * typing and clicking alike.
 *
 * @example
 * <DateRangePicker label="Stay" value={range} onChange={setRange} presets={[{ label: 'Next 7 days', range: () => next7() }]} />
 */
const DateRangePickerBase = React.forwardRef<HTMLDivElement, DateRangePickerProps>(function DateRangePicker(
  {
    value,
    defaultValue = EMPTY,
    onChange,
    presets,
    clearable = true,
    closeOnComplete = true,
    label = 'Date range',
    size = 'md',
    disabled = false,
    readOnly = false,
    error = false,
    format,
    parse,
    nameFrom,
    nameTo,
    min,
    max,
    isDateDisabled,
    locale,
    weekStartsOn,
    defaultMonth,
    contract,
    className,
    ...rest
  },
  ref,
) {
  const controlled = value !== undefined;
  const [inner, setInner] = useState<DateRange>(defaultValue);
  const range = controlled ? value : inner;
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<Date | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [badFrom, setBadFrom] = useState(false);
  const [badTo, setBadTo] = useState(false);
  const fromInput = useRef<HTMLInputElement>(null);
  const toInput = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  // Popover treats a press on the fields as an outside press; pressing them must keep the calendar open.
  const pressedField = useRef(false);

  const inactive = disabled || readOnly;
  const rules = useMemo(() => ({ min, max, isDateDisabled }), [min, max, isDateDisabled]);
  const example = useMemo(() => getDateFormat(locale).placeholder, [locale]);

  const commit = useCallback(
    (next: DateRange) => {
      if (!controlled) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );

  const allowedFrom = useCallback((d: Date) => !isDateBlocked(d, rules), [rules]);
  // An end before the start has no meaning; refuse it like an unreadable date.
  const allowedTo = useCallback(
    (d: Date) => !isDateBlocked(d, rules) && (!range.from || startOfDay(d) >= startOfDay(range.from)),
    [rules, range.from],
  );

  const setFrom = (date: Date | null): void => {
    // A new start after the old end cannot keep that end.
    commit({ from: date, to: date && range.to && startOfDay(date) > startOfDay(range.to) ? null : range.to });
  };
  const setTo = (date: Date | null): void => commit({ from: range.from, to: date });

  const pick = (date: Date): void => {
    setResetSignal((n) => n + 1);
    if (!range.from || range.to) {
      commit({ from: date, to: null });
      return;
    }
    const [from, to] = date < range.from ? [date, range.from] : [range.from, date];
    commit({ from, to });
    setHover(null);
    if (closeOnComplete) {
      setOpen(false);
      toInput.current?.focus();
    }
  };

  const applyPreset = (preset: DateRangePreset): void => {
    const next = resolve(preset.range);
    commit(next);
    setResetSignal((n) => n + 1);
    setHover(null);
    setOpen(false);
    toInput.current?.focus();
  };

  const clear = (): void => {
    commit(EMPTY);
    setResetSignal((n) => n + 1);
    setHover(null);
    fromInput.current?.focus();
  };

  const onOpenChange = (next: boolean): void => {
    if (inactive) return;
    if (!next && pressedField.current) return;
    setOpen(next);
    if (!next) {
      setHover(null);
      setTimeout(() => {
        if (document.activeElement === opener.current) fromInput.current?.focus();
      }, 0);
    }
  };

  // While only the start is chosen, preview the span up to the day under the pointer or focus.
  const shown: DateRange =
    range.from && !range.to && hover && startOfDay(hover) >= startOfDay(range.from) ? { from: range.from, to: hover } : range;

  const invalid = error || badFrom || badTo;
  const common = { locale, format, parse, resetSignal, disabled, readOnly, className: fieldStyles['input'] };

  return (
    <div
      ref={ref}
      className={[styles['picker'], className].filter(Boolean).join(' ')}
      role="group"
      aria-label={label}
      data-vhyx-contract={JSON.stringify({ ...dateRangePickerContract, id: 'vhyx-date-range-picker', ...contract })}
      {...rest}
    >
      <Popover open={open} onOpenChange={onOpenChange}>
        <div
          className={fieldStyles['field']}
          onMouseDownCapture={(event) => {
            // The calendar button toggles by itself; only presses on the text fields must not close it.
            if (opener.current?.contains(event.target as Node)) return;
            pressedField.current = true;
            setTimeout(() => (pressedField.current = false), 0);
          }}
          data-size={size} data-error={invalid || undefined} data-disabled={disabled || undefined}>
          <DateTextInput
            {...common}
            ref={fromInput}
            value={range.from}
            onCommit={setFrom}
            isAllowed={allowedFrom}
            onInvalidChange={setBadFrom}
            onOpenRequest={() => onOpenChange(true)}
            aria-label={`${label}, start`}
          />
          <span className={styles['dash']} aria-hidden="true">–</span>
          <DateTextInput
            {...common}
            ref={toInput}
            value={range.to}
            onCommit={setTo}
            isAllowed={allowedTo}
            onInvalidChange={setBadTo}
            onOpenRequest={() => onOpenChange(true)}
            aria-label={`${label}, end`}
          />
          {clearable && (range.from || range.to) && !inactive && (
            <button type="button" className={fieldStyles['action']} aria-label={`Clear ${label.toLowerCase()}`} onClick={clear}>
              <XIcon size="0.875em" strokeWidth={2.5} />
            </button>
          )}
          <Popover.Trigger ref={opener} className={fieldStyles['action']} disabled={inactive} aria-label={`Open calendar for ${label.toLowerCase()}`}>
            <CalendarIcon />
          </Popover.Trigger>
        </div>
        <Popover.Content align="end" className={fieldStyles['panel']} aria-label={`${label} calendar`} aria-labelledby={undefined}>
          <div className={styles['sheet']}>
            {presets && presets.length > 0 && (
              <ul className={styles['presets']} aria-label="Shortcuts">
                {presets.map((preset) => (
                  <li key={preset.label}>
                    <button
                      type="button"
                      className={styles['preset']}
                      data-active={isActivePreset(preset, range) || undefined}
                      onClick={() => applyPreset(preset)}
                    >
                      {preset.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <Calendar
              autoFocus
              value={null}
              range={shown}
              onChange={pick}
              onDayHover={setHover}
              min={min}
              max={max}
              isDateDisabled={isDateDisabled}
              locale={locale}
              weekStartsOn={weekStartsOn}
              defaultMonth={range.from ?? defaultMonth}
              className={styles['calendar']}
            />
          </div>
        </Popover.Content>
      </Popover>
      {(badFrom || badTo) && <VisuallyHidden role="alert">Enter a valid date, for example {example}</VisuallyHidden>}
      {nameFrom && <input type="hidden" name={nameFrom} value={range.from ? toISODate(range.from) : ''} />}
      {nameTo && <input type="hidden" name={nameTo} value={range.to ? toISODate(range.to) : ''} />}
    </div>
  );
});

function isActivePreset(preset: DateRangePreset, range: DateRange): boolean {
  const r = resolve(preset.range);
  return !!r.from && !!r.to && isSameDay(r.from, range.from) && isSameDay(r.to, range.to);
}

DateRangePickerBase.displayName = 'VhyxDateRangePicker';

const dateRangePickerSealContract = { ...dateRangePickerContract, id: 'vhyxui-date-range-picker' } as Readonly<ComponentContract>;

export const DateRangePicker = withAgentContract(DateRangePickerBase, dateRangePickerSealContract) as React.ForwardRefExoticComponent<
  React.PropsWithoutRef<DateRangePickerProps> & React.RefAttributes<HTMLDivElement>
>;
DateRangePicker.displayName = 'VhyxDateRangePicker';
