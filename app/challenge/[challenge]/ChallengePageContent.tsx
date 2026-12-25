import Link from 'next/link';
import { Clock, Code } from 'lucide-react';

// Components
import { StartNote } from '@/components/mdx/Marks';
import MDXContent from '@/components/mdx/MDXContent';
import TableOfContents from '@/components/mdx/TableOfContents';
import Footer from '@/components/sections/Footer';
import RelatedChallenges from '@/components/RelatedChallenges';
import ChallengeSolution from '@/components/ChallengeSolution';
import DifficultyTag from '@/components/ui/DifficultyTag';

// Hooks and utilities
import { type Challenge } from '@/lib/mdx';
import { readSections } from '@/lib/brief';
import '@/styles/challenge.css';
import '@/styles/marks.css';

const languageNames: Record<string, string> = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  cpp: 'C++',
  csharp: 'C#',
};

interface ChallengePageContentProps {
  challenge: Challenge;
  relatedChallenges: Challenge[];
}

export default function ChallengePageContent({
  challenge,
  relatedChallenges,
}: ChallengePageContentProps) {
  const { slug, title, category, difficulty, solutionLanguage } = challenge;
  const sections = readSections(challenge.content);
  const hasSolution = !!challenge.hasSolution;
  const language =
    solutionLanguage &&
    (languageNames[solutionLanguage] ??
      solutionLanguage.replace(/^\w/, letter => letter.toUpperCase()));
  const feedback = `${process.env.NEXT_PUBLIC_FEEDBACK_REPO_URL || 'https://github.com/youbuildit/youbuildit-feedback'}/issues/new?title=Feedback: ${encodeURIComponent(title)}&body=${encodeURIComponent(`**Challenge:** ${title}\n**Category:** ${category}\n**Difficulty:** ${difficulty}\n\n## Feedback\n\n<!-- Please share your feedback about this challenge -->\n\n## Suggestions\n\n<!-- Any suggestions for improvement? -->`)}`;

  return (
    <>
      <div className="brief-page site-wrap">
        <header className="brief-head">
          <nav className="brief-crumbs" aria-label="Breadcrumb">
            <Link href="/challenges">Challenges</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/challenges?category=${encodeURIComponent(category)}`}>
              {category}
            </Link>
          </nav>
          <h1>{title}</h1>
          <p className="brief-summary">{challenge.summary}</p>
          <ul className="brief-facts">
            <li>
              <DifficultyTag difficulty={difficulty} size="md" />
            </li>
            <li>
              <Clock size={16} aria-hidden="true" />
              {challenge.estimatedTime}
            </li>
            <li>
              <Code size={16} aria-hidden="true" />
              {category}
            </li>
            {challenge.hasSolution && language && (
              <li>Reference solution in {language}</li>
            )}
          </ul>
          <p className="brief-skills">
            You&rsquo;ll practice {challenge.skills.join(', ')}
          </p>
          <StartNote
            slug={slug}
            sections={sections}
            hasSolution={hasSolution}
          />
        </header>

        <TableOfContents
          slug={slug}
          sections={sections}
          extras={[
            ...(challenge.hasSolution
              ? [{ id: 'reference-solution', text: 'Reference solution' }]
              : []),
            { id: 'share-feedback', text: 'Share feedback' },
          ]}
        />

        <div className="brief-body">
          <div className="brief-text">
            <MDXContent
              content={challenge.content}
              slug={slug}
              sections={sections}
              hasSolution={hasSolution}
            />
          </div>
          {challenge.hasSolution && (
            <div id="reference-solution" tabIndex={-1}>
              <ChallengeSolution challengeSlug={slug} hasSolutionAvailable />
            </div>
          )}
          <p id="share-feedback" className="brief-feedback" tabIndex={-1}>
            Something unclear, or a solution to discuss?{' '}
            <a href={feedback} target="_blank" rel="noopener noreferrer">
              Share feedback
            </a>
            {process.env.NEXT_PUBLIC_CODE_REPO_URL && (
              <>
                {' · '}
                <a
                  href={process.env.NEXT_PUBLIC_CODE_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View examples
                </a>
              </>
            )}
          </p>
          <RelatedChallenges challenges={relatedChallenges} />
        </div>
      </div>
      <Footer />
    </>
  );
}
