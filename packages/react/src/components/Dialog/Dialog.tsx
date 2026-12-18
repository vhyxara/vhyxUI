'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import ReactDOM from 'react-dom';
import type { ComponentContract } from '@vhyxui/core';
import { dialogContract } from '@vhyxui/core';
import { VhyxUIError, VhyxUIErrorCode } from '@vhyxui/core';
import { withAgentContract } from '@vhyxseal/react';
import { Slot } from '../shared/Slot';
import { useId } from '../shared/useId';
import { usePresence } from '../shared/usePresence';
import { isDev } from '../shared/env';
import styles from './Dialog.module.css';

// ─── Context ──────────────────────────────────────────────────────────────────

interface DialogContextValue {
  open: boolean;
  /** Mounted: open, or closed and still playing the exit animation. */
  present: boolean;
  /** `data-state` for the overlay and panel. */
  state: 'open' | 'closed';
  /** Attach to the panel so presence can wait for its exit animation. */
  presenceRef: (node: HTMLElement | null) => void;
  onOpenChange: (open: boolean) => void;
  modal: boolean;
  size: 'sm' | 'md' | 'lg';
  titleId: string;
  descriptionId: string;
  triggerRef: React.MutableRefObject<HTMLElement | null>;
  hasTitleRef: React.MutableRefObject<boolean>;
}

const DialogContext = createContext<DialogContextValue | null>(null);

function useDialogContext(componentName: string): DialogContextValue {
  const ctx = useContext(DialogContext);
  if (!ctx) {
    throw new VhyxUIError({
      code: VhyxUIErrorCode.VHYXUI_MISSING_CONTEXT,
      message: `${componentName} must be used within <Dialog>`,
      suggestion: 'Wrap your component tree with <Dialog>',
    });
  }
  return ctx;
}

// ─── Dialog Root ──────────────────────────────────────────────────────────────

/** Root props for the Dialog compound component. */
export interface DialogProps {
  /** Controlled open state. */
  open?: boolean;
  /** Default open state for uncontrolled mode. @default false */
  defaultOpen?: boolean;
  /** Called when the open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** When true, blocks interaction with the rest of the page. @default true */
  modal?: boolean;
  /** Controls the maximum width of the dialog panel. @default 'md' */
  size?: 'sm' | 'md' | 'lg';
  /** VhyxSeal contract override. */
  contract?: Partial<ComponentContract>;
  /** Dialog sub-components as children. */
  children: React.ReactNode;
}

/**
 * Dialog — modal overlay with focus trap, scroll lock, and full accessibility.
 *
 * Sub-components: Dialog.Trigger, Dialog.Portal, Dialog.Overlay, Dialog.Content,
 * Dialog.Header, Dialog.Footer, Dialog.Title, Dialog.Description, Dialog.Close.
 *
 * Dialog.Title is required — a console.warn fires in development if absent.
 *
 * @example
 * <Dialog>
 *   <Dialog.Trigger asChild><Button>Open</Button></Dialog.Trigger>
 *   <Dialog.Content>
 *     <Dialog.Title>Are you sure?</Dialog.Title>
 *     <Dialog.Description>This action cannot be undone.</Dialog.Description>
 *     <Dialog.Close>Cancel</Dialog.Close>
 *   </Dialog.Content>
 * </Dialog>
 */
