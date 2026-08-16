import { describe, it, expect, vi } from 'vitest';
import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { Modal } from './Modal';

function Harness({
  closeOnBackdropClick = true,
}: {
  closeOnBackdropClick?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open
      </button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Delete item"
        description="This action cannot be undone."
        closeOnBackdropClick={closeOnBackdropClick}
      >
        <button type="button">Confirm</button>
        <button type="button" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </Modal>
    </>
  );
}

describe('Modal', () => {
  it('renders nothing while closed', () => {
    render(
      <Modal open={false} onOpenChange={() => {}} title="Delete item">
        <button type="button">Confirm</button>
      </Modal>,
    );
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('exposes an accessible name and description', () => {
    render(
      <Modal
        open
        onOpenChange={() => {}}
        title="Delete item"
        description="This action cannot be undone."
      >
        <button type="button">Confirm</button>
      </Modal>,
    );
    const dialog = screen.getByRole('dialog', { name: 'Delete item' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleDescription('This action cannot be undone.');
  });

  it('moves focus to the first focusable element on open', () => {
    render(
      <Modal open onOpenChange={() => {}} title="Delete item">
        <button type="button">Confirm</button>
      </Modal>,
    );
    expect(screen.getByRole('button', { name: 'Confirm' })).toHaveFocus();
  });

  it('closes on Escape', async () => {
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    render(
      <Modal open onOpenChange={onOpenChange} title="Delete item">
        <button type="button">Confirm</button>
      </Modal>,
    );
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('closes on backdrop click but not on dialog click', async () => {
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    render(
      <Modal open onOpenChange={onOpenChange} title="Delete item">
        <button type="button">Confirm</button>
      </Modal>,
    );

    await user.click(screen.getByRole('dialog'));
    expect(onOpenChange).not.toHaveBeenCalled();

    await user.click(screen.getByTestId('modal-overlay'));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('traps focus: Tab from the last element wraps to the first', async () => {
    const user = userEvent.setup();
    render(
      <Modal open onOpenChange={() => {}} title="Delete item">
        <button type="button">Confirm</button>
        <button type="button">Cancel</button>
      </Modal>,
    );
    screen.getByRole('button', { name: 'Cancel' }).focus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Confirm' })).toHaveFocus();
  });

  it('restores focus to the trigger after closing', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const trigger = screen.getByRole('button', { name: 'Open' });
    await user.click(trigger);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(trigger).toHaveFocus();
  });

  it('has no axe violations', async () => {
    const { baseElement } = render(
      <Modal
        open
        onOpenChange={() => {}}
        title="Delete item"
        description="This action cannot be undone."
      >
        <button type="button">Confirm</button>
      </Modal>,
    );
    expect(await axe(baseElement)).toHaveNoViolations();
  });
});
