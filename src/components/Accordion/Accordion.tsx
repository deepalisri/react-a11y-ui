import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useId,
  useMemo,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';

interface AccordionContextValue {
  isOpen: (value: string) => boolean;
  toggle: (value: string) => void;
  idBase: string;
}

const AccordionContext = createContext<AccordionContextValue | null>(null);
const ItemContext = createContext<string | null>(null);

function useAccordionContext(component: string): AccordionContextValue {
  const ctx = useContext(AccordionContext);
  if (!ctx) throw new Error(`<${component}> must be rendered inside <Accordion>`);
  return ctx;
}

function useItemValue(component: string): string {
  const value = useContext(ItemContext);
  if (value === null) {
    throw new Error(`<${component}> must be rendered inside <AccordionItem>`);
  }
  return value;
}

export interface AccordionProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** `single` closes other panels when one opens; `multiple` allows many. */
  type?: 'single' | 'multiple';
  /** In `single` mode, allow closing the open panel by clicking it again. */
  collapsible?: boolean;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  children: ReactNode;
}

export function Accordion({
  type = 'single',
  collapsible = false,
  value,
  defaultValue,
  onValueChange,
  children,
  ...rest
}: AccordionProps) {
  const [open, setOpen] = useControllableState<string[]>({
    value,
    defaultValue: defaultValue ?? [],
    onChange: onValueChange,
  });
  const idBase = useId();

  const isOpen = useCallback((v: string) => open.includes(v), [open]);

  const toggle = useCallback(
    (v: string) => {
      const currentlyOpen = open.includes(v);
      let next: string[];
      if (type === 'multiple') {
        next = currentlyOpen ? open.filter((x) => x !== v) : [...open, v];
      } else if (currentlyOpen) {
        next = collapsible ? [] : open;
      } else {
        next = [v];
      }
      setOpen(next);
    },
    [open, type, collapsible, setOpen],
  );

  const ctx = useMemo<AccordionContextValue>(
    () => ({ isOpen, toggle, idBase }),
    [isOpen, toggle, idBase],
  );

  return (
    <AccordionContext.Provider value={ctx}>
      <div {...rest}>{children}</div>
    </AccordionContext.Provider>
  );
}

export interface AccordionItemProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
  children: ReactNode;
}

export function AccordionItem({ value, children, ...rest }: AccordionItemProps) {
  const { isOpen } = useAccordionContext('AccordionItem');
  return (
    <ItemContext.Provider value={value}>
      <div {...rest} data-state={isOpen(value) ? 'open' : 'closed'}>
        {children}
      </div>
    </ItemContext.Provider>
  );
}

export interface AccordionTriggerProps
  extends HTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  /** Heading level to wrap the trigger in (APG recommends a real heading). */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
}

export function AccordionTrigger({
  children,
  headingLevel = 3,
  ...rest
}: AccordionTriggerProps) {
  const { isOpen, toggle, idBase } = useAccordionContext('AccordionTrigger');
  const value = useItemValue('AccordionTrigger');
  const open = isOpen(value);

  const button = (
    <button
      {...rest}
      type="button"
      id={`${idBase}-trigger-${value}`}
      aria-expanded={open}
      aria-controls={`${idBase}-content-${value}`}
      data-state={open ? 'open' : 'closed'}
      onClick={() => toggle(value)}
    >
      {children}
    </button>
  );

  return createElement(`h${headingLevel}`, { style: { margin: 0 } }, button);
}

export interface AccordionContentProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function AccordionContent({
  children,
  ...rest
}: AccordionContentProps) {
  const { isOpen, idBase } = useAccordionContext('AccordionContent');
  const value = useItemValue('AccordionContent');
  const open = isOpen(value);

  return (
    <div
      {...rest}
      role="region"
      id={`${idBase}-content-${value}`}
      aria-labelledby={`${idBase}-trigger-${value}`}
      data-state={open ? 'open' : 'closed'}
      hidden={!open}
    >
      {children}
    </div>
  );
}
