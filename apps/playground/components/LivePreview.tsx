'use client';

import { StarIcon } from '@vhyxui/icons';
import React, { useState } from 'react';
import {
  Button,
  Input,
  Textarea,
  Checkbox,
  RadioGroup,
  RadioItem,
  Switch,
  Badge,
  Progress,
  Spinner,
  Alert,
  Card,
  Separator,
  Dialog,
  Drawer,
  Tooltip,
  Popover,
  Tabs,
  Breadcrumb,
  Pagination,
  Select,
  Field,
  toast,
  Stack,
  Text,
  Heading,
  Avatar,
  AvatarGroup,
  Accordion,
  Table,
  Calendar,
  DatePicker,
  DateRangePicker,
  FileUpload,
  BarChart,
  SortableList,
  Skeleton,
} from '@vhyxui/react';

interface LivePreviewProps {
  componentId: string;
  props: Record<string, unknown>;
}

// ─── Per-component renderers ──────────────────────────────────────────────────

function RenderButton(props: Record<string, unknown>): React.ReactElement {
  return (
    <Button
      variant={(props['variant'] as 'primary') ?? 'primary'}
      size={(props['size'] as 'md') ?? 'md'}
      loading={Boolean(props['loading'])}
      disabled={Boolean(props['disabled'])}
      iconOnly={Boolean(props['iconOnly'])}
      aria-label={Boolean(props['iconOnly']) ? String(props['children'] ?? 'Button') : undefined}
    >
      {!props['iconOnly'] ? String(props['children'] ?? 'Click me') : <StarIcon />}
    </Button>
  );
}

function RenderInput(props: Record<string, unknown>): React.ReactElement {
  const [value, setValue] = useState('');
  return (
    <Input
      size={(props['size'] as 'md') ?? 'md'}
      type={String(props['type'] ?? 'text')}
      placeholder={String(props['placeholder'] ?? '')}
      error={Boolean(props['error'])}
      disabled={Boolean(props['disabled'])}
      clearable={Boolean(props['clearable'])}
      onClear={() => { setValue(''); }}
      value={value}
      onChange={(e) => { setValue(e.target.value); }}
      style={{ width: '18rem' }}
    />
  );
}

function RenderTextarea(props: Record<string, unknown>): React.ReactElement {
  const [value, setValue] = useState('');
  return (
    <Textarea
      size={(props['size'] as 'md') ?? 'md'}
      resize={(props['resize'] as 'vertical') ?? 'vertical'}
      placeholder={String(props['placeholder'] ?? '')}
      error={Boolean(props['error'])}
      disabled={Boolean(props['disabled'])}
      showCount={Boolean(props['showCount'])}
      maxLength={props['showCount'] ? 200 : undefined}
      value={value}
      onChange={(e) => { setValue(e.target.value); }}
      style={{ width: '22rem' }}
    />
  );
}

function RenderCheckbox(props: Record<string, unknown>): React.ReactElement {
  const [checked, setChecked] = useState<boolean | 'indeterminate'>(Boolean(props['checked']));
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--vhyx-space-3)' }}>
      <Checkbox
        size={(props['size'] as 'md') ?? 'md'}
        checked={props['indeterminate'] ? 'indeterminate' : checked}
        onCheckedChange={setChecked}
        disabled={Boolean(props['disabled'])}
        aria-label="Checkbox example"
      />
      <span style={{ fontSize: 'var(--vhyx-text-sm)' }}>
        {props['indeterminate'] ? 'Indeterminate' : checked ? 'Checked' : 'Unchecked'}
      </span>
    </div>
  );
}

function RenderRadio(props: Record<string, unknown>): React.ReactElement {
  const [value, setValue] = useState('option-a');
  return (
    <RadioGroup
      value={value}
      onValueChange={setValue}
      size={(props['size'] as 'md') ?? 'md'}
      orientation={(props['orientation'] as 'vertical') ?? 'vertical'}
      disabled={Boolean(props['disabled'])}
      aria-label="Radio group example"
    >
      <RadioItem value="option-a">Option A</RadioItem>
      <RadioItem value="option-b">Option B</RadioItem>
      <RadioItem value="option-c">Option C</RadioItem>
    </RadioGroup>
  );
}

