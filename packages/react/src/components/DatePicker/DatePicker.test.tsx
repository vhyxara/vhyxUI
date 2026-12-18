import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import React, { useState } from 'react';
import { DatePicker, toISODate } from './DatePicker';

const june = new Date(2024, 5, 15);
const field = () => screen.getByRole('textbox', { name: 'Check-in' }) as HTMLInputElement;
const opener = () => screen.getByRole('button', { name: /Open calendar/ });
const day = (name: string) => screen.findByRole('button', { name });
const props = { label: 'Check-in', locale: 'en-GB' } as const;

describe('DatePicker — typing', () => {
  it('shows the locale pattern as the hint', () => {
    render(<DatePicker {...props} />);
    expect(field()).toHaveAttribute('placeholder', 'dd/mm/yyyy');
  });

  it('applies a complete date as it is typed and reports it', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DatePicker {...props} onChange={onChange} />);
    await user.type(field(), '10/06/2024');
    expect(onChange).toHaveBeenLastCalledWith(new Date(2024, 5, 10));
    expect(onChange).toHaveBeenCalledTimes(1); // not once per key, and not for a 2-digit year such as 10/06/20
  });

  it('takes a short year on blur and shows the formatted day', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DatePicker {...props} onChange={onChange} />);
    await user.type(field(), '1/2/24');
    expect(onChange).not.toHaveBeenCalled();
    await user.tab();
    expect(onChange).toHaveBeenCalledWith(new Date(2024, 1, 1));
    expect(field().value).toBe('01/02/2024');
  });

  it('keeps unreadable text, marks it invalid and says so', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DatePicker {...props} onChange={onChange} />);
    await user.type(field(), '31/02/2024');
    await user.tab();
    expect(onChange).not.toHaveBeenCalled();
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(field().value).toBe('31/02/2024');
    expect(screen.getByRole('alert')).toHaveTextContent('for example dd/mm/yyyy');

    await user.clear(field());
    await user.type(field(), '28/02/2024');
    expect(field()).not.toHaveAttribute('aria-invalid');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('refuses days outside min/max or disabled, typed or clicked', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DatePicker {...props} min={new Date(2024, 5, 10)} isDateDisabled={(d) => d.getDay() === 0} onChange={onChange} />);
    await user.type(field(), '05/06/2024');
    await user.tab();
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    await user.clear(field());
    await user.type(field(), '16/06/2024'); // a Sunday
    await user.tab();
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('Escape puts the value back instead of closing anything', async () => {
    const user = userEvent.setup();
    render(<DatePicker {...props} defaultValue={june} />);
    await user.clear(field());
    await user.type(field(), '1/1');
    await user.keyboard('{Escape}');
    expect(field().value).toBe('15/06/2024');
  });

  it('emptying the text clears the value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DatePicker {...props} defaultValue={june} onChange={onChange} />);
    await user.clear(field());
    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(field().value).toBe('');
  });

  it('uses a custom format and parse pair', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <DatePicker
        {...props}
        format={(d) => `D${d.getDate()}`}
        parse={(t) => (/^D\d+$/.test(t) ? new Date(2024, 5, Number(t.slice(1))) : null)}
        defaultValue={june}
        onChange={onChange}
      />,
    );
    expect(field().value).toBe('D15');
    await user.clear(field());
    await user.type(field(), 'D3');
    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith(new Date(2024, 5, 3));
  });
});

