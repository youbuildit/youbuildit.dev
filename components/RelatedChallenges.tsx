import Link from 'next/link';
import { type Challenge } from '@/lib/mdx';
import DifficultyTag from '@/components/ui/DifficultyTag';
import { Clock, Code, ArrowRight } from 'lucide-react';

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
        {challenges.map((challenge: Challenge) => (
          <div key={challenge.slug}>
            <Link
              href={`/challenge/${challenge.slug}`}
              className="group block p-6 bg-card border border-border rounded-lg hover:border-[var(--brand)] hover:shadow-lg hover:-translate-y-1 transition-all duration-200 h-full"
            >
              <div className="flex flex-col-reverse items-start gap-3 mb-3">
                <h3 className="text-lg font-semibold text-card-foreground group-hover:text-[var(--brand)] transition-colors">
                  {challenge.title}
                </h3>
                <DifficultyTag
                  difficulty={challenge.difficulty}
                  size="sm"
                  animated={false}
                />
              </div>

              <p className="text-muted-foreground mb-4 line-clamp-2">
                {challenge.summary}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    {challenge.estimatedTime}
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Code className="h-4 w-4" />
                    {challenge.category}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-[var(--brand)] group-hover:translate-x-1 transition-transform" />
              </div>

              <div className="mt-3">
                <div className="flex flex-wrap gap-1">
                  {challenge.skills
                    .slice(0, 3)
                    .map((skill: string, skillIndex: number) => (
                      <span
                        key={skillIndex}
                        className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-secondary text-secondary-foreground border border-border"
                      >
                        {skill}
                      </span>
                    ))}
                  {challenge.skills.length > 3 && (
                    <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-muted text-muted-foreground">
                      +{challenge.skills.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
