import { readFileSync } from 'fs';
import { join } from 'path';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import CrownViewer from './CrownViewer';
import { createAsciiCrown, decodeCrownMesh } from './asciiCrown';

const meshFile = join(__dirname, '../public/assets/crown/crown.bin');
const bytes = Uint8Array.from(readFileSync(meshFile)).buffer;

test.each([
  [800, 500],
  [320, 220],
])('draws a changing ASCII projection of the crown at %i × %i', (width, height) => {
  const frame = createAsciiCrown(decodeCrownMesh(bytes));
  const opening = frame(width, height, 0).rows.join('\n');
  const later = frame(width, height, 5).rows.join('\n');
  const ink = opening.replace(/\s/g, '');
  expect(ink).toMatch(/^[!-~]+$/);
  expect(new Set(ink).size).toBeGreaterThan(2);
  expect(later.replace(/\S/g, '#')).not.toEqual(opening.replace(/\S/g, '#'));
  const changingGlyphs = [...opening].filter(
    (character, index) => /\S/.test(character) && /\S/.test(later[index]) && character !== later[index],
  );
  expect(changingGlyphs.length).toBeGreaterThan(ink.length / 4);
  expect(frame(width, height, 0).rows.join('\n')).toEqual(opening);
});

test.each([
  [960, 600],
  [295, 844],
])('bobs vertically while keeping the hooks facing the viewer at %i × %i', (width, height) => {
  const frame = createAsciiCrown(decodeCrownMesh(bytes));
  const opening = frame(width, height).rows;
  const centers = [];
  for (const seconds of [0, 1.6, 4.8, 10, 17, 24.5, 42, 71]) {
    const { rows } = frame(width, height, seconds);
    const top = rows.findIndex((row) => row.trim());
    const occupied = rows.filter((row) => row.trim());
    centers.push(top + occupied.length / 2);
    let shared = 0, ink = 0;
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === ' ') continue;
        ink++;
        if (opening[y][x] !== ' ') shared++;
      }
    });
    expect(shared / ink).toBeGreaterThan(0.65);
  }
  const travel = Math.max(...centers) - Math.min(...centers);
  expect(travel).toBeGreaterThan(1);
  expect(travel).toBeLessThan(opening.length * 0.1);
});

test('frames the crown vertically beside the menu on a narrow phone', () => {
  const { rows, cellHeight, cellWidth } = createAsciiCrown(decodeCrownMesh(bytes))(294, 844, 0);
  const occupied = rows.filter((row) => row.trim());
  const width =
    Math.max(...occupied.map((row) => row.trimEnd().length)) -
    Math.min(...occupied.map((row) => row.search(/\S/)));
  expect(occupied.length * cellHeight).toBeGreaterThan(width * cellWidth);
  expect(rows[0].trim() + rows[rows.length - 1].trim()).toBe('');
  expect(rows.every((row) => row.startsWith(' ') && row.endsWith(' '))).toBe(true);
});

const originalFetch = window.fetch;
const originalMatchMedia = window.matchMedia;

beforeEach(() => {
  window.fetch = jest.fn().mockResolvedValue({ ok: true, arrayBuffer: async () => bytes });
});

afterEach(() => {
  window.fetch = originalFetch;
  window.matchMedia = originalMatchMedia;
  jest.restoreAllMocks();
});

test('keeps an accessible ASCII still when the browser cannot draw on canvas', async () => {
  const getContext = jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  render(<CrownViewer />);
  await waitFor(() => expect(getContext).toHaveBeenCalledWith('2d'));
  const still = screen.getByRole('img', { name: /crown/i });
  expect(still).toBeVisible();
  expect(still).toHaveAttribute('src', expect.stringMatching(/\/ascii-crown\.svg$/));
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

test('renders a still frame for reduced motion and lets the visitor start and stop it', async () => {
  window.matchMedia = (query) => ({ matches: query === '(prefers-reduced-motion: reduce)' });
  const context = {
    setTransform: jest.fn(),
    clearRect: jest.fn(),
    fillText: jest.fn(),
    measureText: () => ({ width: 6 }),
  };
  jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context);
  jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    width: 640,
    height: 400,
  });
  const request = jest.spyOn(window, 'requestAnimationFrame').mockReturnValue(11);
  const cancel = jest.spyOn(window, 'cancelAnimationFrame');
  render(<CrownViewer />);
  const play = await screen.findByRole('button', { name: 'Play crown animation' });
  expect(context.fillText).toHaveBeenCalled();
  expect(request).not.toHaveBeenCalled();
  fireEvent.click(play);
  expect(request).toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Pause crown animation' }));
  expect(cancel).toHaveBeenCalledWith(11);
  expect(screen.getByRole('button', { name: 'Play crown animation' })).toBeEnabled();
});