function RenderSwitch(props: Record<string, unknown>): React.ReactElement {
  const [checked, setChecked] = useState(Boolean(props['checked']));
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--vhyx-space-3)' }}>
      <Switch
        size={(props['size'] as 'md') ?? 'md'}
        checked={checked}
        onCheckedChange={setChecked}
        disabled={Boolean(props['disabled'])}
        aria-label="Switch example"
      />
      <span style={{ fontSize: 'var(--vhyx-text-sm)' }}>{checked ? 'On' : 'Off'}</span>
    </div>
  );
}

function RenderSelect(props: Record<string, unknown>): React.ReactElement {
  const [value, setValue] = useState<string | undefined>(undefined);
  return (
    <Select
      value={value}
      onValueChange={setValue}
      size={(props['size'] as 'md') ?? 'md'}
      disabled={Boolean(props['disabled'])}
      placeholder={String(props['placeholder'] ?? 'Select an option…')}
      style={{ width: '14rem' }}
    >
      <Select.Trigger />
      <Select.Content>
        <Select.Item value="one">Option One</Select.Item>
        <Select.Item value="two">Option Two</Select.Item>
        <Select.Item value="three">Option Three</Select.Item>
      </Select.Content>
    </Select>
  );
}

function RenderBadge(props: Record<string, unknown>): React.ReactElement {
  return (
    <Badge
      variant={(props['variant'] as 'default') ?? 'default'}
      size={(props['size'] as 'md') ?? 'md'}
      dot={Boolean(props['dot'])}
    >
      {!props['dot'] ? String(props['children'] ?? 'Badge') : undefined}
    </Badge>
  );
}

function RenderProgress(props: Record<string, unknown>): React.ReactElement {
  return (
    <div style={{ width: '20rem' }}>
      <Progress
        value={props['indeterminate'] ? undefined : Number(props['value'] ?? 60)}
        size={(props['size'] as 'md') ?? 'md'}
        variant={(props['variant'] as 'default') ?? 'default'}
        showLabel={Boolean(props['showLabel'])}
        indeterminate={Boolean(props['indeterminate'])}
      />
    </div>
  );
}

function RenderSpinner(props: Record<string, unknown>): React.ReactElement {
  const bg = props['variant'] === 'white' ? 'var(--vhyx-color-bg-inverse)' : 'transparent';
  return (
    <div style={{ padding: 'var(--vhyx-space-4)', background: bg, borderRadius: 'var(--vhyx-radius-md)' }}>
      <Spinner
        size={(props['size'] as 'md') ?? 'md'}
        variant={(props['variant'] as 'default') ?? 'default'}
        label={String(props['label'] ?? 'Loading')}
      />
    </div>
  );
}

function RenderAlert(props: Record<string, unknown>): React.ReactElement {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) {
    return (
      <Button size="sm" variant="outline" onClick={() => { setDismissed(false); }}>
        Restore alert
      </Button>
    );
  }
  return (
    <Alert
      variant={(props['variant'] as 'info') ?? 'info'}
      title={String(props['title'] ?? '')}
      dismissible={Boolean(props['dismissible'])}
      onDismiss={() => { setDismissed(true); }}
      style={{ width: '22rem' }}
    >
      {String(props['children'] ?? '')}
    </Alert>
  );
}

function RenderCard(props: Record<string, unknown>): React.ReactElement {
  return (
    <Card
      variant={(props['variant'] as 'outline') ?? 'outline'}
      padding={(props['padding'] as 'md') ?? 'md'}
      interactive={Boolean(props['interactive'])}
      style={{ width: '16rem' }}
    >
      <Card.Header>
        <span style={{ fontWeight: 'var(--vhyx-weight-semibold)', fontSize: 'var(--vhyx-text-sm)' }}>Card title</span>
      </Card.Header>
      <Card.Body>
        <p style={{ fontSize: 'var(--vhyx-text-sm)', color: 'var(--vhyx-color-text-subtle)', lineHeight: 'var(--vhyx-leading-relaxed)' }}>
          This is the card body content. It can hold any content.
        </p>
      </Card.Body>
      <Card.Footer>
        <span style={{ fontSize: 'var(--vhyx-text-xs)', color: 'var(--vhyx-color-text-muted)' }}>Footer info</span>
      </Card.Footer>
    </Card>
  );
}

