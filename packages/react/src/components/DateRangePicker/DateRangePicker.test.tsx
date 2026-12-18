import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import React from 'react';
import { DateRangePicker } from './DateRangePicker';

const june = new Date(2024, 5, 15);
const start = () => screen.getByRole('textbox', { name: 'Stay, start' }) as HTMLInputElement;
const end = () => screen.getByRole('textbox', { name: 'Stay, end' }) as HTMLInputElement;
const opener = () => screen.getByRole('button', { name: /Open calendar/ });
const day = (name: string) => screen.findByRole('button', { name });
const props = { label: 'Stay', locale: 'en-GB', defaultMonth: june } as const;

describe('DateRangePicker', () => {
  it('chooses a start then an end in the calendar, previews between, then closes', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateRangePicker {...props} onChange={onChange} />);
    await user.click(opener());

    await user.click(await day('Monday, 10 June 2024'));
    expect(onChange).toHaveBeenLastCalledWith({ from: new Date(2024, 5, 10), to: null });
    expect(screen.getByRole('grid')).toBeInTheDocument(); // still choosing

    await user.hover(await day('Thursday, 13 June 2024'));
    expect(screen.getByRole('button', { name: 'Tuesday, 11 June 2024' })).toHaveAttribute('data-in-range');
    expect(screen.getByRole('button', { name: 'Thursday, 13 June 2024' })).toHaveAttribute('data-range-end');

    await user.click(await day('Thursday, 13 June 2024'));
    expect(onChange).toHaveBeenLastCalledWith({ from: new Date(2024, 5, 10), to: new Date(2024, 5, 13) });
    expect(start().value).toBe('10/06/2024');
    expect(end().value).toBe('13/06/2024');
    await waitFor(() => expect(screen.queryByRole('grid')).toBeNull());
    expect(end()).toHaveFocus();
  });

  it('swaps the ends when the second click is earlier than the first', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateRangePicker {...props} onChange={onChange} />);
    await user.click(opener());
    await user.click(await day('Friday, 14 June 2024'));
    await user.click(await day('Monday, 10 June 2024'));
    expect(onChange).toHaveBeenLastCalledWith({ from: new Date(2024, 5, 10), to: new Date(2024, 5, 14) });
  });

  it('starts a new range when a third day is clicked and closeOnComplete is off', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateRangePicker {...props} closeOnComplete={false} onChange={onChange} />);
    await user.click(opener());
    await user.click(await day('Monday, 10 June 2024'));
    await user.click(await day('Tuesday, 11 June 2024'));
    expect(screen.getByRole('grid')).toBeInTheDocument();
    await user.click(await day('Friday, 21 June 2024'));
    expect(onChange).toHaveBeenLastCalledWith({ from: new Date(2024, 5, 21), to: null });
  });

  it('accepts typed ends; a start after the end clears the end; an end before the start is refused', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateRangePicker {...props} defaultValue={{ from: new Date(2024, 5, 10), to: new Date(2024, 5, 20) }} onChange={onChange} />);

    await user.clear(end());
    await user.type(end(), '05/06/2024');
    await user.tab();
    expect(end()).toHaveAttribute('aria-invalid', 'true');

    await user.clear(end());
    await user.type(end(), '25/06/2024');
    expect(onChange).toHaveBeenLastCalledWith({ from: new Date(2024, 5, 10), to: new Date(2024, 5, 25) });

    await user.clear(start());
    await user.type(start(), '30/06/2024');
    expect(onChange).toHaveBeenLastCalledWith({ from: new Date(2024, 5, 30), to: null });
    expect(end().value).toBe('');
  });

  it('applies a preset (a function is read when clicked) and closes', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const preset = vi.fn(() => ({ from: new Date(2024, 5, 3), to: new Date(2024, 5, 9) }));
    render(<DateRangePicker {...props} presets={[{ label: 'First week', range: preset }]} onChange={onChange} />);
    await user.click(opener());
    await user.click(await screen.findByRole('button', { name: 'First week' }));
    expect(preset).toHaveBeenCalled(); // read when needed, never stored
    expect(onChange).toHaveBeenCalledWith({ from: new Date(2024, 5, 3), to: new Date(2024, 5, 9) });
    expect(start().value).toBe('03/06/2024');
    expect(end().value).toBe('09/06/2024');
    await waitFor(() => expect(screen.queryByRole('grid')).toBeNull());
  });

  it('clears both ends and returns focus to the start', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateRangePicker {...props} defaultValue={{ from: june, to: new Date(2024, 5, 20) }} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: 'Clear stay' }));
    expect(onChange).toHaveBeenCalledWith({ from: null, to: null });
    expect(start().value).toBe('');
    expect(end().value).toBe('');
    expect(start()).toHaveFocus();
  });

  it('refuses disabled and out-of-bounds days by click and by typing', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateRangePicker {...props} min={new Date(2024, 5, 10)} onChange={onChange} />);
    await user.type(start(), '05/06/2024');
    await user.tab();
    expect(start()).toHaveAttribute('aria-invalid', 'true');
    await user.click(opener());
    await user.click(await day('Friday, 7 June 2024'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('submits each end as yyyy-mm-dd', () => {
    const { container } = render(
      <DateRangePicker nameFrom="in" nameTo="out" defaultValue={{ from: new Date(2024, 0, 5), to: new Date(2024, 0, 9) }} />,
    );
    expect((container.querySelector('input[name=in]') as HTMLInputElement).value).toBe('2024-01-05');
    expect((container.querySelector('input[name=out]') as HTMLInputElement).value).toBe('2024-01-09');
  });

  it('is controlled: only the given value is shown', async () => {
    const user = userEvent.setup();
    render(<DateRangePicker {...props} value={{ from: june, to: null }} onChange={() => {}} />);
    await user.click(opener());
    await user.click(await day('Monday, 17 June 2024'));
    expect(start().value).toBe('15/06/2024');
    expect(end().value).toBe('');
  });

  it('the calendar button toggles the calendar, and pressing a field keeps it open', async () => {
    const user = userEvent.setup();
    render(<DateRangePicker {...props} />);
    await user.click(opener());
    await screen.findByRole('grid');
    await user.click(start());
    expect(screen.getByRole('grid')).toBeInTheDocument();
    await user.click(opener());
    await waitFor(() => expect(screen.queryByRole('grid')).toBeNull());
  });

  it('has no axe violations closed or open', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <DateRangePicker {...props} defaultValue={{ from: june, to: new Date(2024, 5, 20) }} presets={[{ label: 'Preset', range: { from: june, to: june } }]} />,
    );
    expect((await axe(container)).violations).toEqual([]);
    await user.click(opener());
    await screen.findByRole('grid');
    // `region` is a whole-page landmark rule; a real page has <main>.
    expect((await axe(document.body, { rules: { region: { enabled: false } } })).violations).toEqual([]);
  });
});