const DialogRoot = React.forwardRef<HTMLDivElement, DialogProps>(
  (
    {
      open,
      defaultOpen = false,
      onOpenChange,
      modal = true,
      size = 'md',
      contract,
      children,
    },
    ref,
  ) => {
    const internalId = useId('vhyx-dialog');
    const titleId = `${internalId}-title`;
    const descriptionId = `${internalId}-description`;

    const isControlled = open !== undefined;
    const [internalOpen, setInternalOpen] = useState(defaultOpen);
    const isOpen = isControlled ? (open as boolean) : internalOpen;

    const triggerRef = useRef<HTMLElement | null>(null);
    const hasTitleRef = useRef<boolean>(false);
    const presence = usePresence(isOpen);

    const handleOpenChange = useCallback(
      (nextOpen: boolean) => {
        if (!isControlled) setInternalOpen(nextOpen);
        onOpenChange?.(nextOpen);
      },
      [isControlled, onOpenChange],
    );

    // Restore focus to trigger when dialog closes.
    // Must live in DialogRoot (always mounted) — DialogContent unmounts on close.
    // Only after having been open: on first mount the trigger must not take focus.
    const wasOpen = useRef(isOpen);
    useEffect(() => {
      if (isOpen) wasOpen.current = true;
      if (isOpen || !wasOpen.current) return;
      wasOpen.current = false;
      const trigger = triggerRef.current;
      if (trigger && document.body.contains(trigger)) {
        trigger.focus();
      }
    }, [isOpen]);

    const effectiveContract: Partial<ComponentContract> = useMemo(
      () => ({ ...dialogContract, id: internalId, ...contract }),
      [internalId, contract],
    );

    const ctx = useMemo<DialogContextValue>(
      () => ({
        open: isOpen,
        present: presence.present,
        state: presence.state,
        presenceRef: presence.ref,
        onOpenChange: handleOpenChange,
        modal,
        size,
        titleId,
        descriptionId,
        triggerRef,
        hasTitleRef,
      }),
      [isOpen, presence.present, presence.state, presence.ref, handleOpenChange, modal, size, titleId, descriptionId],
    );

    return (
      <DialogContext.Provider value={ctx}>
        <div
          ref={ref}
          data-state={isOpen ? 'open' : 'closed'}
          data-vhyx-contract={JSON.stringify(effectiveContract)}
        >
          {children}
        </div>
      </DialogContext.Provider>
    );
  },
);

DialogRoot.displayName = 'VhyxDialog';

// ─── Dialog.Trigger ───────────────────────────────────────────────────────────

export interface DialogTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** When true, renders as the child element via Slot instead of <button>. */
  asChild?: boolean;
  children?: React.ReactNode;
}

/** The element that opens the dialog. Saves its ref for focus restoration on close. */
const DialogTrigger = React.forwardRef<HTMLButtonElement, DialogTriggerProps>(
  ({ children, className, onClick, asChild = false, ...rest }, ref) => {
    const ctx = useDialogContext('Dialog.Trigger');

    const setRef = useCallback(
      (node: HTMLButtonElement | null) => {
        ctx.triggerRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLButtonElement | null>).current = node;
      },
      [ref, ctx.triggerRef],
    );

    const handleClick = useCallback(
      (e: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        ctx.onOpenChange(true);
      },
      [onClick, ctx],
    );

    const triggerClass = [styles['trigger'], className].filter(Boolean).join(' ');

    const triggerProps = {
      'aria-haspopup': 'dialog' as const,
      'aria-expanded': ctx.open,
      onClick: handleClick,
      className: triggerClass,
      ...rest,
    };

    if (asChild) {
      return (
        <Slot ref={setRef as React.Ref<HTMLElement>} {...triggerProps}>
          {children}
        </Slot>
      );
    }

    return (
      <button ref={setRef} type="button" {...triggerProps}>
        {children}
      </button>
    );
  },
);

DialogTrigger.displayName = 'VhyxDialogTrigger';

// ─── Dialog.Portal ────────────────────────────────────────────────────────────

export interface DialogPortalProps {
  children?: React.ReactNode;
}

/** Renders its children in document.body. */
// True inside an explicit Dialog.Portal, so Dialog.Content knows not to portal itself again.
const DialogPortalContext = React.createContext(false);

function DialogPortal({ children }: DialogPortalProps): React.ReactPortal | null {
  const ctx = useDialogContext('Dialog.Portal');
  if (!ctx.present || typeof document === 'undefined') return null;
  return ReactDOM.createPortal(
    <DialogPortalContext.Provider value={true}>{children}</DialogPortalContext.Provider>,
    document.body,
  ) as React.ReactPortal;
}

DialogPortal.displayName = 'VhyxDialogPortal';

// ─── Dialog.Overlay ───────────────────────────────────────────────────────────

export interface DialogOverlayProps extends React.HTMLAttributes<HTMLDivElement> {}

/** The backdrop overlay rendered behind Dialog.Content. */
const DialogOverlay = React.forwardRef<HTMLDivElement, DialogOverlayProps>(
  ({ className, onClick, ...rest }, ref) => {
    const ctx = useDialogContext('Dialog.Overlay');

    const handleClick = useCallback(
      (e: React.MouseEvent<HTMLDivElement>) => {
        onClick?.(e);
        // Clicking overlay closes the dialog (non-modal behavior optional)
        ctx.onOpenChange(false);
      },
      [onClick, ctx],
    );

    const overlayClass = [styles['overlay'], className].filter(Boolean).join(' ');

    return (
      <div
        ref={ref}
        className={overlayClass}
        data-state={ctx.state}
        onClick={handleClick}
        aria-hidden="true"
        {...rest}
      />
    );
  },
);

