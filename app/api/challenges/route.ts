import { NextResponse } from 'next/server';
import { listChallenges } from '@/lib/challenges';

export async function GET() {
  try {
    return NextResponse.json(await listChallenges());
  } catch (error) {
    console.error('Error fetching challenges:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch challenges',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
