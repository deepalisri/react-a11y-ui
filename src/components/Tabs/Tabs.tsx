import {
  createContext,
  useContext,
  useId,
  useMemo,
  useRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';

type Orientation = 'horizontal' | 'vertical';

interface TabsContextValue {
  value: string;
  setValue: (value: string) => void;
  idBase: string;
  orientation: Orientation;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(component: string): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) {
    throw new Error(`<${component}> must be rendered inside <Tabs>`);
  }
  return ctx;
}

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Controlled selected tab value. */
  value?: string;
  /** Initially selected tab value when uncontrolled. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: Orientation;
  children: ReactNode;
}

export function Tabs({
  value,
  defaultValue,
  onValueChange,
  orientation = 'horizontal',
  children,
  ...rest
}: TabsProps) {
  const [selected, setSelected] = useControllableState<string>({
    value,
    defaultValue: defaultValue ?? '',
    onChange: onValueChange,
  });
  const idBase = useId();

  const ctx = useMemo<TabsContextValue>(
    () => ({ value: selected, setValue: setSelected, idBase, orientation }),
    [selected, setSelected, idBase, orientation],
  );

  return (
    <TabsContext.Provider value={ctx}>
      <div data-orientation={orientation} {...rest}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

export type TabListProps = HTMLAttributes<HTMLDivElement>;

export function TabList({ children, onKeyDown, ...rest }: TabListProps) {
  const { orientation } = useTabsContext('TabList');
  const ref = useRef<HTMLDivElement>(null);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    const tabs = Array.from(
      ref.current?.querySelectorAll<HTMLElement>('[role="tab"]:not([disabled])') ??
        [],
    );
    if (tabs.length === 0) return;

    const currentIndex = tabs.indexOf(document.activeElement as HTMLElement);
    if (currentIndex === -1) return;

    const horizontal = orientation === 'horizontal';
    const nextKey = horizontal ? 'ArrowRight' : 'ArrowDown';
    const prevKey = horizontal ? 'ArrowLeft' : 'ArrowUp';

    let nextIndex = -1;
    if (event.key === nextKey) nextIndex = (currentIndex + 1) % tabs.length;
    else if (event.key === prevKey)
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = tabs.length - 1;

    if (nextIndex !== -1) {
      event.preventDefault();
      const next = tabs[nextIndex];
      next.focus();
      next.click(); // automatic activation follows focus
    }
  };

  return (
    <div
      {...rest}
      ref={ref}
      role="tablist"
      aria-orientation={orientation}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  );
}

export interface TabProps
  extends Omit<HTMLAttributes<HTMLButtonElement>, 'value'> {
  value: string;
  disabled?: boolean;
  children: ReactNode;
}

export function Tab({ value, disabled = false, children, ...rest }: TabProps) {
  const { value: selected, setValue, idBase } = useTabsContext('Tab');
  const isSelected = selected === value;

  return (
    <button
      {...rest}
      type="button"
      role="tab"
      id={`${idBase}-tab-${value}`}
      aria-selected={isSelected}
      aria-controls={`${idBase}-panel-${value}`}
      tabIndex={isSelected ? 0 : -1}
      disabled={disabled}
      data-state={isSelected ? 'active' : 'inactive'}
      onClick={() => setValue(value)}
    >
      {children}
    </button>
  );
}

export interface TabPanelProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
  children: ReactNode;
}

export function TabPanel({ value, children, ...rest }: TabPanelProps) {
  const { value: selected, idBase } = useTabsContext('TabPanel');
  const isSelected = selected === value;

  return (
    <div
      {...rest}
      role="tabpanel"
      id={`${idBase}-panel-${value}`}
      aria-labelledby={`${idBase}-tab-${value}`}
      tabIndex={0}
      hidden={!isSelected}
    >
      {isSelected ? children : null}
    </div>
  );
}
