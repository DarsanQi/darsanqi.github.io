import React, { useEffect, useState } from 'react';

const formatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'America/Toronto',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

// The seven rows of each digit are drawn as round pixels, like the reference's clock face.
const digits = {
  0: [14, 17, 19, 21, 25, 17, 14],
  1: [4, 12, 4, 4, 4, 4, 14],
  2: [14, 17, 1, 2, 4, 8, 31],
  3: [30, 1, 1, 14, 1, 1, 30],
  4: [2, 6, 10, 18, 31, 2, 2],
  5: [31, 16, 16, 30, 1, 1, 30],
  6: [6, 8, 16, 30, 17, 17, 14],
  7: [31, 1, 2, 4, 8, 8, 8],
  8: [14, 17, 17, 14, 17, 17, 14],
  9: [14, 17, 17, 15, 1, 2, 12],
  ':': [0, 4, 4, 0, 4, 4, 0],
};

function face(character) {
  return digits[character].flatMap((bits, row) =>
    [16, 8, 4, 2, 1].map((bit, col) =>
      bits & bit ? <circle key={row * 5 + col} cx={col + 0.5} cy={row + 0.5} r=".425" /> : null,
    ),
  );
}

const faces = Object.fromEntries(Object.keys(digits).map((char) => [char, face(char)]));

export default function TorontoClock() {
  const [time, setTime] = useState(() => formatter.format(new Date()));
  useEffect(() => {
    let timer;
    const tick = () => {
      clearTimeout(timer);
      if (document.hidden) return;
      setTime(formatter.format(new Date()));
      timer = setTimeout(tick, 1000 - (Date.now() % 1000));
    };
    tick();
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);
  return (
    <div className="local-clock">
      <time dateTime={time} aria-label={time + ' in Toronto'}>
        <svg viewBox="0 0 41 7" fill="currentColor" aria-hidden="true">
          {time.split('').map((char, index) => (
            <g
              key={index}
              transform={'translate(' + [0, 6, 9.5, 13, 19, 22.5, 26, 32][index] + ' 0)'}
            >
              {faces[char]}
            </g>
          ))}
        </svg>
      </time>
      <span>Toronto local time</span>
    </div>
  );
}
