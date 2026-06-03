import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { messages, systemPrompt, apiKey, endpoint, model } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'メッセージが必要です' },
        { status: 400 }
      );
    }

    const openaiApiKey = apiKey || process.env.OPENAI_API_KEY;
    const openaiEndpoint = endpoint || process.env.OPENAI_API_ENDPOINT || 'https://api.openai.com/v1';
    const openaiModel = model || process.env.OPENAI_MODEL || 'gpt-3.5-turbo';

    // デバッグログ
    console.log('API Configuration:', {
      endpoint: openaiEndpoint,
      model: openaiModel,
      hasApiKey: !!openaiApiKey,
      apiKeyPrefix: openaiApiKey?.substring(0, 10)
    });

    if (!openaiApiKey) {
      return NextResponse.json(
        { error: 'APIキーが設定されていません' },
        { status: 401 }
      );
    }

    // システムプロンプトを追加
    const messagesWithSystem = systemPrompt
      ? [{ role: 'system', content: systemPrompt }, ...messages]
      : messages;

    // GitHub Modelsかどうかを判定
    const isGitHubModels = openaiEndpoint.includes('models.inference.ai.azure.com') ||
                           openaiEndpoint.includes('inference.ai.azure.com');
    
    console.log('Is GitHub Models:', isGitHubModels);

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${openaiApiKey}`,
    };

    const apiUrl = `${openaiEndpoint}/chat/completions`;
    console.log('API URL:', apiUrl);

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: openaiModel,
        messages: messagesWithSystem,
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || 'OpenAI APIエラー');
    }

    const data = await response.json();
    const assistantMessage = data.choices[0]?.message?.content;

    if (!assistantMessage) {
      throw new Error('応答が取得できませんでした');
    }

    return NextResponse.json({ message: assistantMessage });
  } catch (error) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'チャットAPIでエラーが発生しました' },
      { status: 500 }
    );
  }
}
