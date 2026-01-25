import { NextRequest, NextResponse } from 'next/server';
import { analyzeCode } from '@/lib/agents/analyzer';
import { formatCode } from '@/lib/prettier';

export async function POST(request: NextRequest) {
  try {
    const { code } = await request.json();

    if (!code || typeof code !== 'string') {
      return NextResponse.json({ error: 'Code is required' }, { status: 400 });
    }

    // Pre-format the code with Prettier
    const formattedCode = await formatCode(code);

    // Analyze the code
    const analysis = await analyzeCode(formattedCode);

    return NextResponse.json({
      success: true,
      formattedCode,
      analysis,
    });
  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      {
        error: 'Analysis failed',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
