import { useMemo } from 'react';

const FLAKES = ['❄', '❅', '❆', '•'];

export default function Snowfall() {
  const flakes = useMemo(() => {
    return Array.from({ length: 28 }, (_, i) => ({
      id: i,
      left: `${(i * 3.7 + (i % 5) * 2) % 100}%`,
      delay: `${(i * 0.45) % 9}s`,
      duration: `${9 + (i % 7) * 2}s`,
      size: `${10 + (i % 4) * 4}px`,
      char: FLAKES[i % FLAKES.length],
    }));
  }, []);

  return (
    <div className="snow-layer" aria-hidden="true">
      {flakes.map((f) => (
        <span
          key={f.id}
          className="snowflake"
          style={{
            left: f.left,
            animationDelay: f.delay,
            animationDuration: f.duration,
            fontSize: f.size,
          }}
        >
          {f.char}
        </span>
      ))}
    </div>
  );
}
