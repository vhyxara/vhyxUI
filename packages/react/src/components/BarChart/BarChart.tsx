'use client';

import React, { useState } from 'react';
import styles from './BarChart.module.css';

export interface BarChartDatum {
  /** Shown on the axis and in the tooltip, e.g. a date. */
  label: string;
  value: number;
  /** Extra tooltip lines, such as related figures for the same label. */
  detail?: string[];
}

/** Props for BarChart. */
export interface BarChartProps extends React.HTMLAttributes<HTMLDivElement> {
  data: BarChartDatum[];
  /** What is being counted; names the chart and the table column. */
  valueLabel: string;
  /** Plot height in pixels. @default 180 */
  height?: number;
}

/** The next clean number at or above `value`, so the axis ticks read well. */
export function niceMax(value: number): number {
  if (value <= 4) return 4;
  const step = 10 ** Math.floor(Math.log10(value));
  const found = [1, 2, 4, 5, 10].find((factor) => factor * step >= value) ?? 10;
  return found * step;
}

/**
 * BarChart — one series of columns, for counts over time or across a few categories.
 *
 * The tooltip opens on hover and keyboard focus (arrow keys move between columns), and the same
 * figures are in a table for screen readers. For several series use a dedicated chart library.
 *
 * @example
 * <BarChart valueLabel="Views" data={[{ label: 'Mon', value: 12 }, { label: 'Tue', value: 30 }]} />
 */
export function BarChart({
  data,
  valueLabel,
  height = 180,
  className,
  ...rest
}: BarChartProps): React.ReactElement {
  const [active, setActive] = useState<number | null>(null);
  const [focusable, setFocusable] = useState(0);
  const max = niceMax(Math.max(0, ...data.map((d) => d.value)));
  const current = active === null ? undefined : data[active];
  const last = data.length - 1;

  const move = (event: React.KeyboardEvent<HTMLDivElement>, index: number): void => {
    const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: last }[event.key];
    if (next === undefined || next < 0 || next > last) return;
    event.preventDefault();
    (event.currentTarget.parentElement?.children[next] as HTMLElement).focus();
  };

  if (data.length === 0) {
    return (
      <div className={[styles['chart'], className].filter(Boolean).join(' ')} {...rest}>
        <p className={styles['empty']} style={{ height }}>No data to show</p>
      </div>
    );
  }

  return (
    <div className={[styles['chart'], className].filter(Boolean).join(' ')} {...rest}>
      <div className={styles['plot']} style={{ height }}>
        {[1, 0.5, 0].map((share) => (
          <div key={share} className={styles['grid']} style={{ bottom: `${share * 100}%` }} aria-hidden="true">
            <span>{(max * share).toLocaleString()}</span>
          </div>
        ))}
        <div className={styles['bars']} role="group" aria-label={`${valueLabel} chart`}>
          {data.map((datum, index) => (
            <div
              key={datum.label}
              role="img"
              aria-label={`${datum.label}: ${datum.value.toLocaleString()} ${valueLabel}`}
              tabIndex={index === Math.min(focusable, last) ? 0 : -1}
              className={styles['slot']}
              onPointerEnter={() => setActive(index)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => {
                setActive(index);
                setFocusable(index);
              }}
              onBlur={() => setActive(null)}
              onKeyDown={(event) => move(event, index)}
            >
              <div
                className={styles['bar']}
                style={{ height: `${(datum.value / max) * 100}%`, minHeight: datum.value ? 2 : 0 }}
              />
            </div>
          ))}
        </div>
        {current && active !== null && (
          <div
            className={styles['tooltip']}
            aria-hidden="true"
            // Anchored by the same share as its position, so it never leaves the chart.
            style={{
              left: `${((active + 0.5) / data.length) * 100}%`,
              transform: `translateX(-${((active + 0.5) / data.length) * 100}%)`,
            }}
          >
            <strong>
              {current.value.toLocaleString()} {valueLabel.toLowerCase()}
            </strong>
            {current.detail?.map((line) => <span key={line}>{line}</span>)}
            <span>{current.label}</span>
          </div>
        )}
      </div>
      <div className={styles['axis']} aria-hidden="true">
        <span>{data[0]?.label}</span>
        {data.length > 2 && <span>{data[Math.floor(last / 2)]?.label}</span>}
        {data.length > 1 && <span>{data[last]?.label}</span>}
      </div>
      <table className={styles['table']}>
        <caption>{valueLabel}</caption>
        <tbody>
          {data.map((datum) => (
            <tr key={datum.label}>
              <th scope="row">{datum.label}</th>
              <td>{datum.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