function RenderSeparator(props: Record<string, unknown>): React.ReactElement {
  const label = String(props['label'] ?? '');
  const orientation = String(props['orientation'] ?? 'horizontal') as 'horizontal' | 'vertical';
  return (
    <div style={orientation === 'vertical' ? { display: 'flex', alignItems: 'center', height: '4rem' } : { width: '20rem' }}>
      <Separator
        orientation={orientation}
        decorative={Boolean(props['decorative'] ?? true)}
        label={label || undefined}
        style={orientation === 'vertical' ? { height: '100%' } : undefined}
      />
    </div>
  );
}

function RenderDialog(): React.ReactElement {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Trigger asChild>
          <Button variant="primary">Open Dialog</Button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay />
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>Example Dialog</Dialog.Title>
              <Dialog.Description>This dialog has focus trap, Escape-to-close, and focus restoration.</Dialog.Description>
            </Dialog.Header>
            <div style={{ padding: 'var(--vhyx-space-4) 0', fontSize: 'var(--vhyx-text-sm)', color: 'var(--vhyx-color-text-subtle)' }}>
              Tab through the controls below. Focus stays inside until you close.
            </div>
            <Dialog.Footer>
              <Dialog.Close asChild><Button variant="outline">Cancel</Button></Dialog.Close>
              <Button variant="primary" onClick={() => { setOpen(false); }}>Confirm</Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog>
    </>
  );
}

function RenderDrawer(props: Record<string, unknown>): React.ReactElement {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => { setOpen(true); }}>
        Open Drawer ({String(props['side'] ?? 'right')})
      </Button>
      <Drawer open={open} onOpenChange={setOpen} side={(props['side'] as 'right') ?? 'right'} size={(props['size'] as 'md') ?? 'md'}>
        <Drawer.Portal>
          <Drawer.Overlay />
          <Drawer.Content>
            <Drawer.Header>
              <Drawer.Title>Settings</Drawer.Title>
              <Drawer.Description>Slides from the {String(props['side'] ?? 'right')}.</Drawer.Description>
            </Drawer.Header>
            <div style={{ padding: 'var(--vhyx-space-6)', flex: 1, fontSize: 'var(--vhyx-text-sm)', color: 'var(--vhyx-color-text-subtle)' }}>
              Drawer content area. Focus is trapped inside.
            </div>
            <Drawer.Footer>
              <Drawer.Close asChild><Button variant="outline" style={{ width: '100%' }}>Close</Button></Drawer.Close>
            </Drawer.Footer>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer>
    </>
  );
}

function RenderTooltip(props: Record<string, unknown>): React.ReactElement {
  return (
    <Tooltip
      content={String(props['content'] ?? 'Tooltip content')}
      side={(props['side'] as 'top') ?? 'top'}
    >
      <Button variant="outline">Hover or focus me</Button>
    </Tooltip>
  );
}

function RenderPopover(): React.ReactElement {
  return (
    <Popover>
      <Popover.Trigger asChild>
        <Button variant="outline">Open Popover</Button>
      </Popover.Trigger>
      <Popover.Content>
        <p style={{ fontWeight: 'var(--vhyx-weight-semibold)', marginBottom: 'var(--vhyx-space-1)', fontSize: 'var(--vhyx-text-sm)' }}>Non-modal overlay</p>
        <p style={{ fontSize: 'var(--vhyx-text-xs)', color: 'var(--vhyx-color-text-subtle)' }}>Focus is not trapped — Tab moves through popover content freely.</p>
        <Popover.Close asChild>
          <Button size="sm" variant="outline" style={{ marginTop: 'var(--vhyx-space-3)', width: '100%' }}>Close</Button>
        </Popover.Close>
      </Popover.Content>
    </Popover>
  );
}

function RenderTabs(props: Record<string, unknown>): React.ReactElement {
  const [tab, setTab] = useState('a');
  return (
    <Tabs
      value={tab}
      onValueChange={setTab}
      variant={(props['variant'] as 'default') ?? 'default'}
      size={(props['size'] as 'md') ?? 'md'}
      orientation={(props['orientation'] as 'horizontal') ?? 'horizontal'}
      style={{ width: '22rem' }}
    >
      <Tabs.List>
        <Tabs.Trigger value="a">Overview</Tabs.Trigger>
        <Tabs.Trigger value="b">Analytics</Tabs.Trigger>
        <Tabs.Trigger value="c">Settings</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="a">
        <div style={{ padding: 'var(--vhyx-space-4)', fontSize: 'var(--vhyx-text-sm)', color: 'var(--vhyx-color-text-subtle)' }}>Overview content</div>
      </Tabs.Content>
      <Tabs.Content value="b">
        <div style={{ padding: 'var(--vhyx-space-4)', fontSize: 'var(--vhyx-text-sm)', color: 'var(--vhyx-color-text-subtle)' }}>Analytics content</div>
      </Tabs.Content>
      <Tabs.Content value="c">
        <div style={{ padding: 'var(--vhyx-space-4)', fontSize: 'var(--vhyx-text-sm)', color: 'var(--vhyx-color-text-subtle)' }}>Settings content</div>
      </Tabs.Content>
    </Tabs>
  );
}

