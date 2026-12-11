import { fireEvent, render, screen } from '@testing-library/react';
import CrownViewer from './CrownViewer';

beforeEach(() => {
  jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  jest.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  jest.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

function fallbackVideo() {
  // The video is decorative. The poster image supplies its accessible description.
  // eslint-disable-next-line testing-library/no-node-access
  return document.querySelector('video');
}

test('loads the turntable without WebGL and follows play and pause changes', () => {
  const onStatusChange = jest.fn();
  const { rerender } = render(<CrownViewer playing onStatusChange={onStatusChange} />);
  const video = fallbackVideo();
  expect(video).toHaveAttribute('src', expect.stringMatching(/\/turntable\.mp4$/));
  expect(video.play).not.toHaveBeenCalled();

  fireEvent.loadedData(video);
  expect(onStatusChange).toHaveBeenLastCalledWith('video');
  expect(video).toHaveClass('crown-video-visible');
  expect(video.play).toHaveBeenCalledTimes(1);

  rerender(<CrownViewer playing={false} onStatusChange={onStatusChange} />);
  expect(video.pause).toHaveBeenCalledTimes(1);
  rerender(<CrownViewer playing onStatusChange={onStatusChange} />);
  expect(video.play).toHaveBeenCalledTimes(2);
});

test('keeps the loaded video paused when reduced motion is preferred', () => {
  const previousMatchMedia = window.matchMedia;
  window.matchMedia = (query) => ({ matches: query === '(prefers-reduced-motion: reduce)' });
  try {
    render(<CrownViewer />);
    const video = fallbackVideo();
    fireEvent.loadedData(video);
    expect(video.pause).toHaveBeenCalled();
    expect(video.play).not.toHaveBeenCalled();
  } finally {
    window.matchMedia = previousMatchMedia;
  }
});

test('reveals the still crown when video playback encounters a media error', () => {
  const onStatusChange = jest.fn();
  render(<CrownViewer playing onStatusChange={onStatusChange} />);
  const video = fallbackVideo();
  fireEvent.loadedData(video);
  fireEvent.error(video);

  expect(onStatusChange).toHaveBeenLastCalledWith('poster');
  expect(video).not.toHaveClass('crown-video-visible');
  const poster = screen.getByRole('img', { name: /silver crown/i });
  expect(poster).toHaveAttribute('src', expect.stringMatching(/\/crown\.webp$/));
  expect(poster).toBeVisible();
});
