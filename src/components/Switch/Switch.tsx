import { forwardRef, type ReactNode } from 'react';
import { useControllableState } from '../../hooks/useControllableState';

export interface SwitchProps {
  /** Controlled on/off state. */
  checked?: boolean;
  /** Initial state when uncontrolled. Defaults to `false`. */
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  id?: string;
  name?: string;
  className?: string;
  /** Visible label text; also serves as the accessible name. */
  children?: ReactNode;
  'aria-label'?: string;
  'aria-labelledby'?: string;
}

/**
 * A toggle switch implementing the WAI-ARIA `switch` pattern.
 *
 * Rendered as a native `<button>`, so Space/Enter activation and focus come for
 * free. State is exposed via `role="switch"` + `aria-checked`. A hidden
 * checkbox mirrors the value so the control participates in native form
 * submission.
 */
export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
  function Switch(
    {
      checked,
      defaultChecked,
      onCheckedChange,
      disabled = false,
      id,
      name,
      className,
      children,
      ...aria
    },
    ref,
  ) {
    const [isChecked, setChecked] = useControllableState<boolean>({
      value: checked,
      defaultValue: defaultChecked ?? false,
      onChange: onCheckedChange,
    });

    return (
      <button
        ref={ref}
        type="button"
        role="switch"
        id={id}
        aria-checked={isChecked}
        disabled={disabled}
        data-state={isChecked ? 'checked' : 'unchecked'}
        className={className}
        onClick={() => setChecked(!isChecked)}
        {...aria}
      >
        <span aria-hidden="true" data-part="thumb" />
        {children}
        {name ? (
          <input
            type="checkbox"
            name={name}
            checked={isChecked}
            readOnly
            tabIndex={-1}
            aria-hidden="true"
            style={{
              position: 'absolute',
              width: 1,
              height: 1,
              opacity: 0,
              margin: -1,
              pointerEvents: 'none',
            }}
          />
        ) : null}
      </button>
    );
  },
);