function RenderBreadcrumb(props: Record<string, unknown>): React.ReactElement {
  return (
    <Breadcrumb separator={String(props['separator'] ?? '/')}>
      <Breadcrumb.Item><Breadcrumb.Link href="#">Home</Breadcrumb.Link></Breadcrumb.Item>
      <Breadcrumb.Item><Breadcrumb.Link href="#">Components</Breadcrumb.Link></Breadcrumb.Item>
      <Breadcrumb.Item><Breadcrumb.Page>Breadcrumb</Breadcrumb.Page></Breadcrumb.Item>
    </Breadcrumb>
  );
}

function RenderPagination(props: Record<string, unknown>): React.ReactElement {
  const [page, setPage] = useState(Number(props['page'] ?? 5));
  return (
    <Pagination
      page={page}
      pageCount={Number(props['pageCount'] ?? 20)}
      onPageChange={setPage}
      siblingCount={Number(props['siblingCount'] ?? 1)}
      showFirstLast={Boolean(props['showFirstLast'])}
      showPrevNext={props['showPrevNext'] !== false}
      size={(props['size'] as 'md') ?? 'md'}
    />
  );
}

function RenderToast(props: Record<string, unknown>): React.ReactElement {
  const variant = String(props['variant'] ?? 'default') as 'default' | 'success' | 'danger' | 'warning' | 'info';
  const description = String(props['description'] ?? 'Your changes have been saved.');

  function fire(): void {
    const methods: Record<string, (msg: string) => void> = {
      success: toast.success.bind(toast),
      danger: toast.danger.bind(toast),
      warning: toast.warning.bind(toast),
      info: toast.info.bind(toast),
    };
    const fn = methods[variant] ?? ((msg: string) => toast(msg));
    fn(description);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--vhyx-space-3)' }}>
      <Button variant="outline" onClick={fire}>
        Fire toast({variant !== 'default' ? `.${variant}` : ''})
      </Button>
      <p style={{ fontSize: 'var(--vhyx-text-xs)', color: 'var(--vhyx-color-text-muted)' }}>
        Click to trigger a {variant} toast.
      </p>
    </div>
  );
}

function RenderForm(props: Record<string, unknown>): React.ReactElement {
  const [email, setEmail] = useState('');
  return (
    <div style={{ width: '20rem', display: 'flex', flexDirection: 'column', gap: 'var(--vhyx-space-4)' }}>
      <Field
        name="email"
        label="Email address"
        hint="We'll never share your email."
        layout={(props['layout'] as 'vertical') ?? 'vertical'}
      >
        <Input
          type="email"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => { setEmail(e.target.value); }}
          size={(props['size'] as 'md') ?? 'md'}
        />
      </Field>
      <Field
        name="password"
        label="Password"
        required
        layout={(props['layout'] as 'vertical') ?? 'vertical'}
      >
        <Input
          type="password"
          placeholder="Min 8 characters"
          size={(props['size'] as 'md') ?? 'md'}
        />
      </Field>
      <Button variant="primary" type="submit" style={{ width: '100%' }}>Sign in</Button>
    </div>
  );
}

// ─── Component registry ───────────────────────────────────────────────────────

function RenderStack(props: Record<string, unknown>): React.ReactElement {
  return (
    <Stack
      direction={(props['direction'] as 'row') ?? 'row'}
      gap={Number(props['gap'] ?? 3) as 3}
      align={(props['align'] as 'center') ?? 'center'}
      justify={(props['justify'] as 'start') ?? 'start'}
      wrap={Boolean(props['wrap'])}
      style={{ width: '100%', padding: 'var(--vhyx-space-3)', border: '1px dashed var(--vhyx-color-border)', borderRadius: 'var(--vhyx-radius-md)' }}
    >
      {['One', 'Two', 'Three'].map((t) => <Button key={t} variant="secondary" size="sm">{t}</Button>)}
    </Stack>
  );
}

