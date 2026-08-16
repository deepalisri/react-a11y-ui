# react-a11y-ui-kit

**A small, dependency-free, fully-typed library of accessible React components — built to the [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/), with a test suite that asserts real keyboard and screen-reader behaviour (not just that things render).**

The components are *headless*: they ship semantics, state, focus management, and
ARIA wiring, and leave visual styling to you via `className` and
`data-*` attributes. Think Radix / Headless UI, in a compact, readable codebase.

> React 18 · TypeScript (strict) · Vite library build · Vitest · React Testing
> Library · jest-axe. Zero runtime dependencies; React is a peer dependency.

---

## Components

| Component | Pattern | Accessibility highlights |
|-----------|---------|--------------------------|
| `Switch` | [Switch](https://www.w3.org/WAI/ARIA/apg/patterns/switch/) | `role="switch"` + `aria-checked`, native button keys, optional hidden checkbox for forms |
| `Tabs` / `TabList` / `Tab` / `TabPanel` | [Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) | Roving tabindex, Arrow/Home/End keys, `aria-selected`, `aria-controls`/`aria-labelledby` |
| `Accordion*` | [Accordion / Disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/) | Headings around triggers, `aria-expanded`, `region` panels, single/multiple |
| `Modal` | [Dialog (modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | Portal, focus trap, focus restore, `Escape`, backdrop close, `aria-modal` |
| `Tooltip` | [Tooltip](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/) | Shows on hover **and** focus, `aria-describedby`, `Escape` to dismiss |
| `ToastProvider` / `useToast` | Live region | Polite `role="status"` announcements inside a labelled region landmark |
| `VisuallyHidden` | Utility | Robust screen-reader-only text |
| `useControllableState` | Hook | Controlled/uncontrolled state in one component |

## Install & use

```bash
npm install react-a11y-ui-kit
```

```tsx
import { Tabs, TabList, Tab, TabPanel } from 'react-a11y-ui-kit';

function Example() {
  return (
    <Tabs defaultValue="overview">
      <TabList aria-label="Project">
        <Tab value="overview">Overview</Tab>
        <Tab value="settings">Settings</Tab>
      </TabList>
      <TabPanel value="overview">…</TabPanel>
      <TabPanel value="settings">…</TabPanel>
    </Tabs>
  );
}
```

Controlled and uncontrolled usage are both supported everywhere state is
involved:

```tsx
// uncontrolled
<Switch defaultChecked onCheckedChange={console.log}>Wi-Fi</Switch>

// controlled
<Switch checked={on} onCheckedChange={setOn}>Wi-Fi</Switch>
```

Imperative toasts via a hook:

```tsx
import { ToastProvider, useToast } from 'react-a11y-ui-kit';

function SaveButton() {
  const { toast } = useToast();
  return <button onClick={() => toast('Saved!')}>Save</button>;
}

// wrap your app once
<ToastProvider><SaveButton /></ToastProvider>;
```

## Scripts

```bash
npm install
npm test          # run the full Vitest + Testing Library + jest-axe suite
npm run test:watch
npm run typecheck # strict TypeScript
npm run dev       # interactive playground (demo/)
npm run build     # emit dist/ (ESM + UMD) with .d.ts type declarations
```

## Testing philosophy

Every component is verified through the accessibility tree and the keyboard, the
way a real user experiences it:

- Queries are **role-based** (`getByRole('switch')`, `getByRole('tab')`), so a
  test only passes if assistive tech can find the element.
- Keyboard flows are driven with `@testing-library/user-event` — Arrow keys move
  tabs, `Space` toggles the switch, `Escape` closes the modal, `Tab` wraps
  inside the focus trap.
- Each component includes a **`jest-axe`** assertion (`toHaveNoViolations`) as an
  automated a11y gate.

```tsx
it('moves selection with Arrow keys', async () => {
  const user = userEvent.setup();
  render(<Example />);
  screen.getByRole('tab', { name: 'Account' }).focus();
  await user.keyboard('{ArrowRight}');
  expect(screen.getByRole('tab', { name: 'Password' })).toHaveFocus();
});
```

## Project layout

```
src/
├── components/
│   ├── Switch/            Switch.tsx · Switch.test.tsx · index.ts
│   ├── Tabs/              Tabs.tsx · Tabs.test.tsx · index.ts
│   ├── Accordion/         …
│   ├── Modal/             …
│   ├── Tooltip/           …
│   ├── Toast/             …
│   └── VisuallyHidden/    …
├── hooks/
│   └── useControllableState.ts
└── index.ts               public barrel export
demo/                       Vite playground (npm run dev)
```

## Design decisions

- **Headless by default.** Components own behaviour and ARIA, not looks. This
  keeps them reusable across design systems and easy to review.
- **Composition over configuration.** `Tabs`/`Accordion` are compound
  components sharing state through context, which reads naturally in JSX.
- **One state hook.** `useControllableState` gives every stateful component
  controlled/uncontrolled parity without duplicated logic.
- **Strict TypeScript.** Public props are exported types; `strict`,
  `noUnusedLocals`, and `noUnusedParameters` are on.

## License

[MIT](./LICENSE)
