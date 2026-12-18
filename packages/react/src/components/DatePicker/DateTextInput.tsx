'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { formatDate, getDateFormat, parseDate } from './dateText';

export interface DateTextInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'onKeyDown'> {
  value: Date | null;
  /** Called when the typed text becomes a valid, allowed day (or is emptied). */
  onCommit: (date: Date | null) => void;
  locale?: string | undefined;
  /** Text shown for the value. Pair with `parse` if it is not the locale's numeric date. */
  format?: ((date: Date) => string) | undefined;
  /** Reads typed text. Defaults to the locale's numeric date and ISO. */
  parse?: ((text: string) => Date | null) | undefined;
  /** Days outside min/max or disabled are refused with the same error as unreadable text. */
  isAllowed: (date: Date) => boolean;
  /** Change this to drop any half-typed text and show the value again. */
  resetSignal?: number | undefined;
  /** Tells the field when the typed text cannot be used, so it can show its error style. */
  onInvalidChange?: ((invalid: boolean) => void) | undefined;
  onOpenRequest?: (() => void) | undefined;
}

const sameDay = (a: Date | null, b: Date | null): boolean =>
  a === b || (!!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate());

/**
 * The text part of a date field. While you type, a complete valid date is applied at once (so a
 * calendar beside it follows along); on blur or Enter a shorter year is accepted too, and text that
 * is not a usable date stays visible and marked invalid until it is fixed, emptied, or Escape reverts it.
 */
export const DateTextInput = React.forwardRef<HTMLInputElement, DateTextInputProps>(function DateTextInput(
  { value, onCommit, locale, format, parse, isAllowed, resetSignal, onInvalidChange, onOpenRequest, placeholder, onBlur, ...rest },
  ref,
) {
  const [draft, setDraft] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  const hint = useMemo(() => getDateFormat(locale).placeholder, [locale]);

  const flagInvalid = (next: boolean): void => {
    setInvalid(next);
    onInvalidChange?.(next);
  };

  useEffect(() => {
    setDraft(null);
    setInvalid(false);
    onInvalidChange?.(false);
    // Only a new signal resets; the callback's identity is not a reason to.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  const read = (text: string, strict: boolean): Date | null => {
    const date = parse ? parse(text) : parseDate(text, locale, { strict });
    return date && isAllowed(date) ? date : null;
  };

  const settle = (): void => {
    if (draft === null) return;
    if (!draft.trim()) {
      if (value) onCommit(null);
      setDraft(null);
      flagInvalid(false);
      return;
    }
    const date = read(draft, false);
    if (!date) {
      flagInvalid(true);
      return;
    }
    if (!sameDay(date, value)) onCommit(date);
    setDraft(null);
    flagInvalid(false);
  };

  return (
    <input
      ref={ref}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      placeholder={placeholder ?? hint}
      value={draft ?? (value ? (format ? format(value) : formatDate(value, locale)) : '')}
      aria-invalid={invalid || undefined}
      onChange={(event) => {
        const text = event.target.value;
        setDraft(text);
        const date = text.trim() ? read(text, true) : null;
        if (date) {
          flagInvalid(false);
          if (!sameDay(date, value)) onCommit(date);
        } else if (invalid) {
          // Typing again: judge it when the person is done, not on every key.
          flagInvalid(false);
        }
      }}
      onBlur={(event) => {
        settle();
        onBlur?.(event);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && draft !== null) {
          event.preventDefault();
          settle();
        } else if (event.key === 'Escape' && draft !== null) {
          // Revert the text; do not let the same key also close a popover.
          event.stopPropagation();
          setDraft(null);
          flagInvalid(false);
        } else if (event.key === 'ArrowDown' && onOpenRequest) {
          event.preventDefault();
          onOpenRequest();
        }
      }}
      {...rest}
    />
  );
});
