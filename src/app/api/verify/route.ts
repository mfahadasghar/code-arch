import { NextRequest, NextResponse } from 'next/server';
import { verifyRefactoring } from '@/lib/agents/verifier';

export async function POST(request: NextRequest) {
  try {
    const { originalCode, refactoredCode } = await request.json();

    if (!originalCode || typeof originalCode !== 'string') {
      return NextResponse.json({ error: 'Original code is required' }, { status: 400 });
    }

    if (!refactoredCode || typeof refactoredCode !== 'string') {
      return NextResponse.json({ error: 'Refactored code is required' }, { status: 400 });
    }

    const verification = await verifyRefactoring(originalCode, refactoredCode);

    return NextResponse.json({
      success: true,
      verification,
    });
  } catch (error) {
    console.error('Verification error:', error);
    return NextResponse.json(
      {
        error: 'Verification failed',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
