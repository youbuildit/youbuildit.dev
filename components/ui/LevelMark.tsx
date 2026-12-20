const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

interface LevelMarkProps {
  level: string;
  height?: number;
  color?: string;
}

// The logo's chevron once per level, so the level never rests on color alone.
// No 'use client': the share image route draws this too.
export default function LevelMark({
  level,
  height = 10,
  color = 'currentColor',
}: LevelMarkProps) {
  const count = LEVELS.indexOf(level) + 1;
  if (!count) return null;
  const width = 1 + 5 * count;

  return (
    <svg
      aria-hidden="true"
      width={(width * height) / 10}
      height={height}
      viewBox={`0 0 ${width} 10`}
      fill="none"
      stroke={color}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {Array.from({ length: count }, (_, index) => (
        <path key={index} d={`M${1 + index * 5} 1.5l3.5 3.5-3.5 3.5`} />
      ))}
    </svg>
  );
}
