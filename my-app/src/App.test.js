import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from './App';

// CrownViewer.test.js exercises the artwork independently of page navigation.
jest.mock('./CrownViewer', () => () => null);

// jsdom does not implement the native modal dialog methods.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
});

beforeEach(() => {
  window.history.replaceState(null, '', '/');
  window.scrollTo = jest.fn();
});

function renderPage(hash = '') {
  window.history.replaceState(null, '', '/' + hash);
  return render(<App />);
}

const sections = [
  ['projects', /selected projects/i, '#/projects'],
  ['experience', /^experience/i, '#/background'],
  ['about', /about me/i, '#/about'],
  ['contact', /get in touch/i, '#/contact'],
];

test.each(['', '#top', '#/'])('shows the four landing links at "%s"', (hash) => {
  renderPage(hash);
  const nav = within(screen.getByRole('navigation', { name: 'Main navigation' }));
  expect(screen.getByRole('main', { name: 'Monkey King crown' })).toBeVisible();
  expect(screen.getAllByRole('link')).toHaveLength(4);
  for (const [section, heading] of sections) {
    expect(nav.getByRole('link', { name: section })).toHaveAttribute('href', '#' + section);
    expect(screen.queryByRole('heading', { name: heading })).not.toBeInTheDocument();
  }
});

test.each(sections)(
  'opens %s from the landing page and returns to the crown',
  async (section, heading) => {
    renderPage();
    fireEvent.click(screen.getByRole('link', { name: section }));
    expect(await screen.findByRole('heading', { name: heading })).toBeVisible();
    expect(screen.getByRole('main', { name: section })).toHaveFocus();
    const back = screen.getByRole('link', { name: /back to crown/i });
    expect(back).toHaveAttribute('href', '#top');
    fireEvent.click(back);
    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: heading })).not.toBeInTheDocument(),
    );
    expect(screen.getAllByRole('link')).toHaveLength(4);
    expect(screen.getByRole('link', { name: section })).toHaveFocus();
  },
);

test.each(sections)('opens the original %s URL', (_section, heading, legacyHash) => {
  renderPage(legacyHash);
  expect(screen.getByRole('heading', { name: heading })).toBeVisible();
  expect(screen.getByRole('link', { name: /back to crown/i })).toBeVisible();
});

test('shows all three industry positions', () => {
  renderPage('#experience');
  const experience = within(screen.getByRole('region', { name: /experience/i }));
  expect(experience.getByText(/ASIC Verification/i)).toBeVisible();
  expect(experience.getByText(/Business Applications Intern/i)).toBeVisible();
  expect(experience.getByText(/Advanced Analytics Intern/i)).toBeVisible();
});

test('filters selected projects by discipline and expands the full project list', () => {
  renderPage('#projects');
  const projects = within(screen.getByRole('region', { name: /selected projects/i }));
  const proxyCat = () => projects.queryByRole('heading', { name: /proxy cat/i });
  const cpu = () => projects.queryByRole('heading', { name: /8-bit cpu/i });
  expect(proxyCat()).toBeVisible();
  fireEvent.click(projects.getByRole('button', { name: 'Hardware' }));
  expect(cpu()).toBeVisible();
  expect(proxyCat()).not.toBeInTheDocument();
  fireEvent.click(projects.getByRole('button', { name: 'Software' }));
  expect(cpu()).not.toBeInTheDocument();
  expect(proxyCat()).toBeVisible();
  fireEvent.click(projects.getByRole('button', { name: 'All' }));
  expect(proxyCat()).toBeVisible();
  expect(cpu()).toBeVisible();
  fireEvent.click(projects.getByRole('button', { name: /show all .* projects/i }));
  expect(projects.getByRole('heading', { name: 'Lazy Way' })).toBeVisible();
  fireEvent.click(projects.getByRole('button', { name: /show featured projects/i }));
  expect(projects.queryByRole('heading', { name: 'Lazy Way' })).not.toBeInTheDocument();
});

test('opens named project details and restores focus after closing or cancelling', () => {
  renderPage('#projects');
  const projects = within(screen.getByRole('region', { name: /selected projects/i }));
  const trigger = projects.getByRole('button', { name: /proxy cat/i });
  expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
  trigger.focus();
  fireEvent.click(trigger);
  const dialog = screen.getByRole('dialog', { name: /proxy cat/i });
  expect(dialog).toBeVisible();
  const close = within(dialog).getByRole('button', { name: /close/i });
  close.focus();
  fireEvent.click(close);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
  fireEvent.click(trigger);
  const reopened = screen.getByRole('dialog', { name: /proxy cat/i });
  within(reopened).getByRole('button', { name: /close/i }).focus();
  // Browsers emit cancel when a visitor presses Escape in a modal.
  fireEvent(reopened, new Event('cancel'));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
});
