'use client';

import React, { useState } from 'react';
import { FileUpload, Text } from '@vhyxui/react';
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
    "name": "onSelect",
    "type": "(file: File) => void",
    "description": "Called with a file that passed the checks. Required."
  },
  {
    "name": "accept",
    "type": "string",
    "description": "Same syntax as the input attribute: MIME types, image/* or extensions."
  },
  {
    "name": "maxSize",
    "type": "number",
    "description": "Largest file in bytes. The error names the limit as B, KB or MB."
  },
  {
    "name": "label",
    "type": "ReactNode",
    "description": "Text of the button.",
    "default": "Choose file"
  },
  {
    "name": "hint",
    "type": "ReactNode",
    "description": "Help text, such as allowed types and size."
  },
  {
    "name": "error",
    "type": "string",
    "description": "Error from outside, such as a failed upload."
  },
  {
    "name": "loading / disabled",
    "type": "boolean",
    "description": "Blocks choosing and dropping.",
    "default": "false"
  }
];

export default function FileUploadPage(): React.ReactElement {
  const [name, setName] = useState('nothing yet');
  return (
    <div className="gs-layout">
      <main className="gs-content">
        <PageHeader stable={false} name="FileUpload" description="Choose one file with a button or by dropping it. It checks type and size, then hands the file to you." tags={['Inputs', 'New']} />

        <Section id="example" title="Example">
          <ComponentExample label="Images up to 1 MB" code={`<FileUpload accept="image/*" maxSize={1_000_000} hint="PNG or JPG, up to 1 MB" onSelect={upload} />`}>
            <div style={{ width: '100%', maxWidth: '28rem' }}>
              <FileUpload accept="image/*" maxSize={1_000_000} hint="PNG or JPG, up to 1 MB" onSelect={(f) => setName(f.name)} />
              <Text size="sm" tone="subtle">Last file: {name}</Text>
            </div>
          </ComponentExample>
        </Section>

        <Section id="props" title="Props">
          <PropsTable props={PROPS} />
        </Section>

        <Section id="accessibility" title="Accessibility">
          <ul className="docs-a11y-list">
            <li className="docs-a11y-item">The file picker is a real button, so it works with keyboard and screen readers; dropping is an extra, not the only way.</li>
            <li className="docs-a11y-item">Rejections are announced with <code>role=&quot;alert&quot;</code> and the hint is linked with <code>aria-describedby</code>.</li>
            <li className="docs-a11y-item">The checks are for the user&apos;s convenience. Always validate the file again on the server.</li>
          </ul>
        </Section>

        <PageNav prev={{ title: 'Data display', href: '/components/data-display' }} next={{ title: 'Blocks', href: '/blocks' }} />
      </main>
      <OnThisPage headings={HEADINGS} />
    </div>
  );
}
