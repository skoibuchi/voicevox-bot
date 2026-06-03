import { NextResponse } from 'next/server';
import type { VoicevoxSpeaker } from '@/types';

export async function GET() {
  try {
    const voicevoxEndpoint = process.env.VOICEVOX_ENDPOINT || 'http://localhost:50021';
    
    const response = await fetch(`${voicevoxEndpoint}/speakers`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('VOICEVOXへの接続に失敗しました');
    }

    const speakers: VoicevoxSpeaker[] = await response.json();
    
    return NextResponse.json({ speakers });
  } catch (error) {
    console.error('Speakers API Error:', error);
    return NextResponse.json(
      { error: 'VOICEVOXが起動していないか、接続できません' },
      { status: 500 }
    );
  }
}