function RenderText(props: Record<string, unknown>): React.ReactElement {
  return (
    <Stack gap={2}>
      <Heading level={2} size={(props['headingSize'] as 'md') ?? 'md'}>Heading</Heading>
      <Text size={(props['size'] as 'md') ?? 'md'} tone={(props['tone'] as 'default') ?? 'default'} weight={(props['weight'] as 'normal') ?? 'normal'}>
        {String(props['children'] ?? 'The quick brown fox jumps over the lazy dog.')}
      </Text>
    </Stack>
  );
}

function RenderAvatar(props: Record<string, unknown>): React.ReactElement {
  return (
    <Stack direction="row" gap={6} align="center">
      <Avatar name={String(props['name'] ?? 'Ada Lovelace')} size={(props['size'] as 'md') ?? 'md'} shape={(props['shape'] as 'circle') ?? 'circle'} {...(props['status'] && props['status'] !== 'none' ? { status: props['status'] as 'online' } : {})} />
      <AvatarGroup max={3}>{['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Linus Torvalds'].map((n) => <Avatar key={n} name={n} />)}</AvatarGroup>
      <Skeleton variant="circle" width={40} height={40} />
    </Stack>
  );
}

function RenderAccordion(props: Record<string, unknown>): React.ReactElement {
  return (
    <div style={{ width: '100%', maxWidth: 420 }}>
      <Accordion
        type={(props['type'] as 'single') ?? 'single'}
        variant={(props['variant'] as 'default') ?? 'default'}
        items={[
          { value: 'a', title: 'What is VhyxUI?', content: 'Accessible, Tailwind-friendly, agent-ready React components.' },
          { value: 'b', title: 'Does it need JavaScript?', content: 'Accordion works before hydration — it is native details/summary.' },
          { value: 'c', title: 'Can agents read it?', content: 'Yes, via its VhyxSeal contract.' },
        ]}
      />
    </div>
  );
}

function RenderTable(props: Record<string, unknown>): React.ReactElement {
  return (
    <div style={{ width: '100%' }}>
      <Table
        striped={Boolean(props['striped'])}
        density={(props['density'] as 'comfortable') ?? 'comfortable'}
        columns={[{ key: 'name', header: 'Name' }, { key: 'role', header: 'Role' }, { key: 'seats', header: 'Seats', align: 'end' }]}
        data={[{ id: 1, name: 'Ada', role: 'Admin', seats: 12 }, { id: 2, name: 'Grace', role: 'Editor', seats: 4 }, { id: 3, name: 'Alan', role: 'Viewer', seats: 1 }]}
      />
    </div>
  );
}

function RenderCalendar(props: Record<string, unknown>): React.ReactElement {
  const [date, setDate] = useState<Date | null>(null);
  return (
    <Calendar
      value={date}
      onChange={setDate}
      weekStartsOn={Number(props['weekStartsOn'] ?? 0) as 0 | 1 | 6}
      min={props['futureOnly'] ? new Date() : undefined}
      isDateDisabled={props['weekdaysOnly'] ? (d) => d.getDay() === 0 || d.getDay() === 6 : undefined}
    />
  );
}

function RenderDatePicker(props: Record<string, unknown>): React.ReactElement {
  const [date, setDate] = useState<Date | null>(null);
  return (
    <div style={{ width: '16rem' }}>
      <DatePicker
        label="Date"
        value={date}
        onChange={setDate}
        size={(props['size'] as 'md') ?? 'md'}
        error={Boolean(props['error'])}
        disabled={Boolean(props['disabled'])}
        clearable={Boolean(props['clearable'])}
        min={props['futureOnly'] ? new Date() : undefined}
        isDateDisabled={props['weekdaysOnly'] ? (d) => d.getDay() === 0 || d.getDay() === 6 : undefined}
      />
    </div>
  );
}

