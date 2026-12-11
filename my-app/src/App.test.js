import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';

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

test('lets a visitor change the floral operator and displacement', () => {
  render(<App />);
  const group = within(screen.getByRole('group', { name: 'Render mode' }));
  expect(group.getByRole('button', { name: 'Raster' })).toHaveAttribute('aria-pressed', 'true');
  for (const mode of ['Points', 'Contour', 'Raster']) {
    fireEvent.click(group.getByRole('button', { name: mode }));
    expect(group.getByRole('button', { name: mode })).toHaveAttribute('aria-pressed', 'true');
    expect(group.getAllByRole('button', { pressed: true })).toHaveLength(1);
  }
  const strength = screen.getByRole('slider', { name: 'Displacement strength' });
  fireEvent.change(strength, { target: { value: '82' } });
  expect(strength).toHaveValue('82');
  expect(strength).toHaveAttribute('aria-valuetext', '82 percent');
});

test('pauses and resumes the animation', () => {
  render(<App />);
  const hero = screen.getByRole('region', { name: /darsan qi/i });
  fireEvent.click(screen.getByRole('button', { name: 'Pause motion' }));
  expect(hero).toHaveClass('paused');
  fireEvent.click(screen.getByRole('button', { name: 'Play motion' }));
  expect(hero).not.toHaveClass('paused');
  expect(screen.getByRole('button', { name: 'Pause motion' })).toBeVisible();
});

test('starts paused when visitors prefer reduced motion', () => {
  setReducedMotion(true);
  render(<App />);
  expect(screen.getByRole('region', { name: /darsan qi/i })).toHaveClass('paused');
  expect(screen.getByRole('button', { name: 'Play motion' })).toBeVisible();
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
