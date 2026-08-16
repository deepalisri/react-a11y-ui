import {
  Children,
  cloneElement,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from 'react';

function compose<E>(theirs: ((e: E) => void) | undefined, ours: (e: E) => void) {
  return (event: E) => {
    theirs?.(event);
    ours(event);
  };
}

export interface TooltipProps {
  /** Tooltip contents; becomes the trigger's `aria-describedby` target. */
  label: ReactNode;
  /** A single focusable trigger element (e.g. a button). */
  children: ReactElement;
  /** Delay in ms before showing on hover/focus. Defaults to 0. */
  openDelay?: number;
  id?: string;
  className?: string;
}

/**
 * An accessible tooltip following the WAI-ARIA tooltip pattern.
 *
 *  - Shows on both hover *and* keyboard focus (not hover only).
 *  - Associates the tooltip with its trigger via `aria-describedby`.
 *  - Dismisses on `Escape`, blur, and mouse-leave.
 *
 * The trigger must be a single focusable element; the tooltip clones it to add
 * the necessary handlers and ARIA wiring without an extra wrapper element.
 */
export function Tooltip({
  label,
  children,
  openDelay = 0,
  id,
  className,
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const generatedId = useId();
  const tooltipId = id ?? generatedId;
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const show = () => {
    clearTimeout(timer.current);
    if (openDelay > 0) {
      timer.current = setTimeout(() => setOpen(true), openDelay);
    } else {
      setOpen(true);
    }
  };

  const hide = () => {
    clearTimeout(timer.current);
    setOpen(false);
  };

  const child = Children.only(children);
  const childProps = child.props as {
    onMouseEnter?: (e: MouseEvent) => void;
    onMouseLeave?: (e: MouseEvent) => void;
    onFocus?: (e: FocusEvent) => void;
    onBlur?: (e: FocusEvent) => void;
    onKeyDown?: (e: KeyboardEvent) => void;
    'aria-describedby'?: string;
  };

  const trigger = cloneElement(child, {
    'aria-describedby': open
      ? tooltipId
      : childProps['aria-describedby'],
    onMouseEnter: compose(childProps.onMouseEnter, show),
    onMouseLeave: compose(childProps.onMouseLeave, hide),
    onFocus: compose(childProps.onFocus, show),
    onBlur: compose(childProps.onBlur, hide),
    onKeyDown: compose(childProps.onKeyDown, (e: KeyboardEvent) => {
      if (e.key === 'Escape') hide();
    }),
  } as Partial<typeof childProps>);

  return (
    <>
      {trigger}
      {open ? (
        <span role="tooltip" id={tooltipId} className={className}>
          {label}
        </span>
      ) : null}
    </>
  );
}
