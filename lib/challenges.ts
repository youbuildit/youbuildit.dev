import { prisma } from './prisma';
import type { ClientChallenge } from '@/types/challenge';

// Published challenge summaries, newest first.
export async function listChallenges(): Promise<ClientChallenge[]> {
  const challenges = await prisma.challenge.findMany({
    where: { published: true },
    select: {
      slug: true,
      title: true,
      summary: true,
      difficulty: true,
      category: true,
      skills: true,
      estimatedTime: true,
      hasSolution: true,
      solutionLanguage: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  return challenges.map(challenge => ({
    ...challenge,
    difficulty: (challenge.difficulty.charAt(0) +
      challenge.difficulty
        .slice(1)
        .toLowerCase()) as ClientChallenge['difficulty'],
    solutionLanguage: challenge.solutionLanguage ?? undefined,
  }));
}
