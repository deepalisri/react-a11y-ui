import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { Tooltip } from './Tooltip';

function Example() {
  return (
    <Tooltip label="Opens in a new tab">
      <button type="button">Help</button>
    </Tooltip>
  );
}

describe('Tooltip', () => {
  it('is hidden until the trigger is focused or hovered', () => {
    render(<Example />);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('shows on focus and links via aria-describedby', async () => {
    const user = userEvent.setup();
    render(<Example />);
    const button = screen.getByRole('button', { name: 'Help' });

    await user.tab();
    expect(button).toHaveFocus();

    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveTextContent('Opens in a new tab');
    expect(button).toHaveAttribute(
      'aria-describedby',
      tooltip.getAttribute('id'),
    );
  });

  it('hides on blur', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.tab();
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    await user.tab(); // move focus away
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('shows on hover and hides on unhover', async () => {
    const user = userEvent.setup();
    render(<Example />);
    const button = screen.getByRole('button', { name: 'Help' });

    await user.hover(button);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();

    await user.unhover(button);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('dismisses on Escape while focused', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.tab();
    expect(screen.getByRole('tooltip')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('has no axe violations while open', async () => {
    const user = userEvent.setup();
    const { container } = render(<Example />);
    await user.tab();
    expect(await axe(container)).toHaveNoViolations();
  });
});
