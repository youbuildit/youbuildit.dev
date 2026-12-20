import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import DifficultyTag from '../DifficultyTag';

describe('DifficultyTag', () => {
  it('should render beginner difficulty', () => {
    render(<DifficultyTag difficulty="Beginner" />);
    expect(screen.getByText('Beginner')).toBeInTheDocument();
  });

  it('should render intermediate difficulty', () => {
    render(<DifficultyTag difficulty="Intermediate" />);
    expect(screen.getByText('Intermediate')).toBeInTheDocument();
  });

  it('should render advanced difficulty', () => {
    render(<DifficultyTag difficulty="Advanced" />);
    expect(screen.getByText('Advanced')).toBeInTheDocument();
  });

  it('should apply correct base classes', () => {
    render(<DifficultyTag difficulty="Beginner" />);
    const tag = screen.getByText('Beginner');
    expect(tag).toHaveClass('inline-flex', 'items-center', 'rounded-full');
  });

  it('should apply small size classes by default', () => {
    render(<DifficultyTag difficulty="Beginner" />);
    const tag = screen.getByText('Beginner');
    expect(tag).toHaveClass('text-xs', 'px-[9px]', 'py-[3px]');
  });

  it('should apply medium size classes when specified', () => {
    render(<DifficultyTag difficulty="Beginner" size="md" />);
    const tag = screen.getByText('Beginner');
    expect(tag).toHaveClass('text-sm', 'px-3', 'py-[3px]');
  });

  // Intent: approved badge plan; the level never rests on color alone.
  it.each([
    ['Beginner', 1],
    ['Intermediate', 2],
    ['Advanced', 3],
  ] as const)('should draw the %s level as %i chevrons', (level, count) => {
    const { container } = render(<DifficultyTag difficulty={level} />);
    expect(container.querySelectorAll('svg path')).toHaveLength(count);
  });

  it('should render as motion span when animated', () => {
    render(<DifficultyTag difficulty="Beginner" animated />);
    const tag = screen.getByText('Beginner');
    expect(tag).toBeInTheDocument();
  });

  it('should render as regular span when not animated', () => {
    render(<DifficultyTag difficulty="Beginner" animated={false} />);
    const tag = screen.getByText('Beginner');
    expect(tag).toBeInTheDocument();
    expect(tag.tagName).toBe('SPAN');
  });
});
