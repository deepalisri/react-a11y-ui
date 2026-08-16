import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from './Accordion';

function Example({
  type = 'single',
  collapsible = false,
}: {
  type?: 'single' | 'multiple';
  collapsible?: boolean;
}) {
  return (
    <Accordion type={type} collapsible={collapsible} defaultValue={['one']}>
      <AccordionItem value="one">
        <AccordionTrigger>Section one</AccordionTrigger>
        <AccordionContent>Content one</AccordionContent>
      </AccordionItem>
      <AccordionItem value="two">
        <AccordionTrigger>Section two</AccordionTrigger>
        <AccordionContent>Content two</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

describe('Accordion', () => {
  it('wires trigger and region together with aria-expanded / aria-controls', () => {
    render(<Example />);
    const trigger = screen.getByRole('button', { name: 'Section one' });
    const region = screen.getByRole('region', { name: 'Section one' });

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(trigger).toHaveAttribute(
      'aria-controls',
      region.getAttribute('id'),
    );
    expect(region).toHaveAttribute(
      'aria-labelledby',
      trigger.getAttribute('id'),
    );
  });

  it('renders each trigger inside a heading', () => {
    render(<Example />);
    expect(
      screen.getByRole('heading', { level: 3, name: 'Section one' }),
    ).toBeInTheDocument();
  });

  it('hides collapsed content from the accessibility tree', () => {
    render(<Example />);
    expect(screen.getByText('Content one')).toBeVisible();
    // "two" starts collapsed -> its region is hidden.
    expect(
      screen.queryByRole('region', { name: 'Section two' }),
    ).not.toBeInTheDocument();
  });

  it('in single mode, opening one panel closes the other', async () => {
    const user = userEvent.setup();
    render(<Example type="single" />);
    await user.click(screen.getByRole('button', { name: 'Section two' }));

    expect(
      screen.getByRole('button', { name: 'Section two' }),
    ).toHaveAttribute('aria-expanded', 'true');
    expect(
      screen.getByRole('button', { name: 'Section one' }),
    ).toHaveAttribute('aria-expanded', 'false');
  });

  it('in multiple mode, panels open independently', async () => {
    const user = userEvent.setup();
    render(<Example type="multiple" />);
    await user.click(screen.getByRole('button', { name: 'Section two' }));

    expect(
      screen.getByRole('button', { name: 'Section one' }),
    ).toHaveAttribute('aria-expanded', 'true');
    expect(
      screen.getByRole('button', { name: 'Section two' }),
    ).toHaveAttribute('aria-expanded', 'true');
  });

  it('keeps the open panel open in single non-collapsible mode', async () => {
    const user = userEvent.setup();
    render(<Example type="single" collapsible={false} />);
    await user.click(screen.getByRole('button', { name: 'Section one' }));
    expect(
      screen.getByRole('button', { name: 'Section one' }),
    ).toHaveAttribute('aria-expanded', 'true');
  });

  it('allows closing the open panel when collapsible', async () => {
    const user = userEvent.setup();
    render(<Example type="single" collapsible />);
    await user.click(screen.getByRole('button', { name: 'Section one' }));
    expect(
      screen.getByRole('button', { name: 'Section one' }),
    ).toHaveAttribute('aria-expanded', 'false');
  });

  it('has no axe violations', async () => {
    const { container } = render(<Example />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
