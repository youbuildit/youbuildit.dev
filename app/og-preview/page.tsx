'use client';

import React, { useState, useEffect } from 'react';
import { notFound } from 'next/navigation';
import Footer from '@/components/sections/Footer';
import type { ShareImageType } from '@/lib/og-text';

interface OGImagePreviewProps {
  title: string;
  type: ShareImageType;
  slug?: string;
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced';
  time?: string;
}

function OGImagePreview({
  title,
  type,
  slug,
  difficulty,
  time,
}: OGImagePreviewProps) {
  const params = new URLSearchParams({
    title,
    type,
    ...(slug && { slug }),
    ...(type === 'challenge' && difficulty && { difficulty }),
    ...(type === 'challenge' && time && { time }),
  });

  const ogImageUrl = `/api/og?${params.toString()}`;

  return (
    <div className="bg-card rounded-lg shadow-sm overflow-hidden border border-border hover:shadow-md transition-shadow">
      <div className="aspect-[1200/630] bg-muted border-b border-border">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={ogImageUrl}
          alt={`OG Image for ${title}`}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-lg mb-2 text-card-foreground line-clamp-1">
          {title}
        </h3>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="px-3 py-1 bg-blue-100 text-blue-900 dark:bg-blue-900 dark:text-blue-100 rounded-full font-medium border border-blue-200 dark:border-blue-700">
            Type: {type}
          </span>
          {difficulty && (
            <span
              className={`px-3 py-1 rounded-full font-medium border ${
                difficulty === 'Beginner'
                  ? 'bg-emerald-100 text-emerald-900 border-emerald-200 dark:bg-emerald-900 dark:text-emerald-100 dark:border-emerald-700'
                  : difficulty === 'Intermediate'
                    ? 'bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-900 dark:text-amber-100 dark:border-amber-700'
                    : 'bg-red-100 text-red-900 border-red-200 dark:bg-red-900 dark:text-red-100 dark:border-red-700'
              }`}
            >
              {difficulty}
            </span>
          )}
        </div>
        <div className="mt-3 pt-3 border-t border-border">
          <a
            href={ogImageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center text-sm font-medium text-[var(--brand)] hover:text-[var(--brand-dark)] transition-colors"
          >
            View Full Size
            <svg
              className="ml-1 h-3 w-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
              />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}

export default function OGPreviewPage() {
  // Block access in production environment
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') {
      notFound();
    }
  }, []);

  const [customTitle, setCustomTitle] = useState('You Build It');
  const [customDifficulty, setCustomDifficulty] = useState<
    'Beginner' | 'Intermediate' | 'Advanced'
  >('Beginner');
  const [customTime, setCustomTime] = useState('4-6 hours');

  const predefinedExamples: OGImagePreviewProps[] = [
    { title: 'You Build It', type: 'home' },
    { title: 'Coding Challenges', type: 'challenges' },
    {
      title: 'Build Your Own cat Tool',
      type: 'challenge',
      slug: 'build-your-own-cat-tool',
      difficulty: 'Beginner',
      time: '2-4 hours',
    },
    {
      title: 'Build Your Own Database',
      type: 'challenge',
      slug: 'build-your-own-database',
      difficulty: 'Advanced',
      time: '8-10 hours',
    },
    { title: 'Local development', type: 'docs', slug: 'local-development' },
    {
      title:
        'Build your own version of the Unix word count tool with streaming input and locale support',
      type: 'challenge',
      slug: 'wc-tool',
      difficulty: 'Beginner',
      time: '2-4 hours',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-foreground mb-3">
            OG Images Preview
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Preview different variations of Open Graph images used across the
            site. These images appear when pages are shared on social media
            platforms.
          </p>
        </div>

        {/* Interactive Controls */}
        <div className="bg-card rounded-lg shadow-sm p-6 mb-12 border border-border">
          <h2 className="text-2xl font-semibold mb-6 text-card-foreground">
            Custom OG Image Generator
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Title
              </label>
              <input
                type="text"
                value={customTitle}
                onChange={e => setCustomTitle(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-md bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[var(--brand)] focus:border-[var(--brand)] transition-colors"
                placeholder="Enter custom title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Difficulty
              </label>
              <select
                value={customDifficulty}
                onChange={e =>
                  setCustomDifficulty(
                    e.target.value as 'Beginner' | 'Intermediate' | 'Advanced'
                  )
                }
                className="w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-[var(--brand)] focus:border-[var(--brand)] transition-colors"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Time (for challenge type)
              </label>
              <input
                type="text"
                value={customTime}
                onChange={e => setCustomTime(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-md bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[var(--brand)] focus:border-[var(--brand)] transition-colors"
                placeholder="e.g., 4-6 hours"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <OGImagePreview title={customTitle} type="home" />
            <OGImagePreview title={customTitle} type="challenges" />
            <OGImagePreview
              title={customTitle}
              type="challenge"
              slug={customTitle.toLowerCase().replace(/\s+/g, '-')}
              difficulty={customDifficulty}
              time={customTime}
            />
          </div>
        </div>

        {/* Predefined Examples */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-foreground mb-6">
            Predefined Examples
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {predefinedExamples.map((example, index) => (
              <OGImagePreview key={index} {...example} />
            ))}
          </div>
        </div>

        {/* Technical Information */}
        <div className="bg-card rounded-lg shadow-sm p-6 border border-border">
          <h2 className="text-2xl font-semibold mb-6 text-card-foreground">
            Technical Information
          </h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-card-foreground mb-3">
                Specifications
              </h3>
              <p className="text-muted-foreground">
                1200x630 PNG in the site&apos;s terminal colors, set in Geist
                and Geist Mono. The query takes type (home, challenges,
                challenge or docs), title, slug, difficulty and time.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-card-foreground mb-3">
                API Endpoint
              </h3>
              <p className="text-muted-foreground">
                <code className="bg-muted px-2 py-1 rounded text-foreground font-mono text-sm">
                  /api/og
                </code>{' '}
                - Dynamic OG image generation endpoint
              </p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
