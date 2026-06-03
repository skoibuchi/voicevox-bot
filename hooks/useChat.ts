import { useState } from 'react';
import { useChatStore } from '@/lib/store';

export function useChat() {
  const { messages, addMessage, settings } = useChatStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (content: string) => {
    if (!content.trim()) return;

    setIsLoading(true);
    setError(null);

    // 新しいユーザーメッセージを含む会話履歴を作成
    const newUserMessage = {
      role: 'user' as const,
      content: content.trim(),
    };

    const updatedMessages = [...messages, newUserMessage];

    // ユーザーメッセージを追加
    addMessage(newUserMessage);

    try {
      // AI応答を取得（新しいメッセージを含む履歴を送信）
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: updatedMessages.map(({ role, content }) => ({ role, content })),
          systemPrompt: settings.character.personality,
          apiKey: settings.openai.apiKey,
          endpoint: settings.openai.endpoint,
          model: settings.openai.model,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'チャットAPIエラー');
      }

      const data = await response.json();

      // アシスタントメッセージを追加
      addMessage({
        role: 'assistant',
        content: data.message,
      });

      return data.message;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'エラーが発生しました';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    messages,
    sendMessage,
    isLoading,
    error,
  };
}
