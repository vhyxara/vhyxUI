import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import React from 'react';
import { BarChart, niceMax } from './BarChart';

const data = [
  { label: 'Mon', value: 3, detail: ['1 visitor'] },
  { label: 'Tue', value: 0 },
  { label: 'Wed', value: 12 },
];

describe('BarChart', () => {
  it('rounds the axis up to a clean number', () => {
    expect([0, 3, 7, 12, 180, 4100].map(niceMax)).toEqual([4, 4, 10, 20, 200, 5000]);
  });

  it('shows a tooltip for the focused column and moves with arrow keys', () => {
    render(<BarChart valueLabel="Views" data={data} />);
    const [first, second] = screen.getAllByRole('img');

    fireEvent.focus(first!);
    expect(screen.getByText('1 visitor')).toBeInTheDocument();
    first!.focus();
    fireEvent.keyDown(first!, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(second);
    expect(second).toHaveAccessibleName('Tue: 0 Views');
  });

  it('has a table of the figures and no axe violations', async () => {
    const { container } = render(<BarChart valueLabel="Views" data={data} />);
    expect(screen.getByRole('table')).toHaveTextContent('Wed12');
    expect((await axe(container)).violations).toEqual([]);
  });

  it('says so when there is no data', () => {
    render(<BarChart valueLabel="Views" data={[]} />);
    expect(screen.getByText('No data to show')).toBeInTheDocument();
  });
});
