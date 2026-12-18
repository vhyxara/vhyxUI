'use client';

import React, { useState } from 'react';
import { DatePicker, Stack } from '@vhyxui/react';
import { datePickerContract } from '@vhyxui/core';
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
    "type": "Date | null",
    "description": "Selected day (controlled). null means empty."
  },
  {
    "name": "defaultValue",
    "type": "Date | null",
    "description": "Selected day when uncontrolled."
  },
  {
    "name": "onChange",
    "type": "(date: Date | null) => void",
    "description": "The chosen day at local midnight, or null when the field is emptied or cleared."
  },
  {
    "name": "clearable",
    "type": "boolean",
    "description": "Shows a clear button while there is a value. Emptying the text clears it either way.",
    "default": "true"
  },
  {
    "name": "label",
    "type": "string",
    "description": "Names the field for screen readers and its buttons.",
    "default": "Date"
  },
  {
    "name": "placeholder",
    "type": "string",
    "description": "Hint inside the empty field.",
    "default": "locale pattern, e.g. dd/mm/yyyy"
  },
  {
    "name": "format / parse",
    "type": "(date) => string / (text) => Date | null",
    "description": "Replace the locale numeric text. Give both, so what is shown can be typed back."
  },
  {
    "name": "name",
    "type": "string",
    "description": "Adds a hidden input that submits the day as yyyy-mm-dd."
  },
  {
    "name": "id",
    "type": "string",
    "description": "Goes on the text input, so a <label htmlFor> works."
  },
  {
    "name": "size",
    "type": "sm | md | lg",
    "description": "Field height.",
    "default": "md"
  },
  {
    "name": "error",
    "type": "boolean",
    "description": "Danger styling and aria-invalid, for errors your form finds. Unreadable typed text sets it by itself.",
    "default": "false"
  },
  {
    "name": "disabled / readOnly",
    "type": "boolean",
    "description": "Blocks typing, clearing and opening.",
    "default": "false"
  },
  {
    "name": "min / max / isDateDisabled / locale / weekStartsOn / defaultMonth",
    "type": "",
    "description": "Passed to the Calendar, and applied to typed dates too. See the Calendar page."
  }
];

export default function DatePickerPage(): React.ReactElement {
  const [date, setDate] = useState<Date | null>(null);
  const [booking, setBooking] = useState<Date | null>(null);
  return (
    <div className="gs-layout">
      <main className="gs-content">
        <PageHeader stable={false} name="DatePicker" description="A date field you can type into, with a calendar popover. The calendar follows what you type, and typed dates obey the same rules as clicked ones." tags={['Inputs', 'New']} />

        <Section id="example" title="Example">
          <ComponentExample label="Type a date (20/12/2026, 20.12.2026 or 2026-12-20) or open the calendar" code={`const [date, setDate] = useState<Date | null>(null);
<DatePicker label="Check-in" locale="en-GB" value={date} onChange={setDate} name="checkin" />`}>
            <DatePicker label="Check-in" locale="en-GB" value={date} onChange={setDate} name="checkin" />
          </ComponentExample>
          <ComponentExample label="Future weekdays only: typed days outside the rule are refused too" code={`<DatePicker label="Delivery" min={new Date()} isDateDisabled={(d) => d.getDay() === 0 || d.getDay() === 6} />`}>
            <Stack gap={3} style={{ width: '100%', maxWidth: '16rem' }}>
              <DatePicker label="Delivery" min={new Date()} isDateDisabled={(d) => d.getDay() === 0 || d.getDay() === 6} value={booking} onChange={setBooking} />
              <DatePicker label="Due" error size="sm" />
              <DatePicker label="Locked" disabled size="lg" defaultValue={new Date()} />
            </Stack>
          </ComponentExample>
</Section>

        <Section id="props" title="Props">
          <PropsTable props={PROPS} />
        </Section>

        <Section id="accessibility" title="Accessibility">
          <ul className="docs-a11y-list">
            <li className="docs-a11y-item">The field is a text input named by <code>label</code>; the calendar and clear buttons are named &quot;Open calendar for &lt;label&gt;&quot; and &quot;Clear &lt;label&gt;&quot;.</li>
            <li className="docs-a11y-item">Unreadable or refused text keeps showing, sets <code>aria-invalid</code> and announces &quot;Enter a valid date, for example dd/mm/yyyy&quot; in an alert.</li>
            <li className="docs-a11y-item"><code>ArrowDown</code> in the field opens the calendar on the selected day. <code>Escape</code> first reverts half-typed text, then closes the calendar, returning focus to the field.</li>
            <li className="docs-a11y-item">Choosing a day closes the calendar and returns focus to the field. The calendar keeps the keyboard model from the Calendar page.</li>
          </ul>
        </Section>

        <Section id="contract" title="Agent contract" description="Every DatePicker carries this VhyxSeal contract, so an agent knows it chooses a date and that the change is reversible.">
          <CodeBlock language="json" filename="datePickerContract" code={JSON.stringify(datePickerContract, null, 2)} />
        </Section>

        <PageNav prev={{ title: 'Calendar', href: '/components/calendar' }} next={{ title: 'Date range picker', href: '/components/date-range-picker' }} />
      </main>
      <OnThisPage headings={HEADINGS} />
    </div>
  );
}
