// メッセージ型
export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  isPlaying?: boolean;
}

// キャラクター型
export interface Character {
  speakerId: number;
  name: string;
  styles: CharacterStyle[];
}

export interface CharacterStyle {
  id: number;
  name: string;
}

// 設定型
export interface Settings {
  openai: OpenAISettings;
  voicevox: VoicevoxSettings;
  character: CharacterSettings;
  ui: UISettings;
}

export interface OpenAISettings {
  apiKey: string;
  endpoint: string;
  model: string;
}

export interface VoicevoxSettings {
  endpoint: string;
  speedScale: number;      // 話速（0.5～2.0、デフォルト1.0）
  pitchScale: number;      // 音高（-0.15～0.15、デフォルト0.0）
  intonationScale: number; // 抑揚（0.0～2.0、デフォルト1.0）
  volumeScale: number;     // 音量（0.0～2.0、デフォルト1.0）
}

export interface CharacterSettings {
  speakerId: number;
  name: string;
  personality: string;
  styleId: number;
}

export interface UISettings {
  autoScroll: boolean;
  autoPlay: boolean;
  theme: 'light' | 'dark';
}

// API レスポンス型
export interface ChatResponse {
  message: string;
  error?: string;
}

export interface VoicevoxSpeaker {
  name: string;
  speaker_uuid: string;
  styles: Array<{
    name: string;
    id: number;
  }>;
  version: string;
}

export interface AudioQueryResponse {
  accent_phrases: Array<{
    moras: Array<{
      text: string;
      vowel: string;
      vowel_length: number;
      pitch: number;
    }>;
    accent: number;
    pause_mora: null | {
      text: string;
      vowel: string;
      vowel_length: number;
      pitch: number;
    };
  }>;
  speedScale: number;
  pitchScale: number;
  intonationScale: number;
  volumeScale: number;
  prePhonemeLength: number;
  postPhonemeLength: number;
  outputSamplingRate: number;
  outputStereo: boolean;
  kana: string;
}
