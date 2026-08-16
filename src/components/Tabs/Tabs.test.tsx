import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { Tabs, TabList, Tab, TabPanel } from './Tabs';

function Example() {
  return (
    <Tabs defaultValue="account">
      <TabList aria-label="Settings">
        <Tab value="account">Account</Tab>
        <Tab value="password">Password</Tab>
        <Tab value="danger" disabled>
          Danger
        </Tab>
      </TabList>
      <TabPanel value="account">Account panel</TabPanel>
      <TabPanel value="password">Password panel</TabPanel>
      <TabPanel value="danger">Danger panel</TabPanel>
    </Tabs>
  );
}

describe('Tabs', () => {
  it('wires up the ARIA tab / tabpanel relationships', () => {
    render(<Example />);
    const accountTab = screen.getByRole('tab', { name: 'Account' });
    const accountPanel = screen.getByRole('tabpanel', { name: 'Account' });

    expect(accountTab).toHaveAttribute('aria-selected', 'true');
    expect(accountTab).toHaveAttribute(
      'aria-controls',
      accountPanel.getAttribute('id'),
    );
    expect(accountPanel).toHaveAttribute(
      'aria-labelledby',
      accountTab.getAttribute('id'),
    );
  });

  it('shows only the selected panel', () => {
    render(<Example />);
    expect(screen.getByText('Account panel')).toBeVisible();
    expect(screen.queryByText('Password panel')).not.toBeInTheDocument();
  });

  it('uses roving tabindex (only the selected tab is tabbable)', () => {
    render(<Example />);
    expect(screen.getByRole('tab', { name: 'Account' })).toHaveAttribute(
      'tabindex',
      '0',
    );
    expect(screen.getByRole('tab', { name: 'Password' })).toHaveAttribute(
      'tabindex',
      '-1',
    );
  });

  it('activates on click', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole('tab', { name: 'Password' }));
    expect(screen.getByText('Password panel')).toBeVisible();
    expect(screen.getByRole('tab', { name: 'Password' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('moves selection with Arrow keys and wraps at the ends', async () => {
    const user = userEvent.setup();
    render(<Example />);
    const account = screen.getByRole('tab', { name: 'Account' });
    account.focus();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Password' })).toHaveFocus();
    expect(screen.getByText('Password panel')).toBeVisible();

    // Password -> next skips the disabled "Danger" tab is not required by APG's
    // basic pattern; wrapping arrow from the last enabled tab returns to the
    // first. From Account, ArrowLeft wraps to the last enabled tab.
    account.focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Password' })).toHaveFocus();
  });

  it('supports Home and End', async () => {
    const user = userEvent.setup();
    render(<Example />);
    const password = screen.getByRole('tab', { name: 'Password' });
    password.focus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: 'Account' })).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Password' })).toHaveFocus();
  });

  it('has no axe violations', async () => {
    const { container } = render(<Example />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
