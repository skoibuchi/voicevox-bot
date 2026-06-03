'use client';

import { useVoice } from '@/hooks/useVoice';
import type { Message } from '@/types';

interface MessageBubbleProps {
  message: Message;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const { speak, isSpeaking } = useVoice();
  const isUser = message.role === 'user';

  const handleSpeak = async () => {
    if (!isUser) {
      try {
        await speak(message.content);
      } catch (error) {
        console.error('Failed to speak:', error);
      }
    }
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[70%] rounded-lg px-4 py-3 ${
          isUser
            ? 'bg-blue-500 text-white'
            : 'bg-white text-gray-800 shadow-md'
        }`}
      >
        <div className="flex items-start space-x-2">
          {!isUser && (
            <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
              <span className="text-white text-sm">🤖</span>
            </div>
          )}
          <div className="flex-1">
            <p className="text-sm whitespace-pre-wrap break-words">
              {message.content}
            </p>
            <div className="flex items-center justify-between mt-2">
              <span className={`text-xs ${isUser ? 'text-blue-100' : 'text-gray-400'}`}>
                {new Date(message.timestamp).toLocaleTimeString('ja-JP', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
              {!isUser && (
                <button
                  onClick={handleSpeak}
                  disabled={isSpeaking}
                  className="ml-2 p-1 rounded hover:bg-gray-100 transition-colors disabled:opacity-50"
                  title="音声で再生"
                >
                  <span className="text-lg">
                    {isSpeaking ? '🔊' : '🔈'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
