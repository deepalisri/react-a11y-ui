import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { ToastProvider, useToast } from './Toast';

function Trigger({ duration }: { duration?: number }) {
  const { toast } = useToast();
  return (
    <button type="button" onClick={() => toast('Saved!', { duration })}>
      Save
    </button>
  );
}

describe('Toast', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('announces a toast in a polite live region landmark', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider duration={Infinity}>
        <Trigger />
      </ToastProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Save' }));

    const region = screen.getByRole('region', { name: 'Notifications' });
    const status = screen.getByRole('status');
    expect(region).toContainElement(status);
    expect(status).toHaveTextContent('Saved!');
  });

  it('can be dismissed with its dismiss button', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider duration={Infinity}>
        <Trigger />
      </ToastProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByRole('status')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Dismiss notification' }),
    );
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('auto-dismisses after the configured duration', () => {
    vi.useFakeTimers();
    render(
      <ToastProvider duration={3000}>
        <Trigger />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByRole('status')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('throws a helpful error when used outside a provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    function Orphan() {
      useToast();
      return null;
    }
    expect(() => render(<Orphan />)).toThrow(/ToastProvider/);
    spy.mockRestore();
  });

  it('has no axe violations with a toast visible', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ToastProvider duration={Infinity}>
        <Trigger />
      </ToastProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await axe(container)).toHaveNoViolations();
  });
});
