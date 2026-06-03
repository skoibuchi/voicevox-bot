'use client';

import { useEffect, useRef } from 'react';
import { useChatStore } from '@/lib/store';
import MessageBubble from './MessageBubble';

export default function ChatContainer() {
  const { messages, settings } = useChatStore();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 自動スクロール
    if (settings.ui.autoScroll && containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages, settings.ui.autoScroll]);

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-gray-50"
    >
      {messages.length === 0 ? (
        <div className="flex items-center justify-center h-full">
          <div className="text-center space-y-4">
            <div className="w-20 h-20 mx-auto bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
              <span className="text-4xl">💬</span>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                会話を始めましょう
              </h3>
              <p className="text-gray-500">
                メッセージを入力するか、マイクボタンで音声入力してください
              </p>
            </div>
          </div>
        </div>
      ) : (
        messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))
      )}
    </div>
  );
}
