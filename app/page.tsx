'use client';

import { useEffect } from 'react';
import { useChatStore } from '@/lib/store';
import ChatContainer from '@/components/chat/ChatContainer';
import ChatInput from '@/components/chat/ChatInput';
import SettingsModal from '@/components/settings/SettingsModal';

export default function Home() {
  const { settings, setCharacters } = useChatStore();

  useEffect(() => {
    // 初回起動時にVOICEVOXの話者リストを取得
    const fetchSpeakers = async () => {
      try {
        const response = await fetch('/api/speakers');
        if (response.ok) {
          const data = await response.json();
          const characters = data.speakers.map((speaker: any) => ({
            speakerId: speaker.styles[0]?.id || 0,
            name: speaker.name,
            styles: speaker.styles,
          }));
          setCharacters(characters);
        }
      } catch (error) {
        console.error('Failed to fetch speakers:', error);
      }
    };

    fetchSpeakers();
  }, [setCharacters]);

  return (
    <main className="flex min-h-screen flex-col bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* ヘッダー */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-xl font-bold">🎤</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  VOICEVOX Chat Bot
                </h1>
                <p className="text-sm text-gray-500">
                  {settings.character.name}と会話しよう
                </p>
              </div>
            </div>
            <SettingsModal />
          </div>
        </div>
      </header>

      {/* メインコンテンツ */}
      <div className="flex-1 flex flex-col max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex-1 bg-white rounded-lg shadow-lg overflow-hidden flex flex-col">
          <ChatContainer />
          <ChatInput />
        </div>
      </div>

      {/* フッター */}
      <footer className="bg-white border-t border-gray-200 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-gray-500">
            Powered by VOICEVOX & OpenAI
          </p>
        </div>
      </footer>
    </main>
  );
}