function RenderDateRangePicker(props: Record<string, unknown>): React.ReactElement {
  const [range, setRange] = useState<{ from: Date | null; to: Date | null }>({ from: null, to: null });
  const day = (offset: number): Date => {
    const t = new Date();
    return new Date(t.getFullYear(), t.getMonth(), t.getDate() + offset);
  };
  return (
    <div style={{ width: '24rem', maxWidth: '100%' }}>
      <DateRangePicker
        label="Stay"
        value={range}
        onChange={setRange}
        size={(props['size'] as 'md') ?? 'md'}
        error={Boolean(props['error'])}
        disabled={Boolean(props['disabled'])}
        clearable={Boolean(props['clearable'])}
        closeOnComplete={Boolean(props['closeOnComplete'])}
        min={props['futureOnly'] ? new Date() : undefined}
        presets={props['presets'] ? [
          { label: 'Next 7 days', range: () => ({ from: day(0), to: day(6) }) },
          { label: 'Next 30 days', range: () => ({ from: day(0), to: day(29) }) },
        ] : undefined}
      />
    </div>
  );
}

function RenderFileUpload(props: Record<string, unknown>): React.ReactElement {
  const [name, setName] = useState('nothing yet');
  return (
    <div style={{ width: '22rem', display: 'grid', gap: '0.5rem' }}>
      <FileUpload
        accept={String(props['accept'] ?? '')}
        maxSize={Number(props['maxSizeKb'] ?? 100) * 1000}
        hint="Try a wrong type or a big file"
        loading={Boolean(props['loading'])}
        disabled={Boolean(props['disabled'])}
        onSelect={(f) => setName(f.name)}
      />
      <Text size="sm" tone="subtle">Last file: {name}</Text>
    </div>
  );
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
function RenderBarChart(props: Record<string, unknown>): React.ReactElement {
  const values = [12, 30, 18, 44, 0, 27, 9];
  return (
    <div style={{ width: '28rem', maxWidth: '100%' }}>
      <BarChart
        valueLabel="Views"
        height={Number(props['height'] ?? 180)}
        data={props['empty'] ? [] : DAYS.map((label, i) => ({ label, value: values[i]!, detail: [`${Math.round(values[i]! / 3)} unique`] }))}
      />
    </div>
  );
}

function RenderSortableList(props: Record<string, unknown>): React.ReactElement {
  const [items, setItems] = useState([{ id: 'docs', title: 'Documentation' }, { id: 'blog', title: 'Blog' }, { id: 'shop', title: 'Shop' }]);
  return (
    <div style={{ width: '20rem' }}>
      <SortableList
        items={items}
        getKey={(i) => i.id}
        getLabel={(i) => i.title}
        onReorder={setItems}
        disabled={Boolean(props['disabled'])}
        renderItem={(i) => <span>{i.title}</span>}
      />
    </div>
  );
}

const RENDERERS: Record<string, (props: Record<string, unknown>) => React.ReactElement> = {
  button: RenderButton,
  input: RenderInput,
  textarea: RenderTextarea,
  checkbox: RenderCheckbox,
  radio: RenderRadio,
  switch: RenderSwitch,
  select: RenderSelect,
  badge: RenderBadge,
  progress: RenderProgress,
  spinner: RenderSpinner,
  alert: RenderAlert,
  card: RenderCard,
  separator: RenderSeparator,
  dialog: RenderDialog,
  drawer: RenderDrawer,
  tooltip: RenderTooltip,
  popover: RenderPopover,
  tabs: RenderTabs,
  breadcrumb: RenderBreadcrumb,
  pagination: RenderPagination,
  toast: RenderToast,
  form: RenderForm,
  stack: RenderStack,
  text: RenderText,
  avatar: RenderAvatar,
  accordion: RenderAccordion,
  table: RenderTable,
  calendar: RenderCalendar,
  'date-picker': RenderDatePicker,
  'date-range-picker': RenderDateRangePicker,
  'file-upload': RenderFileUpload,
  'bar-chart': RenderBarChart,
  'sortable-list': RenderSortableList,
};


// ─── LivePreview ──────────────────────────────────────────────────────────────

export function LivePreview({ componentId, props }: LivePreviewProps): React.ReactElement {
  const renderer = RENDERERS[componentId];
  if (!renderer) {
    return (
      <div className="pg-live-preview">
        <p style={{ fontSize: 'var(--vhyx-text-sm)', color: 'var(--vhyx-color-text-muted)' }}>
          No preview for {componentId}
        </p>
      </div>
    );
  }

  return (
    <div className="pg-live-preview">
      {renderer(props)}
    </div>
  );
}
