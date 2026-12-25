import { type Challenge } from '@/lib/mdx';
import LibraryCard from '@/components/LibraryCard';
import { ArrowRight } from 'lucide-react';

interface RelatedChallengesProps {
  challenges: Challenge[];
  title?: string;
  description?: string;
}

export default function RelatedChallenges({
  challenges,
  title = 'Related Challenges',
  description = 'Ready for more? Try these challenges that share similar skills and concepts.',
}: RelatedChallengesProps) {
  if (!challenges || challenges.length === 0) {
    return null;
  }

  return (
    <div className="mt-12">
      <div className="flex items-center gap-2 mb-6">
        <ArrowRight className="h-5 w-5 text-muted-foreground" />
        <h2 className="text-2xl font-bold text-foreground">{title}</h2>
      </div>

      <p className="text-muted-foreground mb-6">{description}</p>

      <div className="grid md:grid-cols-2 gap-6">
        {challenges.map(challenge => (
          <LibraryCard key={challenge.slug} challenge={challenge} row={false} />
        ))}
      </div>
    </div>
  );
}
