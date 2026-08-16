import type { CSSProperties, HTMLAttributes } from 'react';

const style: CSSProperties = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

export type VisuallyHiddenProps = HTMLAttributes<HTMLSpanElement>;

/**
 * Renders content that is invisible on screen but available to assistive
 * technology — the standard, robust "sr-only" technique (not `display:none`,
 * which would hide it from screen readers too).
 */
export function VisuallyHidden({
  style: styleOverride,
  ...rest
}: VisuallyHiddenProps) {
  return <span style={{ ...style, ...styleOverride }} {...rest} />;
}
