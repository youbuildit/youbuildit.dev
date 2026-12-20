import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import type { NextRequest } from 'next/server';
import { shareImageText } from '@/lib/og-text';
import LevelMark from '@/components/ui/LevelMark';

// The site's palette; the picture is the home page's terminal.
const NIGHT = '#28332c';
const MINT = '#a5d6b9';
const WHITE = '#f5f8f1';

// Satori cannot draw the variable fonts in public/fonts. Each path is spelled
// out so the build traces the file into the deployed function.
const fonts = Promise.all([
  readFile(join(process.cwd(), 'app/api/og/fonts/geist-sans-400-normal.woff')),
  readFile(join(process.cwd(), 'app/api/og/fonts/geist-sans-600-normal.woff')),
  readFile(join(process.cwd(), 'app/api/og/fonts/geist-mono-500-normal.woff')),
]).then(([regular, semibold, mono]) => [
  { name: 'Geist', data: regular, weight: 400 as const },
  { name: 'Geist', data: semibold, weight: 600 as const },
  { name: 'Geist Mono', data: mono, weight: 500 as const },
]);

export async function GET(request: NextRequest) {
  const { lead, rest, size, tight, command, facts, level } = shareImageText(
    request.nextUrl.searchParams
  );
  const words = rest.split(' ');
  // The cursor follows the last word, so each word is its own box. Satori's
  // boxes run wider than their glyphs the longer the word, hence the margin.
  const word = (text: string, index: number) => (
    <div
      key={index}
      style={{
        display: 'flex',
        marginRight: (0.2 - 0.012 * text.length) * size,
      }}
    >
      {text}
    </div>
  );

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '56px 72px 52px',
        background: NIGHT,
        color: WHITE,
        fontFamily: 'Geist',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <svg width="72" height="72" viewBox="0 0 24 24" fill="none">
            <rect width="24" height="24" rx="6" fill="#26754e" />
            <path
              d="M6 8L10 12L6 16M12 16H18"
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div
            style={{ fontSize: 46, fontWeight: 600, letterSpacing: '-0.035em' }}
          >
            You Build It
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            fontSize: 36,
            color: '#b4c0b1',
          }}
        >
          {level && <LevelMark level={level} height={27} color={MINT} />}
          {facts}
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: tight ? 8 : 20,
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: 22,
            fontFamily: 'Geist Mono',
            fontSize: 46,
          }}
        >
          <div style={{ color: MINT }}>$</div>
          <div>{command}</div>
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            fontSize: size,
            fontWeight: 600,
            letterSpacing: '-0.05em',
            lineHeight: tight ? 1 : 1.08,
          }}
        >
          {lead && <div>{lead}</div>}
          <div
            style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}
          >
            {words.slice(0, -1).map(word)}
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {word(words[words.length - 1], 0)}
              <div
                style={{
                  width: size * 0.46,
                  height: size * 0.82,
                  background: MINT,
                  borderRadius: 4,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          fontFamily: 'Geist Mono',
          fontSize: 34,
          color: MINT,
        }}
      >
        youbuildit.vercel.app
      </div>
    </div>,
    { width: 1200, height: 630, fonts: await fonts }
  );
}
