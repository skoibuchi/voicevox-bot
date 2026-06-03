import { useState, useRef, useCallback } from 'react';
import { useChatStore } from '@/lib/store';

export function useVoice() {
  const { settings } = useChatStore();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const speak = useCallback(async (text: string) => {
    if (!text.trim()) return;

    setIsSpeaking(true);
    setError(null);

    try {
      // 既存の音声を停止
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }

      // VOICEVOX APIで音声合成
      const response = await fetch('/api/voicevox', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          speakerId: settings.character.speakerId,
          speedScale: settings.voicevox.speedScale,
          pitchScale: settings.voicevox.pitchScale,
          intonationScale: settings.voicevox.intonationScale,
          volumeScale: settings.voicevox.volumeScale,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '音声合成に失敗しました');
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);

      // 音声を再生
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      return new Promise<void>((resolve, reject) => {
        audio.onended = () => {
          setIsSpeaking(false);
          URL.revokeObjectURL(audioUrl);
          resolve();
        };

        audio.onerror = () => {
          setIsSpeaking(false);
          URL.revokeObjectURL(audioUrl);
          reject(new Error('音声の再生に失敗しました'));
        };

        audio.play().catch((err) => {
          setIsSpeaking(false);
          URL.revokeObjectURL(audioUrl);
          reject(err);
        });
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '音声合成エラー';
      setError(errorMessage);
      setIsSpeaking(false);
      throw err;
    }
  }, [settings.character.speakerId]);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setIsSpeaking(false);
    }
  }, []);

  return {
    speak,
    stop,
    isSpeaking,
    error,
  };
}
