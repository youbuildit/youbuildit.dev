import { readFileSync } from 'node:fs';
import { PrismaClient, type Difficulty } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import catalog from '../tests/browser/catalog.json';

const connectionString = process.env.PRISMA_DATABASE_URL;
if (
  !connectionString ||
  !/^postgres(?:ql)?:\/\/[^/]+\/(youbuildit_test)(?:\?|$)/.test(
    connectionString
  )
) {
  throw new Error(
    'Browser fixtures may only be written to the dedicated youbuildit_test database.'
  );
}
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});
try {
  // The public library as its list endpoint returned it, newest first. Briefs
  // and solution files are left out, so no entry claims a solution.
  await prisma.challenge.createMany({
    skipDuplicates: true,
    data: catalog.map((challenge, index) => ({
      slug: challenge.slug,
      title: challenge.title,
      summary: challenge.summary,
      difficulty: challenge.difficulty.toUpperCase() as Difficulty,
      category: challenge.category,
      skills: challenge.skills,
      estimatedTime: challenge.estimatedTime,
      content: `## The challenge\n\n${challenge.summary}`,
      createdAt: new Date(Date.UTC(2025, 0, 1) - index * 60_000),
    })),
  });
  await prisma.challenge.upsert({
    where: { slug: 'browser-test-word-counter' },
    update: {},
    create: {
      slug: 'browser-test-word-counter',
      title: 'Test fixture: Word counter',
      summary:
        'A sample challenge used only for automated browser verification.',
      difficulty: 'BEGINNER',
      category: 'CLI',
      skills: ['Parsing'],
      estimatedTime: '1 hour',
      content:
        '## Build a word counter\n\nRead text and count its words.\n\n## Requirements\n\nHandle empty input and repeated whitespace.',
      hasSolution: true,
      solutionLanguage: 'python',
      solutions: {
        create: [
          {
            fileName: 'counter.py',
            filePath: 'counter.py',
            fileContent:
              'def count_words(text):\n    return len(text.split())\n',
            fileType: 'SOURCE',
          },
          {
            fileName: 'version.py',
            filePath: 'version.py',
            fileContent: '__version__ = "1.0.0"',
            fileType: 'SOURCE',
          },
        ],
      },
    },
  });
  // A published brief, for checks that need real prose and long code lines.
  const brief = readFileSync('tests/fixtures/json-parser.md', 'utf8');
  await prisma.challenge.upsert({
    where: { slug: 'build-your-own-json-parser' },
    // The catalog above already holds this entry; only its brief changes.
    update: { content: brief },
    create: {
      slug: 'build-your-own-json-parser',
      title: 'Test fixture: JSON parser',
      summary:
        'Implement a JSON parser from scratch. Dive deep into parsing techniques, recursive algorithms, and data structures.',
      difficulty: 'INTERMEDIATE',
      category: 'Parsing',
      skills: ['Parsing', 'Data Structures', 'Recursion', 'Error Handling'],
      estimatedTime: '4-6 hours',
      content: brief,
    },
  });
  // A published brief with long samples and numbered steps.
  await prisma.challenge.update({
    where: { slug: 'build-your-own-programming-language' },
    data: {
      hasSolution: true,
      solutionLanguage: 'python',
      content: readFileSync('tests/fixtures/programming-language.md', 'utf8'),
    },
  });
} finally {
  await prisma.$disconnect();
}
