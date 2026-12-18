'use client';

import React, { useCallback, useMemo, useRef, useState } from 'react';
import type { ComponentContract } from '@vhyxui/core';
import { datePickerContract } from '@vhyxui/core';
import { withAgentContract } from '@vhyxseal/react';
import { CalendarIcon, XIcon } from '@vhyxui/icons';
import { Calendar, isDateBlocked, type CalendarProps } from '../Calendar';
import { Popover } from '../Popover';
import { VisuallyHidden } from '../VisuallyHidden';
import { DateTextInput } from './DateTextInput';
import { getDateFormat } from './dateText';
import styles from './DatePicker.module.css';

/** Props for DatePicker. */
export interface DatePickerProps
  extends Pick<CalendarProps, 'min' | 'max' | 'isDateDisabled' | 'locale' | 'weekStartsOn' | 'defaultMonth'>,
    Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Selected day (controlled). `null` means empty. */
  value?: Date | null;
  /** Selected day when uncontrolled. */
  defaultValue?: Date | null;
  /** Called with the chosen day at local midnight, or `null` when the field is emptied or cleared. */
  onChange?: (date: Date | null) => void;
  /** Shows a clear button while there is a value. Emptying the text clears it either way. @default true */
  clearable?: boolean;
  /** Hint inside the empty field. Defaults to the locale's pattern, e.g. `dd/mm/yyyy`. */
  placeholder?: string;
  /** Names the field for screen readers. @default 'Date' */
  label?: string;
  /** Text shown for the value. Give `parse` too if it is not the locale's numeric date. */
  format?: (date: Date) => string;
  /** Reads typed text. Defaults to the locale's numeric date and ISO (`2026-12-20`). */
  parse?: (text: string) => Date | null;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  readOnly?: boolean;
  /** Danger styling and `aria-invalid`, for errors your form finds. Unreadable typed text sets it by itself. */
  error?: boolean;
  /** When set, a hidden input submits the day as `yyyy-mm-dd` with the form. */
  name?: string;
  /** VhyxSeal contract override — merged with the default date picker contract. */
  contract?: Partial<ComponentContract>;
}

/** `yyyy-mm-dd` in local time, the value a native date input would submit. */
export function toISODate(date: Date): string {
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * DatePicker — a date field you can type into, with a calendar popover.
 *
 * Type a date in the locale's order (20/12/2026, 20.12.2026 or 2026-12-20) or open the calendar with
 * the button or the Down arrow. The calendar follows what you type; choosing a day closes it and
 * returns focus to the field. Days outside `min`/`max` or matched by `isDateDisabled` are refused
 * whether typed or clicked. Escape reverts half-typed text first, and closes the calendar second.
 *
 * @example
 * <DatePicker label="Check-in" value={date} onChange={setDate} min={new Date()} name="checkin" />
 */
const DatePickerBase = React.forwardRef<HTMLDivElement, DatePickerProps>(function DatePicker(
  {
    value,
    defaultValue = null,
    onChange,
    min,
    max,
    isDateDisabled,
    locale,
    weekStartsOn,
    defaultMonth,
    clearable = true,
    placeholder,
    label = 'Date',
    format,
    parse,
    size = 'md',
    disabled = false,
    readOnly = false,
    error = false,
    name,
    contract,
    id,
    className,
    ...rest
  },
  ref,
) {
  const controlled = value !== undefined;
  const [inner, setInner] = useState<Date | null>(defaultValue);
  const selected = controlled ? value : inner;
  const [open, setOpen] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [unreadable, setUnreadable] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  // Popover treats a press on the field as an outside press; pressing the field must keep the calendar open.
  const pressedField = useRef(false);

  const inactive = disabled || readOnly;
  const rules = useMemo(() => ({ min, max, isDateDisabled }), [min, max, isDateDisabled]);
  const isAllowed = useCallback((date: Date) => !isDateBlocked(date, rules), [rules]);
  const example = useMemo(() => getDateFormat(locale).placeholder, [locale]);

  const commit = useCallback(
    (date: Date | null) => {
      if (!controlled) setInner(date);
      onChange?.(date);
    },
    [controlled, onChange],
  );

  const choose = (date: Date): void => {
    commit(date);
    setResetSignal((n) => n + 1);
    setOpen(false);
    input.current?.focus();
  };

  const clear = (): void => {
    commit(null);
    setResetSignal((n) => n + 1);
    input.current?.focus();
  };

  const onOpenChange = (next: boolean): void => {
    if (inactive) return;
    if (!next && pressedField.current) return;
    setOpen(next);
    if (!next) {
      // Escape hands focus to the button; the field is where the person was working.
      setTimeout(() => {
        if (document.activeElement === opener.current) input.current?.focus();
      }, 0);
    }
  };

  const invalid = error || unreadable;

  return (
    <div
      ref={ref}
      className={[styles['picker'], className].filter(Boolean).join(' ')}
      data-vhyx-contract={JSON.stringify({ ...datePickerContract, id: 'vhyx-date-picker', ...contract })}
      {...rest}
    >
      <Popover open={open} onOpenChange={onOpenChange}>
        <div
          className={styles['field']}
          onMouseDownCapture={(event) => {
            // The calendar button toggles by itself; only presses on the text fields must not close it.
            if (opener.current?.contains(event.target as Node)) return;
            pressedField.current = true;
            setTimeout(() => (pressedField.current = false), 0);
          }}
          data-size={size} data-error={invalid || undefined} data-disabled={disabled || undefined}>
          <DateTextInput
            ref={input}
            id={id}
            className={styles['input']}
            value={selected}
            onCommit={commit}
            locale={locale}
            format={format}
            parse={parse}
            isAllowed={isAllowed}
            resetSignal={resetSignal}
            onInvalidChange={setUnreadable}
            onOpenRequest={() => onOpenChange(true)}
            placeholder={placeholder}
            aria-label={label}
            disabled={disabled}
            readOnly={readOnly}
          />
          {clearable && selected && !inactive && (
            <button type="button" className={styles['action']} aria-label={`Clear ${label.toLowerCase()}`} onClick={clear}>
              <XIcon size="0.875em" strokeWidth={2.5} />
            </button>
          )}
          <Popover.Trigger ref={opener} className={styles['action']} disabled={inactive} aria-label={`Open calendar for ${label.toLowerCase()}`}>
            <CalendarIcon />
          </Popover.Trigger>
        </div>
        <Popover.Content align="end" className={styles['panel']} aria-label={`${label} calendar`} aria-labelledby={undefined}>
          <Calendar
            autoFocus
            value={selected}
            onChange={choose}
            min={min}
            max={max}
            isDateDisabled={isDateDisabled}
            locale={locale}
            weekStartsOn={weekStartsOn}
            defaultMonth={defaultMonth}
            className={styles['calendar']}
          />
        </Popover.Content>
      </Popover>
      {unreadable && <VisuallyHidden role="alert">Enter a valid date, for example {example}</VisuallyHidden>}
      {name && <input type="hidden" name={name} value={selected ? toISODate(selected) : ''} />}
    </div>
  );
});

DatePickerBase.displayName = 'VhyxDatePicker';

const datePickerSealContract = { ...datePickerContract, id: 'vhyxui-date-picker' } as Readonly<ComponentContract>;

export const DatePicker = withAgentContract(DatePickerBase, datePickerSealContract) as React.ForwardRefExoticComponent<
  React.PropsWithoutRef<DatePickerProps> & React.RefAttributes<HTMLDivElement>
>;
DatePicker.displayName = 'VhyxDatePicker';
