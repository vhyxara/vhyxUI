'use client';

import React, { useState } from 'react';
import { SortableList } from '@vhyxui/react';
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
    "name": "items",
    "type": "readonly T[]",
    "description": "The list, in order. Required."
  },
  {
    "name": "getKey",
    "type": "(item: T) => string",
    "description": "Stable identity for each item. Required."
  },
  {
    "name": "getLabel",
    "type": "(item: T) => string",
    "description": "Short name read by screen readers. Required."
  },
  {
    "name": "onReorder",
    "type": "(items: T[]) => void",
    "description": "Called with the new order, also while a drag is in progress. Required."
  },
  {
    "name": "renderItem",
    "type": "(item: T, index: number) => ReactNode",
    "description": "Renders the content of one row. Required."
  },
  {
    "name": "disabled",
    "type": "boolean",
    "description": "Turns reordering off.",
    "default": "false"
  }
];

export default function SortableListPage(): React.ReactElement {
  const [items, setItems] = useState([
    { id: 'docs', title: 'Documentation' },
    { id: 'blog', title: 'Blog' },
    { id: 'shop', title: 'Shop' },
  ]);
  return (
    <div className="gs-layout">
      <main className="gs-content">
        <PageHeader stable={false} name="SortableList" description="A vertical list reordered by dragging a handle or with the arrow keys." tags={['Display', 'New']} />

        <Section id="example" title="Example">
          <ComponentExample label="Controlled: render the array you get from onReorder" code={`<SortableList
  items={links}
  getKey={(l) => l.id}
  getLabel={(l) => l.title}
  onReorder={setLinks}
  renderItem={(l) => <span>{l.title}</span>}
/>`}>
            <div style={{ width: '100%', maxWidth: '24rem' }}>
              <SortableList items={items} getKey={(i) => i.id} getLabel={(i) => i.title} onReorder={setItems} renderItem={(i) => <span>{i.title}</span>} />
            </div>
          </ComponentExample>
        </Section>

        <Section id="props" title="Props">
          <PropsTable props={PROPS} />
        </Section>

        <Section id="accessibility" title="Accessibility">
          <ul className="docs-a11y-list">
            <li className="docs-a11y-item">Each handle is a button named &quot;Reorder &lt;item&gt;&quot;. Focus it and press the up or down arrow to move the row; focus stays on the handle.</li>
            <li className="docs-a11y-item">Moves are announced in a live region, for example &quot;Moved Documentation to position 2 of 3&quot;.</li>
            <li className="docs-a11y-item">Dragging works with mouse, touch and pen.</li>
          </ul>
        </Section>

        <PageNav prev={{ title: 'Data display', href: '/components/data-display' }} next={{ title: 'Blocks', href: '/blocks' }} />
      </main>
      <OnThisPage headings={HEADINGS} />
    </div>
  );
}
