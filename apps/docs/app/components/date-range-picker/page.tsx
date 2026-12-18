'use client';

import React, { useState } from 'react';
import { DateRangePicker, Stack, type DateRange } from '@vhyxui/react';
import { dateRangePickerContract } from '@vhyxui/core';
import { CodeBlock } from '../../../components/CodeBlockSimple';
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
  { id: 'contract', text: 'Agent contract', level: 2 },
];

const PROPS: PropDef[] = [
  {
    "name": "value",
    "type": "DateRange",
    "description": "{ from: Date | null; to: Date | null }. Controlled."
  },
  {
    "name": "defaultValue",
    "type": "DateRange",
    "description": "Range when uncontrolled."
  },
  {
    "name": "onChange",
    "type": "(range: DateRange) => void",
    "description": "Called on every change, including a half-chosen range (to: null)."
  },
  {
    "name": "presets",
    "type": "{ label: string; range: DateRange | (() => DateRange) }[]",
    "description": "Shortcuts beside the calendar. Use a function when the range depends on today."
  },
  {
    "name": "closeOnComplete",
    "type": "boolean",
    "description": "Close the calendar once both ends are chosen.",
    "default": "true"
  },
  {
    "name": "clearable",
    "type": "boolean",
    "description": "Clear button while either end is set.",
    "default": "true"
  },
  {
    "name": "label",
    "type": "string",
    "description": "Names the pair; the fields are \"<label>, start\" and \"<label>, end\".",
    "default": "Date range"
  },
  {
    "name": "nameFrom / nameTo",
    "type": "string",
    "description": "Hidden inputs submit each end as yyyy-mm-dd."
  },
  {
    "name": "format / parse / size / error / disabled / readOnly",
    "type": "",
    "description": "Same as DatePicker."
  },
  {
    "name": "min / max / isDateDisabled / locale / weekStartsOn / defaultMonth",
    "type": "",
    "description": "Passed to the Calendar, and applied to typed dates too."
  }
];

export default function DateRangePickerPage(): React.ReactElement {
  const [stay, setStay] = useState<DateRange>({ from: null, to: null });
  const [report, setReport] = useState<DateRange>({ from: null, to: null });
  const today = (): Date => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
  const daysFromToday = (n: number): Date => { const t = today(); t.setDate(t.getDate() + n); return t; };
  return (
    <div className="gs-layout">
      <main className="gs-content">
        <PageHeader stable={false} name="DateRangePicker" description="Start and end fields you can type into, with one calendar for both: click a start, move to preview the span, click an end. Shortcuts included." tags={['Inputs', 'New']} />

        <Section id="example" title="Example">
          <ComponentExample label="Click a start, move to preview, click an end. Or type either end." code={`const [stay, setStay] = useState<DateRange>({ from: null, to: null });
<DateRangePicker label="Stay" locale="en-GB" min={new Date()} value={stay} onChange={setStay} nameFrom="checkin" nameTo="checkout" />`}>
            <DateRangePicker label="Stay" locale="en-GB" min={today()} value={stay} onChange={setStay} nameFrom="checkin" nameTo="checkout" />
          </ComponentExample>
          <ComponentExample label="With shortcuts, past days only" code={`<DateRangePicker
  label="Report"
  max={new Date()}
  presets={[
    { label: 'Last 7 days', range: () => ({ from: daysFromToday(-6), to: today() }) },
    { label: 'Last 30 days', range: () => ({ from: daysFromToday(-29), to: today() }) },
  ]}
/>`}>
            <Stack gap={3} style={{ width: '100%', maxWidth: '24rem' }}>
              <DateRangePicker
                label="Report"
                max={today()}
                value={report}
                onChange={setReport}
                presets={[
                  { label: 'Last 7 days', range: () => ({ from: daysFromToday(-6), to: today() }) },
                  { label: 'Last 30 days', range: () => ({ from: daysFromToday(-29), to: today() }) },
                ]}
              />
            </Stack>
          </ComponentExample>
</Section>

        <Section id="props" title="Props">
          <PropsTable props={PROPS} />
        </Section>

        <Section id="accessibility" title="Accessibility">
          <ul className="docs-a11y-list">
            <li className="docs-a11y-item">Two text inputs, named &quot;&lt;label&gt;, start&quot; and &quot;&lt;label&gt;, end&quot;, in a <code>group</code>. Unreadable or refused text sets <code>aria-invalid</code> and is announced.</li>
            <li className="docs-a11y-item">Typing a start later than the end clears the end; typing an end earlier than the start is refused. A second calendar click earlier than the first swaps the ends.</li>
            <li className="docs-a11y-item">In the calendar, days from the start to the one under the pointer or keyboard focus are previewed, and every day in the range is <code>aria-selected</code>.</li>
            <li className="docs-a11y-item">Shortcuts are real buttons in a labelled list; the one matching the current range is marked.</li>
          </ul>
        </Section>

        <Section id="contract" title="Agent contract" description="Every DateRangePicker carries this VhyxSeal contract, so an agent knows it chooses a date and that the change is reversible.">
          <CodeBlock language="json" filename="dateRangePickerContract" code={JSON.stringify(dateRangePickerContract, null, 2)} />
        </Section>

        <PageNav prev={{ title: 'Calendar', href: '/components/calendar' }} next={{ title: 'Date range picker', href: '/components/date-range-picker' }} />
      </main>
      <OnThisPage headings={HEADINGS} />
    </div>
  );
}
