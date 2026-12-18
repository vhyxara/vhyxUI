import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import React, { useState } from 'react';
import { SortableList, moveItem } from './SortableList';

function Demo({ onChange, disabled = false }: { onChange?: (v: string[]) => void; disabled?: boolean }) {
  const [items, setItems] = useState(['One', 'Two', 'Three']);
  return (
    <SortableList
      items={items}
      getKey={(i) => i}
      getLabel={(i) => i}
      disabled={disabled}
      onReorder={(next) => {
        setItems(next);
        onChange?.(next);
      }}
      renderItem={(i) => <span>{i}</span>}
    />
  );
}

const handle = (name: string) => screen.getByRole('button', { name: new RegExp(`Reorder ${name}`) });

describe('moveItem', () => {
  it('moves without changing the input', () => {
    const input = ['a', 'b', 'c'];
    expect(moveItem(input, 0, 2)).toEqual(['b', 'c', 'a']);
    expect(input).toEqual(['a', 'b', 'c']);
  });
});

describe('SortableList', () => {
  it('moves an item with the arrow keys, keeps focus and announces it', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Demo onChange={onChange} />);

    handle('One').focus();
    await user.keyboard('{ArrowDown}');

    expect(onChange).toHaveBeenLastCalledWith(['Two', 'One', 'Three']);
    expect(handle('One')).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Moved One to position 2 of 3');
  });

  it('does nothing past either end', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Demo onChange={onChange} />);

    handle('One').focus();
    await user.keyboard('{ArrowUp}');
    handle('Three').focus();
    await user.keyboard('{ArrowDown}');

    expect(onChange).not.toHaveBeenCalled();
  });

  it('reorders while the handle is dragged and stops on release', () => {
    const onChange = vi.fn();
    const { container } = render(<Demo onChange={onChange} />);
    container.querySelectorAll('li').forEach((row, index) => {
      row.getBoundingClientRect = () => ({ top: index * 40, height: 40 }) as DOMRect;
    });

    fireEvent(handle('One'), new MouseEvent('pointerdown', { bubbles: true, button: 0 }));
    fireEvent(window, new MouseEvent('pointermove', { clientY: 110 }));
    expect(onChange).toHaveBeenLastCalledWith(['Two', 'Three', 'One']);

    fireEvent(window, new MouseEvent('pointerup'));
    onChange.mockClear();
    fireEvent(window, new MouseEvent('pointermove', { clientY: 5 }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('disables the handles', () => {
    render(<Demo disabled />);
    expect(handle('One')).toBeDisabled();
  });

  it('has no axe violations', async () => {
    const { container } = render(<Demo />);
    expect((await axe(container)).violations).toEqual([]);
  });
});
