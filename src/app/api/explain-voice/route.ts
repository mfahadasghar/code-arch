import { NextRequest, NextResponse } from 'next/server';
import { explainCodeWithVoice, TTS_VOICES, TTSVoice } from '@/lib/gemini';

export async function POST(request: NextRequest) {
  try {
    const { code, voice = 'Kore' } = await request.json();

    if (!code || typeof code !== 'string') {
      return NextResponse.json(
        { error: 'Code is required' },
        { status: 400 }
      );
    }

    // Validate voice
    const selectedVoice: TTSVoice = TTS_VOICES.includes(voice as TTSVoice)
      ? (voice as TTSVoice)
      : 'Kore';

    console.log(`Generating voice explanation with voice: ${selectedVoice}`);

    const { explanation, audio } = await explainCodeWithVoice(code, selectedVoice);

    // Convert PCM to WAV format for browser playback
    const wavData = pcmToWav(audio.audioData, 24000, 1, 16);

    return NextResponse.json({
      explanation,
      audio: {
        data: wavData,
        mimeType: 'audio/wav',
      },
    });
  } catch (error) {
    console.error('Voice explanation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate voice explanation' },
      { status: 500 }
    );
  }
}

/**
 * Convert raw PCM audio data to WAV format
 * Gemini TTS returns L16 (16-bit linear PCM) at 24kHz mono
 */
function pcmToWav(
  base64Pcm: string,
  sampleRate: number = 24000,
  numChannels: number = 1,
  bitsPerSample: number = 16
): string {
  // Decode base64 PCM data
  const pcmData = Buffer.from(base64Pcm, 'base64');
  const pcmLength = pcmData.length;

  // Calculate WAV file parameters
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);

  // Create WAV header (44 bytes)
  const wavHeader = Buffer.alloc(44);

  // RIFF chunk descriptor
  wavHeader.write('RIFF', 0);
  wavHeader.writeUInt32LE(36 + pcmLength, 4); // File size - 8
  wavHeader.write('WAVE', 8);

  // fmt sub-chunk
  wavHeader.write('fmt ', 12);
  wavHeader.writeUInt32LE(16, 16); // Sub-chunk size (16 for PCM)
  wavHeader.writeUInt16LE(1, 20); // Audio format (1 = PCM)
  wavHeader.writeUInt16LE(numChannels, 22);
  wavHeader.writeUInt32LE(sampleRate, 24);
  wavHeader.writeUInt32LE(byteRate, 28);
  wavHeader.writeUInt16LE(blockAlign, 32);
  wavHeader.writeUInt16LE(bitsPerSample, 34);

  // data sub-chunk
  wavHeader.write('data', 36);
  wavHeader.writeUInt32LE(pcmLength, 40);

  // Combine header and PCM data
  const wavBuffer = Buffer.concat([wavHeader, pcmData]);

  return wavBuffer.toString('base64');
}
