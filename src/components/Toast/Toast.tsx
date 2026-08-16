import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export interface ToastOptions {
  /** Auto-dismiss delay in ms. Use `Infinity` to keep it until dismissed. Defaults to the provider's `duration`. */
  duration?: number;
}

interface ToastItem {
  id: string;
  message: ReactNode;
}

interface ToastContextValue {
  toast: (message: ReactNode, options?: ToastOptions) => string;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export interface ToastProviderProps {
  children: ReactNode;
  /** Default auto-dismiss delay in ms. Defaults to 5000. */
  duration?: number;
  /** Accessible label for the notifications landmark. */
  label?: string;
}

/**
 * Provides an imperative toast API via `useToast()` and renders a polite live
 * region so notifications are announced by screen readers without stealing
 * focus. Each toast is a `role="status"` node inside an
 * `aria-label`-ed region landmark.
 */
export function ToastProvider({
  children,
  duration = 5000,
  label = 'Notifications',
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const idRef = useRef(0);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (message: ReactNode, options?: ToastOptions) => {
      const id = `toast-${(idRef.current += 1)}`;
      setToasts((prev) => [...prev, { id, message }]);

      const ms = options?.duration ?? duration;
      if (Number.isFinite(ms)) {
        setTimeout(() => dismiss(id), ms);
      }
      return id;
    },
    [dismiss, duration],
  );

  const ctx = useMemo<ToastContextValue>(
    () => ({ toast, dismiss }),
    [toast, dismiss],
  );

  return (
    <ToastContext.Provider value={ctx}>
      {children}
      <div role="region" aria-label={label} data-part="toast-viewport">
        {toasts.map((t) => (
          <div key={t.id} role="status" data-part="toast">
            <span data-part="toast-message">{t.message}</span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => dismiss(t.id)}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast() must be used within a <ToastProvider>');
  }
  return ctx;
}
