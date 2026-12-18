'use client';

import React, { useState } from 'react';
import { BarChart } from '@vhyxui/react';
import { PageHeader } from '../../../components/PageHeader';
import { Section } from '../../../components/Section';
import { ComponentExample } from '../../../components/ComponentExample';
import { PropsTable, type PropDef } from '../../../components/PropsTable';
import { OnThisPage, type PageHeading } from '../../../components/OnThisPage';
import { PageNav } from '../../../components/PageNav';

const HEADINGS: ReadonlyArray<PageHeading> = [
  { id: 'example', text: 'Example', level: 2 },
  { id: 'props', text: 'Props', level: 2 },
  { id: 'accessibility', text: 'Accessibility', level: 2 },
];

const PROPS: PropDef[] = [
  {
    "name": "data",
    "type": "{ label: string; value: number; detail?: string[] }[]",
    "description": "The columns. Required."
  },
  {
    "name": "valueLabel",
    "type": "string",
    "description": "What is being counted; names the chart and the table column. Required."
  },
  {
    "name": "height",
    "type": "number",
    "description": "Plot height in pixels.",
    "default": "180"
  }
];

export default function BarChartPage(): React.ReactElement {
  return (
    <div className="gs-layout">
      <main className="gs-content">
        <PageHeader stable={false} name="BarChart" description="One series of columns for counts over time or across a few categories." tags={['Display', 'New']} />

        <Section id="example" title="Example">
          <ComponentExample label="Views per day" code={`<BarChart valueLabel="Views" data={[{ label: 'Mon', value: 12, detail: ['4 unique'] }, ...]} />`}>
            <div style={{ width: '100%', maxWidth: '32rem' }}>
              <BarChart
                valueLabel="Views"
                data={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((label, i) => ({ label, value: [12, 30, 18, 44, 0, 27, 9][i]!, detail: [`${[4, 9, 6, 15, 0, 8, 3][i]} unique`] }))}
              />
            </div>
          </ComponentExample>
          <ComponentExample label="Empty" code={`<BarChart valueLabel="Views" data={[]} />`}>
            <div style={{ width: '100%', maxWidth: '32rem' }}><BarChart valueLabel="Views" data={[]} height={80} /></div>
          </ComponentExample>
        </Section>

        <Section id="props" title="Props">
          <PropsTable props={PROPS} />
        </Section>

        <Section id="accessibility" title="Accessibility">
          <ul className="docs-a11y-list">
            <li className="docs-a11y-item">Every column is focusable and named, for example &quot;Thu: 44 Views&quot;. Arrow keys, <code>Home</code> and <code>End</code> move between columns and open the tooltip.</li>
            <li className="docs-a11y-item">The same figures are in a table for screen readers.</li>
            <li className="docs-a11y-item">For several series, axes or zoom, use a dedicated chart library.</li>
          </ul>
        </Section>

        <PageNav prev={{ title: 'Data display', href: '/components/data-display' }} next={{ title: 'Blocks', href: '/blocks' }} />
      </main>
      <OnThisPage headings={HEADINGS} />
    </div>
  );
}
