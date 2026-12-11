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

const originalAnimate = Element.prototype.animate;
const originalMatchMedia = window.matchMedia;

afterEach(() => {
  if (originalAnimate) Element.prototype.animate = originalAnimate;
  else delete Element.prototype.animate;
  window.matchMedia = originalMatchMedia;
  jest.restoreAllMocks();
});

function enablePageAnimations() {
  jest.spyOn(Element.prototype, 'getClientRects').mockReturnValue([{ width: 600, height: 400 }]);
  const animations = [];
  Element.prototype.animate = () => {
    let finish;
    let abort;
    const finished = new Promise((resolve, reject) => {
      finish = resolve;
      abort = reject;
    });
    const animation = { finished, finish, cancel: jest.fn(() => abort(new Error('cancelled'))) };
    animations.push(animation);
    return animation;
  };
  return animations;
}

function renderPage(hash = '') {
  window.history.replaceState(null, '', '/' + hash);
  return render(<App />);
}

const sections = [
  ['projects', /^(?:selected )?projects$/i, '#/projects'],
  ['experience', /^experience/i, '#/background'],
  ['contact', /get in touch/i, '#/contact'],
];

test.each(['', '#top', '#/', '#about', '#/about'])('shows the introduction and three landing links at "%s"', (hash) => {
  renderPage(hash);
  const nav = within(screen.getByRole('navigation', { name: 'Main navigation' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Darsan Qi' })).toBeVisible();
  expect(screen.getByText(/university of toronto/i)).toBeVisible();
  expect(screen.getAllByRole('link')).toHaveLength(3);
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
    await waitFor(() => expect(screen.getByRole('main', { name: section })).toHaveFocus());
    const back = screen.getByRole('link', { name: /^back$/i });
    expect(back).toHaveAttribute('href', '#top');
    fireEvent.click(back);
    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: heading })).not.toBeInTheDocument(),
    );
    expect(screen.getAllByRole('link')).toHaveLength(3);
    await waitFor(() => expect(screen.getByRole('link', { name: section })).toHaveFocus());
  },
);

test.each(sections)('opens the original %s URL', (_section, heading, legacyHash) => {
  renderPage(legacyHash);
  expect(screen.getByRole('heading', { name: heading })).toBeVisible();
  expect(screen.getByRole('link', { name: /^back$/i })).toBeVisible();
});

test('changing the destination mid-fold opens the latest selection', async () => {
  const animations = enablePageAnimations();
  renderPage();
  fireEvent.click(screen.getByRole('link', { name: 'projects' }));
  await waitFor(() => expect(animations.length).toBeGreaterThan(0));
  expect(screen.getByRole('heading', { name: 'Darsan Qi' })).toBeVisible();
  const initialFold = animations.length;

  fireEvent.click(screen.getByRole('link', { name: 'contact' }));
  await waitFor(() => expect(animations.length).toBeGreaterThan(initialFold));
  expect(animations[0].cancel).toHaveBeenCalled();
  const entering = animations.length;
  animations.slice(initialFold).forEach(animation => animation.finish());
  expect(await screen.findByRole('heading', { name: /get in touch/i })).toBeVisible();
  expect(screen.queryByRole('heading', { name: /^projects$/i })).not.toBeInTheDocument();
  expect(animations.length).toBeGreaterThan(entering);
  animations.slice(entering).forEach(animation => animation.finish());
});

test('opens the requested page without a fold when reduced motion is preferred', async () => {
  window.matchMedia = query => ({ matches: query === '(prefers-reduced-motion: reduce)' });
  const animations = enablePageAnimations();
  renderPage();
  fireEvent.click(screen.getByRole('link', { name: 'projects' }));
  expect(await screen.findByRole('heading', { name: /^projects$/i })).toBeVisible();
  expect(animations).toHaveLength(0);
});

test('shows all three industry positions', () => {
  renderPage('#experience');
  const experience = within(screen.getByRole('region', { name: /experience/i }));
  expect(experience.getByText(/ASIC Verification/i)).toBeVisible();
  expect(experience.getByText(/Business Applications Intern/i)).toBeVisible();
  expect(experience.getByText(/Advanced Analytics Intern/i)).toBeVisible();
});

test('shows all projects with the hardware work first', () => {
  renderPage('#projects');
  const projects = within(screen.getByRole('region', { name: /^(?:selected )?projects$/i }));
  const headings = projects.getAllByRole('heading', { level: 2 });
  expect(headings.map(heading => heading.textContent)).toEqual(['Hardware', 'Software']);
  const hardware = within(projects.getByRole('region', { name: 'Hardware' }));
  for (const name of ['Project Alpha', '8-bit CPU', 'Nios Orbit']) {
    expect(hardware.getByRole('button', { name })).toBeVisible();
  }
  const software = within(projects.getByRole('region', { name: 'Software' }));
  for (const name of ['Proxy Cat', 'Lazy Way']) {
    expect(software.getByRole('button', { name })).toBeVisible();
  }
  expect(projects.queryByRole('group', { name: /filter projects/i })).not.toBeInTheDocument();
});

test('opens named project details and restores focus after closing or cancelling', () => {
  renderPage('#projects');
  const projects = within(screen.getByRole('region', { name: /^(?:selected )?projects$/i }));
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
