import { Metadata } from 'next';
import { generateOpenGraphMetadata } from '@/lib/og-metadata';
import StructuredData from '@/components/StructuredData';
import {
  generateCourseSchema,
  generateBreadcrumbSchema,
  combineSchemas,
} from '@/lib/structured-data';
import { getBaseUrl } from '@/lib/getBaseUrl';
import { listChallenges } from '@/lib/challenges';
import ChallengesPageContent from './ChallengesPageContent';

export const metadata: Metadata = generateOpenGraphMetadata({
  title: 'Coding Challenges',
  description:
    "Build real applications and improve your programming skills with our hands-on coding challenges. Each challenge teaches practical concepts through building tools you'll actually use.",
  path: '/challenges',
  type: 'website',
});

// Read per request: a list built ahead of time would keep a failed read.
export const dynamic = 'force-dynamic';

export default async function ChallengesPage() {
  const challenges = await listChallenges().catch(error => {
    console.error('Error loading challenges:', error);
    return null;
  });
  const baseUrl = getBaseUrl();

  return (
    <>
      <StructuredData
        data={combineSchemas([
          generateCourseSchema(),
          generateBreadcrumbSchema([
            { name: 'Home', url: baseUrl },
            { name: 'Challenges', url: `${baseUrl}/challenges` },
          ]),
        ])}
      />
      <ChallengesPageContent challenges={challenges} />
    </>
  );
}
