'use client';

import React, { useId, useRef, useState } from 'react';
import { Button } from '../Button';
import styles from './FileUpload.module.css';

/** Props for FileUpload. */
export interface FileUploadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect' | 'onError'> {
  /** Called with a file that passed the `accept` and `maxSize` checks. */
  onSelect: (file: File) => void;
  /** Text of the button that opens the file picker. @default 'Choose file' */
  label?: React.ReactNode;
  /** Help text, e.g. allowed types and size. */
  hint?: React.ReactNode;
  /** Same syntax as the input attribute: MIME types, `image/*` or extensions. */
  accept?: string;
  /** Largest file in bytes. */
  maxSize?: number;
  /** Error from outside, such as a failed upload. */
  error?: string;
  loading?: boolean;
  disabled?: boolean;
}

/** Readable size for messages: 800 B, 12 KB, 1.5 MB. */
export function formatSize(bytes: number): string {
  if (bytes < 1000) return `${bytes} B`;
  if (bytes < 1_000_000) return `${Math.round(bytes / 1000)} KB`;
  const mb = bytes / 1_000_000;
  return `${Number.isInteger(mb) ? mb : mb.toFixed(1)} MB`;
}

function matches(file: File, accept: string): boolean {
  return accept.split(',').some((raw) => {
    const rule = raw.trim().toLowerCase();
    if (rule.startsWith('.')) return file.name.toLowerCase().endsWith(rule);
    if (rule.endsWith('/*')) return file.type.startsWith(rule.slice(0, -1));
    return file.type === rule;
  });
}

/**
 * FileUpload — picks one file with a button or by dropping it on the area.
 * It only checks and hands over the file; uploading is the caller's job.
 *
 * The checks are for the user's convenience: validate again on the server.
 *
 * @example
 * <FileUpload accept="image/*" maxSize={5_000_000} onSelect={upload} hint="Up to 5 MB" />
 */
export function FileUpload({
  onSelect,
  label = 'Choose file',
  hint,
  accept,
  maxSize,
  error,
  loading = false,
  disabled = false,
  className,
  ...rest
}: FileUploadProps): React.ReactElement {
  const input = useRef<HTMLInputElement>(null);
  const [rejected, setRejected] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const hintId = useId();
  const blocked = disabled || loading;
  const message = rejected ?? error;

  const take = (file: File | undefined): void => {
    if (!file || blocked) return;
    if (accept && !matches(file, accept)) return setRejected('This type of file is not supported.');
    if (maxSize && file.size > maxSize) {
      return setRejected(`The file is larger than ${formatSize(maxSize)}.`);
    }
    setRejected(null);
    onSelect(file);
  };

  return (
    <div
      className={[styles['zone'], className].filter(Boolean).join(' ')}
      data-over={over ? true : undefined}
      onDragOver={(event) => {
        event.preventDefault();
        if (!blocked) setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        take(event.dataTransfer.files[0]);
      }}
      {...rest}
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        loading={loading}
        disabled={disabled}
        aria-describedby={hint ? hintId : undefined}
        onClick={() => input.current?.click()}
      >
        {label}
      </Button>
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        onChange={(event) => {
          take(event.target.files?.[0]);
          // Allows choosing the same file again after a failure.
          event.target.value = '';
        }}
      />
      {hint && (
        <p id={hintId} className={styles['hint']}>
          {hint}
        </p>
      )}
      {message && (
        <p role="alert" className={styles['error']}>
          {message}
        </p>
      )}
    </div>
  );
}