DialogOverlay.displayName = 'VhyxDialogOverlay';

// ─── Focus trap utility ────────────────────────────────────────────────────────

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
}

// ─── Dialog.Content ───────────────────────────────────────────────────────────

export interface DialogContentProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Override the accessible label for the close button inside. */
  closeLabel?: string;
}

/**
 * The dialog panel. Implements:
 * - Focus trap (Tab/Shift+Tab cycles within Content)
 * - Focus restoration to trigger on close
 * - Scroll lock on document.body
 * - Escape key closes dialog
 * - Dev warning when Dialog.Title is absent
 */
const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(
  ({ children, className, ...rest }, ref) => {
    const ctx = useDialogContext('Dialog.Content');
    const inPortal = React.useContext(DialogPortalContext);
    const contentRef = useRef<HTMLDivElement | null>(null);

    const setRef = useCallback(
      (node: HTMLDivElement | null) => {
        contentRef.current = node;
        ctx.presenceRef(node);
        if (typeof ref === 'function') ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
      },
      [ref, ctx.presenceRef],
    );

    // Scroll lock
    useEffect(() => {
      if (!ctx.open) return;
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }, [ctx.open]);

    // Focus the first focusable element on open
    useEffect(() => {
      if (!ctx.open || !contentRef.current) return;
      const focusable = getFocusable(contentRef.current);
      if (focusable.length > 0) {
        focusable[0]?.focus();
      } else {
        contentRef.current.focus();
      }
    }, [ctx.open]);

    // Dev warning if Dialog.Title is absent
    useEffect(() => {
      if (!ctx.open) return;
      if (isDev() && !ctx.hasTitleRef.current) {
        console.warn(
          '[VhyxUI] <Dialog.Content> requires <Dialog.Title> for accessibility. ' +
            'Screen reader users need a title to understand the dialog purpose.',
        );
      }
    }, [ctx.open, ctx.hasTitleRef]);

    // Focus trap — Tab/Shift+Tab cycles within Content
    useEffect(() => {
      if (!ctx.open || !contentRef.current) return;
      const container = contentRef.current;

      function handleKeyDown(e: KeyboardEvent): void {
        if (e.key === 'Escape') {
          ctx.onOpenChange(false);
          return;
        }

        if (e.key !== 'Tab') return;

        const focusable = getFocusable(container);
        if (focusable.length === 0) return;

        const firstEl = focusable[0]!;
        const lastEl = focusable[focusable.length - 1]!;

        if (e.shiftKey) {
          if (document.activeElement === firstEl || !container.contains(document.activeElement)) {
            e.preventDefault();
            lastEl.focus();
          }
        } else {
          if (document.activeElement === lastEl || !container.contains(document.activeElement)) {
            e.preventDefault();
            firstEl.focus();
          }
        }
      }

      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }, [ctx.open, ctx.onOpenChange]);

    // Focus restoration is handled in DialogRoot (always mounted).

    const contentClass = [styles['content'], className].filter(Boolean).join(' ');

    // Hooks above always run; only the output depends on open state.
    // Previously Content rendered even when closed unless wrapped in Dialog.Portal.
    if (!ctx.present) return null;

    const panel = (
      <div
        ref={setRef}
        role="dialog"
        aria-modal={ctx.modal ? true : undefined}
        aria-labelledby={ctx.titleId}
        aria-describedby={ctx.descriptionId}
        tabIndex={-1}
        className={contentClass}
        data-state={ctx.state}
        data-size={ctx.size}
        {...rest}
      >
        {children}
      </div>
    );

    if (inPortal || typeof document === 'undefined') return panel;

    // Standalone <Dialog.Content> (the short form): portal to <body> with an overlay,
    // so `<Dialog><Dialog.Trigger/><Dialog.Content/></Dialog>` works with no extra wiring.
    return ReactDOM.createPortal(
      <DialogPortalContext.Provider value={true}>
        <DialogOverlay />
        {panel}
      </DialogPortalContext.Provider>,
      document.body,
    );
  },
);

