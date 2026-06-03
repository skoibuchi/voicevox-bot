import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Message, Settings, Character } from '@/types';

interface ChatStore {
  // メッセージ
  messages: Message[];
  addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => void;
  clearMessages: () => void;
  updateMessagePlaying: (id: string, isPlaying: boolean) => void;

  // 設定
  settings: Settings;
  updateSettings: (settings: Partial<Settings>) => void;

  // キャラクター
  characters: Character[];
  setCharacters: (characters: Character[]) => void;
  currentCharacter: Character | null;
  setCurrentCharacter: (character: Character) => void;

  // UI状態
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  isSpeaking: boolean;
  setIsSpeaking: (speaking: boolean) => void;
  isListening: boolean;
  setIsListening: (listening: boolean) => void;
}

const defaultSettings: Settings = {
  openai: {
    apiKey: '',
    endpoint: '',
    model: '',
  },
  voicevox: {
    endpoint: '',
    speedScale: 1.0,
    pitchScale: 0.0,
    intonationScale: 1.0,
    volumeScale: 1.0,
  },
  character: {
    speakerId: 3,
    name: 'ずんだもん',
    personality: 'あなたは「ずんだもん」です。語尾に「のだ」をつけて話します。明るく元気な性格で、ユーザーを楽しませることが好きです。',
    styleId: 1,
  },
  ui: {
    autoScroll: true,
    autoPlay: true,
    theme: 'light',
  },
};

export const useChatStore = create<ChatStore>()(
  persist(
    (set) => ({
      // メッセージ
      messages: [],
      addMessage: (message) =>
        set((state) => ({
          messages: [
            ...state.messages,
            {
              ...message,
              id: `${Date.now()}-${Math.random()}`,
              timestamp: Date.now(),
            },
          ],
        })),
      clearMessages: () => set({ messages: [] }),
      updateMessagePlaying: (id, isPlaying) =>
        set((state) => ({
          messages: state.messages.map((msg) =>
            msg.id === id ? { ...msg, isPlaying } : msg
          ),
        })),

      // 設定
      settings: defaultSettings,
      updateSettings: (newSettings) =>
        set((state) => ({
          settings: {
            ...state.settings,
            ...newSettings,
            openai: { ...state.settings.openai, ...newSettings.openai },
            voicevox: { ...state.settings.voicevox, ...newSettings.voicevox },
            character: { ...state.settings.character, ...newSettings.character },
            ui: { ...state.settings.ui, ...newSettings.ui },
          },
        })),

      // キャラクター
      characters: [],
      setCharacters: (characters) => set({ characters }),
      currentCharacter: null,
      setCurrentCharacter: (character) => set({ currentCharacter: character }),

      // UI状態
      isLoading: false,
      setIsLoading: (loading) => set({ isLoading: loading }),
      isSpeaking: false,
      setIsSpeaking: (speaking) => set({ isSpeaking: speaking }),
      isListening: false,
      setIsListening: (listening) => set({ isListening: listening }),
    }),
    {
      name: 'voice-bot-storage-v2',
      partialize: (state) => ({
        settings: state.settings,
      }),
    }
  )
);
