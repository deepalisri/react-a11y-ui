import { useCallback, useState } from 'react';

export interface UseControllableStateParams<T> {
  /** Controlled value. When provided, the component is controlled. */
  value?: T;
  /** Initial value when uncontrolled. */
  defaultValue: T;
  /** Called with the next value on every change (controlled or not). */
  onChange?: (value: T) => void;
}

/**
 * Supports both controlled and uncontrolled usage from a single component,
 * the way Radix / Headless UI primitives do. If `value` is supplied the
 * component defers to it; otherwise it keeps its own internal state. `onChange`
 * fires in both modes.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: UseControllableStateParams<T>): [T, (next: T) => void] {
  const [uncontrolled, setUncontrolled] = useState<T>(defaultValue);
  const isControlled = value !== undefined;
  const state = isControlled ? (value as T) : uncontrolled;

  const setState = useCallback(
    (next: T) => {
      if (!isControlled) setUncontrolled(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );

  return [state, setState];
}
