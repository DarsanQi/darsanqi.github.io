import { act } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import CrownViewer from './CrownViewer';
import App from './App';

// Exercise the gallery controls independently of browser GPU and asset loading.
jest.mock('./CrownViewer', () => jest.fn(() => null));

function currentViewerProps() {
  return CrownViewer.mock.calls[CrownViewer.mock.calls.length - 1][0];
}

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
  setReducedMotion(false);
  Element.prototype.scrollIntoView = jest.fn();
});

function setReducedMotion(reduced) {
  window.matchMedia = (query) => ({
    media: query,
    matches: reduced && query === '(prefers-reduced-motion: reduce)',
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  });
}

test('shows all three industry positions', () => {
  render(<App />);
  const experience = within(screen.getByRole('region', { name: /experience/i }));
  expect(experience.getByText(/ASIC Verification/i)).toBeVisible();
  expect(experience.getByText(/Business Applications Intern/i)).toBeVisible();
  expect(experience.getByText(/Advanced Analytics Intern/i)).toBeVisible();
});

test('filters selected projects by discipline and expands the full project list', () => {
  render(<App />);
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
  render(<App />);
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

test('identifies the artist and crown in the gallery', () => {
  render(<App />);
  const gallery = within(screen.getByRole('region', { name: 'Darsan Qi' }));
  expect(gallery.getByRole('heading', { level: 1, name: 'Darsan Qi' })).toBeVisible();
  expect(gallery.getByRole('heading', { name: 'Monkey King crown' })).toBeVisible();
  expect(gallery.getByRole('link', { name: /view projects/i })).toHaveAttribute(
    'href',
    '#projects',
  );
});

test('pauses and resumes rotation on the crown viewer', () => {
  render(<App />);
  act(() => currentViewerProps().onStatusChange('ready'));
  expect(currentViewerProps().playing).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'Pause rotation' }));
  expect(currentViewerProps().playing).toBe(false);
  fireEvent.click(screen.getByRole('button', { name: 'Play rotation' }));
  expect(currentViewerProps().playing).toBe(true);
  expect(screen.getByRole('button', { name: 'Pause rotation' })).toBeEnabled();
});

test('starts with a stationary crown when visitors prefer reduced motion', () => {
  setReducedMotion(true);
  render(<App />);
  act(() => currentViewerProps().onStatusChange('ready'));
  expect(currentViewerProps().playing).toBe(false);
  fireEvent.click(screen.getByRole('button', { name: 'Play rotation' }));
  expect(currentViewerProps().playing).toBe(true);
});

test('offers manual playback when the browser blocks autoplay', () => {
  render(<App />);
  act(() => currentViewerProps().onStatusChange('blocked'));
  expect(currentViewerProps().playing).toBe(false);
  fireEvent.click(screen.getByRole('button', { name: 'Play rotation' }));
  expect(currentViewerProps().playing).toBe(true);
});

test('identifies the still view when the interactive crown is unavailable', () => {
  render(<App />);
  act(() => currentViewerProps().onStatusChange('poster'));
  expect(screen.getByRole('button', { name: 'Still view' })).toBeDisabled();
  expect(
    screen.queryByRole('button', { name: /play rotation|pause rotation/i }),
  ).not.toBeInTheDocument();
});

test.each([
  ['#/', '#top'],
  ['#/background', '#experience'],
  ['#/projects', '#projects'],
  ['#/about', '#about'],
  ['#/contact', '#contact'],
])('opens legacy link %s at section %s', (legacyHash, sectionHash) => {
  window.history.replaceState(null, '', legacyHash);
  render(<App />);
  expect(Element.prototype.scrollIntoView.mock.instances).toContainEqual(
    expect.objectContaining({ id: sectionHash.slice(1) }),
  );
});
