import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { text, speakerId, speedScale, pitchScale, intonationScale, volumeScale } = await request.json();

    if (!text || speakerId === undefined) {
      return NextResponse.json(
        { error: 'テキストと話者IDが必要です' },
        { status: 400 }
      );
    }

    const voicevoxEndpoint = process.env.VOICEVOX_ENDPOINT || 'http://localhost:50021';

    // 音声合成クエリの作成
    const queryResponse = await fetch(
      `${voicevoxEndpoint}/audio_query?text=${encodeURIComponent(text)}&speaker=${speakerId}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!queryResponse.ok) {
      throw new Error('音声合成クエリの作成に失敗しました');
    }

    const audioQuery = await queryResponse.json();

    // 音声パラメータを適用
    if (speedScale !== undefined) audioQuery.speedScale = speedScale;
    if (pitchScale !== undefined) audioQuery.pitchScale = pitchScale;
    if (intonationScale !== undefined) audioQuery.intonationScale = intonationScale;
    if (volumeScale !== undefined) audioQuery.volumeScale = volumeScale;

    // 音声合成の実行
    const synthesisResponse = await fetch(
      `${voicevoxEndpoint}/synthesis?speaker=${speakerId}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(audioQuery),
      }
    );

    if (!synthesisResponse.ok) {
      throw new Error('音声合成に失敗しました');
    }

    const audioBuffer = await synthesisResponse.arrayBuffer();
    
    return new NextResponse(audioBuffer, {
      headers: {
        'Content-Type': 'audio/wav',
      },
    });
  } catch (error) {
    console.error('VOICEVOX API Error:', error);
    return NextResponse.json(
      { error: 'VOICEVOXでの音声合成に失敗しました' },
      { status: 500 }
    );
  }
}
