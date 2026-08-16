import { useState, type ReactNode } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Modal,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  ToastProvider,
  Tooltip,
  useToast,
} from '../src';

function SwitchDemo() {
  const [on, setOn] = useState(false);
  return (
    <div className="row">
      <Switch checked={on} onCheckedChange={setOn} className="switch">
        <span className="switch-label">Enable notifications</span>
      </Switch>
      <span className="muted">state: {on ? 'on' : 'off'}</span>
    </div>
  );
}

function ModalDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="btn" type="button" onClick={() => setOpen(true)}>
        Open modal
      </button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Delete project"
        description="This permanently removes the project and all of its data."
        className="modal"
      >
        <div className="row" style={{ marginTop: '1rem' }}>
          <button className="btn danger" type="button" onClick={() => setOpen(false)}>
            Delete
          </button>
          <button className="btn" type="button" onClick={() => setOpen(false)}>
            Cancel
          </button>
        </div>
      </Modal>
    </>
  );
}

function ToastDemo() {
  const { toast } = useToast();
  return (
    <button className="btn" type="button" onClick={() => toast('Changes saved.')}>
      Show toast
    </button>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function App() {
  return (
    <ToastProvider>
      <main className="page">
        <header>
          <h1>react-a11y-ui-kit</h1>
          <p className="muted">
            Accessible React + TypeScript components. Try everything with the
            keyboard.
          </p>
        </header>

        <Section title="Switch">
          <SwitchDemo />
        </Section>

        <Section title="Tabs">
          <Tabs defaultValue="overview" className="tabs">
            <TabList aria-label="Project" className="tablist">
              <Tab value="overview" className="tab">
                Overview
              </Tab>
              <Tab value="settings" className="tab">
                Settings
              </Tab>
              <Tab value="members" className="tab">
                Members
              </Tab>
            </TabList>
            <TabPanel value="overview" className="tabpanel">
              Arrow keys move between tabs; the panel updates automatically.
            </TabPanel>
            <TabPanel value="settings" className="tabpanel">
              Settings content.
            </TabPanel>
            <TabPanel value="members" className="tabpanel">
              Members content.
            </TabPanel>
          </Tabs>
        </Section>

        <Section title="Accordion">
          <Accordion type="single" collapsible defaultValue={['a']}>
            {[
              { v: 'a', q: 'What is this kit?', a: 'A set of headless, accessible primitives.' },
              { v: 'b', q: 'Is it keyboard friendly?', a: 'Every component is fully operable by keyboard.' },
              { v: 'c', q: 'Does it ship styles?', a: 'No — it is headless; you bring the CSS.' },
            ].map(({ v, q, a }) => (
              <AccordionItem key={v} value={v} className="accordion-item">
                <AccordionTrigger className="accordion-trigger">{q}</AccordionTrigger>
                <AccordionContent className="accordion-content">{a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Section>

        <Section title="Tooltip">
          <Tooltip label="Opens the docs in a new tab" className="tooltip">
            <button className="btn" type="button">
              Hover or focus me
            </button>
          </Tooltip>
        </Section>

        <Section title="Modal">
          <ModalDemo />
        </Section>

        <Section title="Toast">
          <ToastDemo />
        </Section>
      </main>
    </ToastProvider>
  );
}
