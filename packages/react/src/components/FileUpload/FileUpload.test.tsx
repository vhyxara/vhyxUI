import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import React from 'react';
import { FileUpload, formatSize } from './FileUpload';

const png = (size = 10) => new File([new Uint8Array(size)], 'a.png', { type: 'image/png' });
const input = (c: HTMLElement) => c.querySelector('input[type=file]') as HTMLInputElement;
const choose = (c: HTMLElement, file: File) => fireEvent.change(input(c), { target: { files: [file] } });

describe('FileUpload', () => {
  it('hands over an accepted file', () => {
    const onSelect = vi.fn();
    const { container } = render(<FileUpload accept="image/*" onSelect={onSelect} />);
    const file = png();
    choose(container, file);
    expect(onSelect).toHaveBeenCalledWith(file);
  });

  it('refuses the wrong type and a file that is too large', () => {
    const onSelect = vi.fn();
    const { container } = render(<FileUpload accept="image/png,.jpg" maxSize={5} onSelect={onSelect} />);

    choose(container, new File(['x'], 'a.txt', { type: 'text/plain' }));
    expect(screen.getByRole('alert')).toHaveTextContent('not supported');
    choose(container, png(10));
    expect(screen.getByRole('alert')).toHaveTextContent('larger than');
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('names the size limit in a readable unit', () => {
    expect(formatSize(1000 - 1)).toBe('999 B');
    expect(formatSize(1000)).toBe('1 KB');
    expect(formatSize(1_500_000)).toBe('1.5 MB');
    expect(formatSize(5_000_000)).toBe('5 MB');
    const { container } = render(<FileUpload maxSize={1000} onSelect={() => {}} />);
    choose(container, png(2000));
    expect(screen.getByRole('alert')).toHaveTextContent('larger than 1 KB.');
  });

  it('accepts a dropped file, but not while loading', () => {
    const onSelect = vi.fn();
    const { container, rerender } = render(<FileUpload onSelect={onSelect} />);
    const zone = container.firstElementChild!;

    fireEvent.drop(zone, { dataTransfer: { files: [png()] } });
    rerender(<FileUpload onSelect={onSelect} loading />);
    fireEvent.drop(zone, { dataTransfer: { files: [png()] } });

    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('has no axe violations', async () => {
    const { container } = render(<FileUpload onSelect={() => {}} hint="Up to 5 MB" />);
    expect((await axe(container)).violations).toEqual([]);
  });
});
