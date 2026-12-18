import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import React from 'react';
import { Calendar, addMonths, localeWeekStart, monthGrid } from './Calendar';

const june = new Date(2024, 5, 15); // Saturday, 15 June 2024
const day = (name: RegExp | string) => screen.getByRole('button', { name });

describe('Calendar helpers', () => {
  it('lays a month out in weeks, padded with empty cells', () => {
    const sunday = monthGrid(2024, 5, 0); // June 2024 starts on a Saturday
    expect(sunday[0]!.filter(Boolean)).toHaveLength(1);
    expect(sunday.flat().filter(Boolean)).toHaveLength(30);
    expect(sunday.every((week) => week.length === 7)).toBe(true);
    expect(monthGrid(2024, 5, 1)[0]!.findIndex(Boolean)).toBe(5); // Monday first: Saturday is the 6th column
  });

  it('clamps the day when the next month is shorter', () => {
    expect(addMonths(new Date(2024, 0, 31), 1).getDate()).toBe(29);
    expect(addMonths(new Date(2024, 11, 15), 1).getFullYear()).toBe(2025);
  });
});

describe('Calendar', () => {
  it('shows the month of the selected day and marks it', () => {
    render(<Calendar defaultValue={june} locale="en-US" />);
    expect(screen.getByText('June 2024')).toBeInTheDocument();
    expect(day('Saturday, June 15, 2024')).toHaveAttribute('data-selected');
  });

  it('chooses a day uncontrolled and reports it', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Calendar defaultMonth={june} locale="en-US" onChange={onChange} />);
    await user.click(day('Monday, June 10, 2024'));
    expect(onChange).toHaveBeenCalledWith(new Date(2024, 5, 10));
    expect(day('Monday, June 10, 2024')).toHaveAttribute('data-selected');
  });

  it('stays on the value it is given when controlled', async () => {
    const user = userEvent.setup();
    render(<Calendar value={june} locale="en-US" onChange={() => {}} />);
    await user.click(day('Monday, June 10, 2024'));
    expect(day('Saturday, June 15, 2024')).toHaveAttribute('data-selected');
    expect(day('Monday, June 10, 2024')).not.toHaveAttribute('data-selected');
  });

  it('changes month with the header buttons', async () => {
    const user = userEvent.setup();
    render(<Calendar defaultMonth={june} locale="en-US" />);
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByText('July 2024')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Previous month' }));
    await user.click(screen.getByRole('button', { name: 'Previous month' }));
    expect(screen.getByText('May 2024')).toBeInTheDocument();
  });

  it('cannot choose days outside min and max or matched by isDateDisabled', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Calendar
        defaultMonth={june}
        locale="en-US"
        min={new Date(2024, 5, 10)}
        max={new Date(2024, 5, 20)}
        isDateDisabled={(d) => d.getDay() === 0}
        onChange={onChange}
      />,
    );
    await user.click(day('Friday, June 7, 2024'));
    await user.click(day('Sunday, June 16, 2024'));
    await user.click(day('Saturday, June 22, 2024'));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(day('Tuesday, June 11, 2024'));
    expect(onChange).toHaveBeenCalledOnce();
  });

  it('stops month navigation at min and max', () => {
    render(<Calendar defaultMonth={june} locale="en-US" min={new Date(2024, 5, 1)} max={new Date(2024, 5, 30)} />);
    expect(screen.getByRole('button', { name: 'Previous month' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled();
  });

  it('moves with the arrow, Home/End and Page keys, then chooses with Enter', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Calendar defaultValue={june} locale="en-US" onChange={onChange} />);
    day('Saturday, June 15, 2024').focus();

    await user.keyboard('{ArrowRight}');
    await waitFor(() => expect(day('Sunday, June 16, 2024')).toHaveFocus());
    await user.keyboard('{ArrowDown}');
    await waitFor(() => expect(day('Sunday, June 23, 2024')).toHaveFocus());
    await user.keyboard('{End}');
    await waitFor(() => expect(day('Saturday, June 29, 2024')).toHaveFocus());
    await user.keyboard('{ArrowRight}{ArrowRight}');
    await waitFor(() => expect(screen.getByText('July 2024')).toBeInTheDocument());
    await waitFor(() => expect(day('Monday, July 1, 2024')).toHaveFocus());
    await user.keyboard('{PageUp}');
    await waitFor(() => expect(day('Saturday, June 1, 2024')).toHaveFocus());
  });

  it('chooses the focused day with Enter', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Calendar defaultValue={june} locale="en-US" onChange={onChange} />);
    day('Saturday, June 15, 2024').focus();
    await user.keyboard('{ArrowLeft}{Enter}');
    expect(onChange).toHaveBeenCalledWith(new Date(2024, 5, 14));
  });

  it('starts the week on the chosen day', () => {
    render(<Calendar defaultMonth={june} locale="en-US" weekStartsOn={1} />);
    const headers = screen.getAllByRole('columnheader').map((h) => h.getAttribute('abbr'));
    expect(headers[0]).toBe('Monday');
    expect(headers[6]).toBe('Sunday');
  });

  it('has exactly one day in the tab order', () => {
    render(<Calendar defaultValue={june} locale="en-US" />);
    const tabbable = screen.getAllByRole('button').filter((b) => b.getAttribute('tabindex') === '0' && /20\d\d$/.test(b.getAttribute('aria-label')!));
    expect(tabbable).toHaveLength(1);
  });

  it('has no axe violations', async () => {
    const { container } = render(<Calendar defaultValue={june} locale="en-US" />);
    expect((await axe(container)).violations).toEqual([]);
  });

  it('carries its agent contract and can focus its day on mount', () => {
    const { container } = render(<Calendar defaultValue={june} locale="en-US" autoFocus />);
    const contract = JSON.parse(container.querySelector('[data-vhyx-contract]')!.getAttribute('data-vhyx-contract')!);
    expect(contract.intent).toBe('choose-date');
    expect(day('Saturday, June 15, 2024')).toHaveFocus();
  });

  it('takes the first weekday from the locale unless told otherwise', () => {
    expect(localeWeekStart('en-GB')).toBe(1);
    expect(localeWeekStart('en-US')).toBe(0);
    expect(localeWeekStart(undefined)).toBe(0);
    expect(localeWeekStart('not a locale')).toBe(0);
    render(<Calendar defaultMonth={june} locale="en-GB" />);
    expect(screen.getAllByRole('columnheader')[0]).toHaveAttribute('abbr', 'Monday');
  });

  it('marks a range: filled ends, tinted days between, all selected', () => {
    render(<Calendar defaultMonth={june} locale="en-US" value={null} range={{ from: new Date(2024, 5, 10), to: new Date(2024, 5, 12) }} />);
    expect(day('Monday, June 10, 2024')).toHaveAttribute('data-range-start');
    expect(day('Monday, June 10, 2024')).toHaveAttribute('data-selected');
    expect(day('Tuesday, June 11, 2024')).toHaveAttribute('data-in-range');
    expect(day('Tuesday, June 11, 2024').closest('td')).toHaveAttribute('aria-selected', 'true');
    expect(day('Wednesday, June 12, 2024')).toHaveAttribute('data-range-end');
    expect(day('Thursday, June 13, 2024')).not.toHaveAttribute('data-in-range');
  });

  it('reports the day under the pointer and under keyboard focus, and null on leaving', async () => {
    const user = userEvent.setup();
    const onDayHover = vi.fn();
    render(<Calendar defaultValue={june} locale="en-US" onDayHover={onDayHover} />);
    await user.hover(day('Monday, June 10, 2024'));
    expect(onDayHover).toHaveBeenLastCalledWith(new Date(2024, 5, 10));
    await user.unhover(day('Monday, June 10, 2024'));
    expect(onDayHover).toHaveBeenLastCalledWith(null);
    day('Saturday, June 15, 2024').focus();
    expect(onDayHover).toHaveBeenLastCalledWith(new Date(2024, 5, 15));
  });

  it('shows the month of a value that changes from outside', () => {
    const { rerender } = render(<Calendar value={june} locale="en-US" onChange={() => {}} />);
    expect(screen.getByText('June 2024')).toBeInTheDocument();
    rerender(<Calendar value={new Date(2025, 2, 3)} locale="en-US" onChange={() => {}} />);
    expect(screen.getByText('March 2025')).toBeInTheDocument();
  });
});
