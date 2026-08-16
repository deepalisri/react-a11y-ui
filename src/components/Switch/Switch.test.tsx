import { describe, it, expect, vi } from 'vitest';
import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { Switch } from './Switch';

describe('Switch', () => {
  it('exposes the switch role with the correct checked state', () => {
    render(<Switch defaultChecked>Wi-Fi</Switch>);
    expect(screen.getByRole('switch', { name: 'Wi-Fi' })).toBeChecked();
  });

  it('toggles on click and reports the new value', async () => {
    const onCheckedChange = vi.fn();
    const user = userEvent.setup();
    render(<Switch onCheckedChange={onCheckedChange}>Wi-Fi</Switch>);

    const control = screen.getByRole('switch');
    expect(control).toHaveAttribute('aria-checked', 'false');

    await user.click(control);
    expect(control).toHaveAttribute('aria-checked', 'true');
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
  });

  it('toggles with the keyboard (Space)', async () => {
    const user = userEvent.setup();
    render(<Switch>Wi-Fi</Switch>);
    const control = screen.getByRole('switch');
    control.focus();
    await user.keyboard(' ');
    expect(control).toHaveAttribute('aria-checked', 'true');
  });

  it('does not toggle when disabled', async () => {
    const onCheckedChange = vi.fn();
    const user = userEvent.setup();
    render(
      <Switch disabled onCheckedChange={onCheckedChange}>
        Wi-Fi
      </Switch>,
    );
    await user.click(screen.getByRole('switch'));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it('honours a controlled value', async () => {
    function Controlled() {
      const [on, setOn] = useState(false);
      return (
        <>
          <Switch checked={on} onCheckedChange={setOn}>
            Wi-Fi
          </Switch>
          <span data-testid="state">{on ? 'on' : 'off'}</span>
        </>
      );
    }
    const user = userEvent.setup();
    render(<Controlled />);
    await user.click(screen.getByRole('switch'));
    expect(screen.getByTestId('state')).toHaveTextContent('on');
  });

  it('has no axe violations', async () => {
    const { container } = render(<Switch>Wi-Fi</Switch>);
    expect(await axe(container)).toHaveNoViolations();
  });
});
