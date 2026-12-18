'use client';

import React, { useEffect, useRef, useState } from 'react';
import { GripVerticalIcon } from '@vhyxui/icons';
import { Button } from '../Button';
import styles from './SortableList.module.css';

/** Returns a copy of `items` with the entry at `from` moved to `to`. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const next = items.slice();
  const [moved] = next.splice(from, 1);
  if (moved === undefined) return next;
  next.splice(to, 0, moved);
  return next;
}

/** Props for SortableList. */
export interface SortableListProps<T>
  extends Omit<React.HTMLAttributes<HTMLUListElement>, 'children'> {
  items: readonly T[];
  /** Stable identity for each item. */
  getKey: (item: T) => string;
  /** Short name used by screen readers, e.g. the link title. */
  getLabel: (item: T) => string;
  /** Called with the new order, including while a drag is still in progress. */
  onReorder: (items: T[]) => void;
  renderItem: (item: T, index: number) => React.ReactNode;
  disabled?: boolean;
}

/**
 * SortableList — a vertical list reordered by dragging a handle (mouse, touch, pen)
 * or with the arrow keys while the handle is focused.
 *
 * Controlled: render the array you receive from `onReorder`.
 *
 * @example
 * <SortableList items={links} getKey={l => l.id} getLabel={l => l.title}
 *   onReorder={setLinks} renderItem={l => <LinkRow link={l} />} />
 */
export function SortableList<T>({
  items,
  getKey,
  getLabel,
  onReorder,
  renderItem,
  disabled = false,
  className,
  ...rest
}: SortableListProps<T>): React.ReactElement {
  const listRef = useRef<HTMLUListElement>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const refocus = useRef<string | null>(null);

  // The drag listeners live across renders, so they read the latest props from here.
  const latest = useRef({ items, getKey, onReorder });
  latest.current = { items, getKey, onReorder };

  const move = (from: number, to: number): void => {
    const item = items[from];
    if (item === undefined || to < 0 || to >= items.length || from === to) return;
    onReorder(moveItem(items, from, to));
    setAnnouncement(`Moved ${getLabel(item)} to position ${to + 1} of ${items.length}`);
  };

  // Moving a focused node can drop focus; put it back on the handle that was used.
  useEffect(() => {
    if (!refocus.current) return;
    const handles = listRef.current?.querySelectorAll<HTMLElement>(':scope > li > [data-sort-handle]');
    handles?.forEach((handle) => {
      if (handle.dataset['sortHandle'] === refocus.current) handle.focus();
    });
    refocus.current = null;
  }, [items]);

  useEffect(() => {
    if (dragging === null) return undefined;

    const onMove = (event: PointerEvent): void => {
      const current = latest.current;
      const rows = Array.from(listRef.current?.children ?? []);
      const from = current.items.findIndex((item) => current.getKey(item) === dragging);
      if (from < 0) return;

      // The target is the number of other rows whose middle is above the pointer.
      const to = rows.filter((row, index) => {
        if (index === from) return false;
        const box = row.getBoundingClientRect();
        return event.clientY > box.top + box.height / 2;
      }).length;

      if (to !== from) current.onReorder(moveItem(current.items, from, to));
    };
    const stop = (): void => setDragging(null);

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
  }, [dragging]);

  return (
    <>
      <ul ref={listRef} className={[styles['list'], className].filter(Boolean).join(' ')} {...rest}>
        {items.map((item, index) => {
          const key = getKey(item);
          return (
            <li key={key} className={styles['item']} data-dragging={dragging === key ? true : undefined}>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                iconOnly
                icon={<GripVerticalIcon />}
                className={styles['handle']}
                data-sort-handle={key}
                aria-label={`Reorder ${getLabel(item)}. Use the up and down arrow keys.`}
                disabled={disabled}
                onPointerDown={(event: React.PointerEvent) => {
                  if (event.button !== 0 || disabled) return;
                  event.preventDefault();
                  setDragging(key);
                }}
                onKeyDown={(event: React.KeyboardEvent) => {
                  const step = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
                  if (!step) return;
                  event.preventDefault();
                  refocus.current = key;
                  move(index, index + step);
                }}
              />
              <div className={styles['content']}>{renderItem(item, index)}</div>
            </li>
          );
        })}
      </ul>
      <div role="status" aria-live="polite" className={styles['status']}>
        {announcement}
      </div>
    </>
  );
}
