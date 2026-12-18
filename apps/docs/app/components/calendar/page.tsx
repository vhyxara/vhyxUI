'use client';

import React, { useState } from 'react';
import { Calendar } from '@vhyxui/react';
import { calendarContract } from '@vhyxui/core';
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
    "description": "Selected day (controlled). When it changes from outside, the calendar shows its month."
  },
  {
    "name": "defaultValue",
    "type": "Date | null",
    "description": "Selected day when uncontrolled."
  },
  {
    "name": "onChange",
    "type": "(date: Date) => void",
    "description": "Called with the chosen day at local midnight."
  },
  {
    "name": "min / max",
    "type": "Date",
    "description": "Earliest and latest day that can be chosen. Month buttons stop at these."
  },
  {
    "name": "isDateDisabled",
    "type": "(date: Date) => boolean",
    "description": "Return true for days that cannot be chosen, such as weekends."
  },
  {
    "name": "locale",
    "type": "string",
    "description": "BCP 47 tag for month and weekday names.",
    "default": "browser language"
  },
  {
    "name": "weekStartsOn",
    "type": "0 | 1 | 2 | 3 | 4 | 5 | 6",
    "description": "First column of the week; 0 is Sunday. Follows the locale when one is given.",
    "default": "locale, else 0"
  },
  {
    "name": "defaultMonth",
    "type": "Date",
    "description": "Month shown first when nothing is selected.",
    "default": "current month"
  },
  {
    "name": "range",
    "type": "{ from: Date | null; to: Date | null }",
    "description": "Highlights a span: filled ends, tinted days between (used by DateRangePicker)."
  },
  {
    "name": "onDayHover",
    "type": "(date: Date | null) => void",
    "description": "The day under the pointer or keyboard focus, and null when it leaves the grid."
  },
  {
    "name": "autoFocus",
    "type": "boolean",
    "description": "Moves focus to the selected (or today\'s) day on mount, for use inside a popover.",
    "default": "false"
  }
];

export default function CalendarPage(): React.ReactElement {
  const [date, setDate] = useState<Date | null>(null);
  const [booking, setBooking] = useState<Date | null>(null);
  return (
    <div className="gs-layout">
      <main className="gs-content">
        <PageHeader stable={false} name="Calendar" description="A month grid for choosing one day, with keyboard navigation, min and max dates, disabled days and any locale." tags={['Inputs', 'New']} />

        <Section id="example" title="Example">
          <ComponentExample label="Controlled" code={`const [date, setDate] = useState<Date | null>(null);
<Calendar value={date} onChange={setDate} />`}>
            <Calendar value={date} onChange={setDate} />
          </ComponentExample>
          <ComponentExample label="Monday first, weekdays only, future days only" code={`<Calendar
  weekStartsOn={1}
  min={new Date()}
  isDateDisabled={(d) => d.getDay() === 0 || d.getDay() === 6}
  onChange={setBooking}
/>`}>
            <Calendar weekStartsOn={1} min={new Date()} isDateDisabled={(d) => d.getDay() === 0 || d.getDay() === 6} value={booking} onChange={setBooking} />
          </ComponentExample>
        </Section>

        <Section id="props" title="Props">
          <PropsTable props={PROPS} />
        </Section>

        <Section id="accessibility" title="Accessibility">
          <ul className="docs-a11y-list">
            <li className="docs-a11y-item">Days are buttons in a <code>grid</code>; each has the full date as its name, for example &quot;Saturday, June 15, 2024&quot;.</li>
            <li className="docs-a11y-item">Only one day is in the tab order. Arrows move by day or week, <code>Home</code>/<code>End</code> go to the week edges, <code>PageUp</code>/<code>PageDown</code> change month (with <code>Shift</code>, year), <code>Enter</code> or <code>Space</code> chooses.</li>
            <li className="docs-a11y-item">Today is marked with <code>aria-current=&quot;date&quot;</code>; disabled days use <code>aria-disabled</code> and are struck through, not only dimmed.</li>
            <li className="docs-a11y-item">The month title is a polite live region, so changing month is announced.</li>
          </ul>
        </Section>

        <Section id="contract" title="Agent contract" description="Every Calendar carries this VhyxSeal contract, so an agent knows it chooses a date and that the change is reversible.">
          <CodeBlock language="json" filename="calendarContract" code={JSON.stringify(calendarContract, null, 2)} />
        </Section>

        <PageNav prev={{ title: 'Switch', href: '/components/switch' }} next={{ title: 'Date picker', href: '/components/date-picker' }} />
      </main>
      <OnThisPage headings={HEADINGS} />
    </div>
  );
}