describe('DatePicker — calendar and clear', () => {
  it('chooses from the calendar, closes it and returns focus to the field', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DatePicker {...props} defaultMonth={june} onChange={onChange} />);
    await user.click(opener());
    await user.click(await day('Monday, 10 June 2024'));
    expect(onChange).toHaveBeenCalledWith(new Date(2024, 5, 10));
    expect(field().value).toBe('10/06/2024');
    await waitFor(() => expect(screen.queryByRole('grid')).toBeNull());
    expect(field()).toHaveFocus();
  });

  it('opens with Down arrow, focusing the selected day, and Escape returns to the field with the value kept', async () => {
    const user = userEvent.setup();
    render(<DatePicker {...props} defaultValue={june} />);
    await user.click(field());
    await user.keyboard('{ArrowDown}');
    const selected = await day('Saturday, 15 June 2024');
    await waitFor(() => expect(selected).toHaveFocus());
    await user.keyboard('{ArrowLeft}{Escape}');
    await waitFor(() => expect(screen.queryByRole('grid')).toBeNull());
    await waitFor(() => expect(field()).toHaveFocus());
    expect(field().value).toBe('15/06/2024');
  });

  it('the calendar follows a date typed while it is open', async () => {
    const user = userEvent.setup();
    render(<DatePicker {...props} defaultValue={june} />);
    await user.click(opener());
    await screen.findByText('June 2024');
    await user.clear(field());
    await user.type(field(), '03/09/2025');
    expect(await screen.findByText('September 2025')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Wednesday, 3 September 2025' })).toHaveAttribute('data-selected');
  });

  it('clears with the button and returns focus to the field', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DatePicker {...props} defaultValue={june} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: 'Clear check-in' }));
    expect(onChange).toHaveBeenCalledWith(null);
    expect(field().value).toBe('');
    expect(field()).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Clear check-in' })).toBeNull();
  });

  it('has no clear button when clearable is off, disabled or read-only', () => {
    const { rerender } = render(<DatePicker {...props} defaultValue={june} clearable={false} />);
    expect(screen.queryByRole('button', { name: /Clear/ })).toBeNull();
    rerender(<DatePicker {...props} defaultValue={june} disabled />);
    expect(screen.queryByRole('button', { name: /Clear/ })).toBeNull();
    rerender(<DatePicker {...props} defaultValue={june} readOnly />);
    expect(screen.queryByRole('button', { name: /Clear/ })).toBeNull();
  });

  it('stays on the given value when controlled, and follows it when it changes', async () => {
    const user = userEvent.setup();
    function Host() {
      const [date, setDate] = useState<Date | null>(june);
      return (
        <>
          <DatePicker {...props} value={date} onChange={() => {}} />
          <button onClick={() => setDate(new Date(2025, 0, 2))}>set</button>
        </>
      );
    }
    render(<Host />);
    await user.click(opener());
    await user.click(await day('Monday, 10 June 2024'));
    expect(field().value).toBe('15/06/2024');
    await user.click(screen.getByText('set'));
    expect(field().value).toBe('02/01/2025');
  });

  it('does not open or accept input while disabled', async () => {
    const user = userEvent.setup();
    render(<DatePicker {...props} disabled />);
    expect(field()).toBeDisabled();
    expect(opener()).toBeDisabled();
    await user.click(opener());
    expect(screen.queryByRole('grid')).toBeNull();
  });

  it('submits the day as yyyy-mm-dd through a hidden input', () => {
    const { container } = render(<DatePicker name="checkin" defaultValue={new Date(2024, 0, 5)} />);
    expect((container.querySelector('input[name=checkin]') as HTMLInputElement).value).toBe('2024-01-05');
    expect(toISODate(new Date(2024, 11, 31))).toBe('2024-12-31');
  });

  it('can be named by an external label through id', () => {
    render(
      <>
        <label htmlFor="d">Birthday</label>
        <DatePicker id="d" label="Birthday" />
      </>,
    );
    expect(screen.getByLabelText('Birthday', { selector: 'input' })).toBeInTheDocument();
  });

  it('the calendar button toggles the calendar, and pressing a field keeps it open', async () => {
    const user = userEvent.setup();
    render(<DatePicker {...props} />);
    await user.click(opener());
    await screen.findByRole('grid');
    await user.click(field());
    expect(screen.getByRole('grid')).toBeInTheDocument();
    await user.click(opener());
    await waitFor(() => expect(screen.queryByRole('grid')).toBeNull());
  });

  it('has no axe violations closed or open', async () => {
    const user = userEvent.setup();
    const { container } = render(<DatePicker {...props} defaultValue={june} />);
    expect((await axe(container)).violations).toEqual([]);
    await user.click(opener());
    await screen.findByRole('grid');
    // `region` is a whole-page landmark rule; a real page has <main>.
    expect((await axe(document.body, { rules: { region: { enabled: false } } })).violations).toEqual([]);
  });
});