DialogContent.displayName = 'VhyxDialogContent';

// ─── Layout sub-components ────────────────────────────────────────────────────

export interface DialogHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

/** Optional layout wrapper for the dialog header area. */
function DialogHeader({ children, className, ...rest }: DialogHeaderProps): React.ReactElement {
  const headerClass = [styles['header'], className].filter(Boolean).join(' ');
  return (
    <div className={headerClass} {...rest}>
      {children}
    </div>
  );
}

DialogHeader.displayName = 'VhyxDialogHeader';

export interface DialogFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

/** Optional layout wrapper for the dialog footer (actions). */
function DialogFooter({ children, className, ...rest }: DialogFooterProps): React.ReactElement {
  const footerClass = [styles['footer'], className].filter(Boolean).join(' ');
  return (
    <div className={footerClass} {...rest}>
      {children}
    </div>
  );
}

DialogFooter.displayName = 'VhyxDialogFooter';

export interface DialogTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children?: React.ReactNode;
}

/** The dialog's accessible title. Required for screen reader announcement. */
function DialogTitle({ children, className, ...rest }: DialogTitleProps): React.ReactElement {
  const ctx = useDialogContext('Dialog.Title');

  // Mark that a title is present so DialogContent skips the dev warning
  useEffect(() => {
    ctx.hasTitleRef.current = true;
    return () => {
      ctx.hasTitleRef.current = false;
    };
  }, [ctx.hasTitleRef]);

  const titleClass = [styles['title'], className].filter(Boolean).join(' ');

  return (
    <h2 id={ctx.titleId} className={titleClass} {...rest}>
      {children}
    </h2>
  );
}

DialogTitle.displayName = 'VhyxDialogTitle';

export interface DialogDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {
  children?: React.ReactNode;
}

/** Optional accessible description. */
function DialogDescription(
  { children, className, ...rest }: DialogDescriptionProps,
): React.ReactElement {
  const ctx = useDialogContext('Dialog.Description');
  const descClass = [styles['description'], className].filter(Boolean).join(' ');
  return (
    <p id={ctx.descriptionId} className={descClass} {...rest}>
      {children}
    </p>
  );
}

DialogDescription.displayName = 'VhyxDialogDescription';

export interface DialogCloseProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  /**
   * When true, renders as the child element via Slot instead of <button>.
   * Use to avoid nested interactive elements when composing with Button.
   */
  asChild?: boolean;
}

/** Button that closes the dialog. */
const DialogClose = React.forwardRef<HTMLButtonElement, DialogCloseProps>(
  ({ children, className, onClick, asChild = false, ...rest }, ref) => {
    const ctx = useDialogContext('Dialog.Close');

    const handleClick = useCallback(
      (e: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        ctx.onOpenChange(false);
      },
      [onClick, ctx],
    );

    const closeClass = [styles['close'], className].filter(Boolean).join(' ');

    const closeProps = {
      onClick: handleClick,
      className: closeClass,
      ...rest,
    };

    if (asChild) {
      return (
        <Slot ref={ref as React.Ref<HTMLElement>} {...closeProps}>
          {children}
        </Slot>
      );
    }

    return (
      <button ref={ref} type="button" {...closeProps}>
        {children ?? 'Close'}
      </button>
    );
  },
);

DialogClose.displayName = 'VhyxDialogClose';

// ─── Compound export ──────────────────────────────────────────────────────────

/**
 * Dialog — modal compound component with focus trap and full accessibility.
 *
 * Sub-components: Dialog.Trigger, Dialog.Portal, Dialog.Overlay, Dialog.Content,
 * Dialog.Header, Dialog.Footer, Dialog.Title, Dialog.Description, Dialog.Close.
 */
// Library-level contract for SealContext registration; per-instance ids set via DOM attribute.
const dialogSealContract = { ...dialogContract, id: 'vhyxui-dialog' } as Readonly<ComponentContract>;

export const Dialog = Object.assign(
  withAgentContract(DialogRoot, dialogSealContract),
  {
    Trigger: DialogTrigger,
    Portal: DialogPortal,
    Overlay: DialogOverlay,
    Content: DialogContent,
    Header: DialogHeader,
    Footer: DialogFooter,
    Title: DialogTitle,
    Description: DialogDescription,
    Close: DialogClose,
  },
);
Dialog.displayName = 'VhyxDialog';
