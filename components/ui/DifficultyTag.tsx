'use client';

import { motion } from 'framer-motion';
import LevelMark from './LevelMark';

// Fill, words and border for each level; docs/architecture.md lists them.
const difficultyColors = {
  Beginner: 'border-[#b8d7bf] bg-[var(--brand-light)] text-[var(--brand-dark)]',
  Intermediate: 'border-[var(--brand)] bg-[var(--brand)] text-white',
  Advanced: 'border-[#28332c] bg-[#28332c] text-[#f5f8f1]',
};

const isDifficulty = (
  difficulty: string
): difficulty is keyof typeof difficultyColors => {
  return difficulty in difficultyColors;
};

interface DifficultyTagProps {
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  size?: 'sm' | 'md';
  animated?: boolean;
}

export default function DifficultyTag({
  difficulty,
  size = 'sm',
  animated = false,
}: DifficultyTagProps) {
  const sizeClasses =
    size === 'sm'
      ? 'gap-1.5 px-[9px] py-[3px] text-xs'
      : 'gap-[7px] px-3 py-[3px] text-sm';
  const baseClasses = `inline-flex w-fit shrink-0 items-center whitespace-nowrap rounded-full border font-medium tracking-normal [font-family:var(--font-geist-sans),sans-serif] ${sizeClasses}`;

  const content = (
    <>
      <LevelMark level={difficulty} height={size === 'sm' ? 10 : 12} />
      {difficulty}
    </>
  );

  const className = `${baseClasses} ${
    isDifficulty(difficulty)
      ? `${difficultyColors[difficulty]}`
      : 'border-border bg-secondary text-secondary-foreground'
  }`;

  if (animated) {
    return (
      <motion.span
        className={className}
        whileHover={{
          scale: 1.05,
        }}
        transition={{ type: 'spring', damping: 15, stiffness: 300 }}
      >
        {content}
      </motion.span>
    );
  }

  return <span className={className}>{content}</span>;
}
