import { readFileSync } from 'node:fs';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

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
        create: {
          fileName: 'counter.py',
          filePath: 'counter.py',
          fileContent: 'def count_words(text):\n    return len(text.split())\n',
          fileType: 'SOURCE',
        },
      },
    },
  });
  // A published brief, for checks that need real prose and long code lines.
  await prisma.challenge.upsert({
    where: { slug: 'build-your-own-json-parser' },
    update: {},
    create: {
      slug: 'build-your-own-json-parser',
      title: 'Build Your Own JSON Parser',
      summary:
        'Implement a JSON parser from scratch. Dive deep into parsing techniques, recursive algorithms, and data structures.',
      difficulty: 'INTERMEDIATE',
      category: 'Parsing',
      skills: ['Parsing', 'Data Structures', 'Recursion', 'Error Handling'],
      estimatedTime: '4-6 hours',
      content: readFileSync('tests/fixtures/json-parser.md', 'utf8'),
    },
  });
} finally {
  await prisma.$disconnect();
}
