'use client';

import { useState, useEffect } from 'react';
import { useChat } from '@/hooks/useChat';
import { useVoice } from '@/hooks/useVoice';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useChatStore } from '@/lib/store';

export default function ChatInput() {
  const [input, setInput] = useState('');
  const { sendMessage, isLoading } = useChat();
  const { speak, stop: stopVoice } = useVoice();
  const { isListening, transcript, start, stop, isSupported } = useSpeechRecognition();
  const { settings } = useChatStore();

  useEffect(() => {
    if (transcript && !isListening) {
      setInput(transcript);
    }
  }, [transcript, isListening]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const message = input.trim();
    setInput('');

    // 新しいメッセージを送信する前に、現在再生中の音声を停止
    stopVoice();

    try {
      const response = await sendMessage(message);
      
      // 自動再生が有効な場合、音声を再生
      if (settings.ui.autoPlay && response) {
        await speak(response);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleVoiceInput = () => {
    if (isListening) {
      stop();
    } else {
      start();
    }
  };

  return (
    <div className="border-t border-gray-200 bg-white p-4">
      <form onSubmit={handleSubmit} className="flex items-end space-x-2">
        <div className="flex-1">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              // IME変換中（日本語入力中）はEnterキーを無視
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder="メッセージを入力... (Shift+Enterで改行)"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows={3}
            disabled={isLoading}
          />
        </div>

        {isSupported && (
          <button
            type="button"
            onClick={handleVoiceInput}
            disabled={isLoading}
            className={`p-3 rounded-lg transition-colors ${
              isListening
                ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
                : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
            title={isListening ? '音声入力を停止' : '音声入力を開始'}
          >
            <span className="text-2xl">{isListening ? '🎙️' : '🎤'}</span>
          </button>
        )}

        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
        >
          {isLoading ? (
            <>
              <span className="animate-spin">⏳</span>
              <span>送信中...</span>
            </>
          ) : (
            <>
              <span>📤</span>
              <span>送信</span>
            </>
          )}
        </button>
      </form>

      {isListening && (
        <div className="mt-2 text-sm text-gray-500 flex items-center space-x-2">
          <span className="animate-pulse-slow">🔴</span>
          <span>音声を認識中... {transcript && `「${transcript}」`}</span>
        </div>
      )}
    </div>
  );
}
