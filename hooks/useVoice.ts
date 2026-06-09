import { useState, useRef, useCallback } from 'react';
import { useChatStore } from '@/lib/store';
import { splitIntoSentences } from '@/lib/textUtils';

interface AudioQueueItem {
  audioUrl: string;
  audio: HTMLAudioElement;
}

export function useVoice() {
  const { settings } = useChatStore();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // 現在のセッションID（新しいspeak呼び出しごとに変わる）
  const currentSessionIdRef = useRef<number>(0);
  const audioQueueRef = useRef<AudioQueueItem[]>([]);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const isPlayingRef = useRef(false);

  // 音声合成を行う（単一の文章）
  const synthesizeAudio = useCallback(async (text: string): Promise<AudioQueueItem> => {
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
    const audio = new Audio(audioUrl);

    return { audioUrl, audio };
  }, [settings.character.speakerId, settings.voicevox]);

  // キューから音声を順次再生（セッションIDで管理）
  const playQueue = useCallback(async (sessionId: number) => {
    if (isPlayingRef.current) {
      return;
    }

    isPlayingRef.current = true;

    while (audioQueueRef.current.length > 0) {
      // セッションIDが変わっていたら中断
      if (currentSessionIdRef.current !== sessionId) {
        break;
      }

      const item = audioQueueRef.current.shift();
      if (!item) break;

      currentAudioRef.current = item.audio;

      try {
        await new Promise<void>((resolve, reject) => {
          // 再生中にセッションIDが変わったらチェック
          const checkSession = setInterval(() => {
            if (currentSessionIdRef.current !== sessionId) {
              clearInterval(checkSession);
              item.audio.pause();
              URL.revokeObjectURL(item.audioUrl);
              currentAudioRef.current = null;
              resolve();
            }
          }, 100);

          item.audio.onended = () => {
            clearInterval(checkSession);
            URL.revokeObjectURL(item.audioUrl);
            currentAudioRef.current = null;
            resolve();
          };

          item.audio.onerror = () => {
            clearInterval(checkSession);
            URL.revokeObjectURL(item.audioUrl);
            currentAudioRef.current = null;
            reject(new Error('音声の再生に失敗しました'));
          };

          item.audio.play().catch((err) => {
            clearInterval(checkSession);
            URL.revokeObjectURL(item.audioUrl);
            currentAudioRef.current = null;
            reject(err);
          });
        });
      } catch (err) {
        console.error('Audio playback error:', err);
        // セッションIDが変わっていたら中断
        if (currentSessionIdRef.current !== sessionId) {
          break;
        }
      }
    }

    isPlayingRef.current = false;
    currentAudioRef.current = null;
    
    // セッションが有効で、すべての音声が再生完了したら状態を更新
    if (currentSessionIdRef.current === sessionId && audioQueueRef.current.length === 0) {
      setIsSpeaking(false);
    }
  }, []);

  // テキストを分割して並行処理で音声合成
  const speak = useCallback(async (text: string) => {
    if (!text.trim()) return;

    // 新しいセッションを開始（これにより前のセッションは自動的に中断される）
    const sessionId = ++currentSessionIdRef.current;

    // 現在再生中の音声を停止
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
    }

    // 古いキューをクリア
    audioQueueRef.current.forEach(item => {
      URL.revokeObjectURL(item.audioUrl);
    });
    audioQueueRef.current = [];

    setIsSpeaking(true);
    setError(null);

    try {
      // テキストを文章単位で分割
      const sentences = splitIntoSentences(text);
      
      // 最初の文章を即座に音声合成して再生開始
      if (sentences.length > 0) {
        const firstAudio = await synthesizeAudio(sentences[0]);
        
        // セッションが有効な場合のみキューに追加
        if (currentSessionIdRef.current === sessionId) {
          audioQueueRef.current.push(firstAudio);
          playQueue(sessionId); // 再生開始
        } else {
          URL.revokeObjectURL(firstAudio.audioUrl);
          return;
        }
      }

      // 残りの文章を並行して音声合成
      if (sentences.length > 1) {
        const remainingSentences = sentences.slice(1);
        
        // 並行処理で音声合成
        const audioPromises = remainingSentences.map(sentence => 
          synthesizeAudio(sentence)
        );

        // 音声合成が完了したものから順次キューに追加
        for (const promise of audioPromises) {
          try {
            const audioItem = await promise;
            
            // セッションが有効な場合のみキューに追加
            if (currentSessionIdRef.current === sessionId) {
              audioQueueRef.current.push(audioItem);
              playQueue(sessionId); // キューに追加されたら再生を試みる
            } else {
              // セッションが無効な場合はクリーンアップ
              URL.revokeObjectURL(audioItem.audioUrl);
            }
          } catch (err) {
            console.error('Audio synthesis error:', err);
            // エラーが発生してもセッションが有効なら続ける
            if (currentSessionIdRef.current !== sessionId) {
              break;
            }
          }
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '音声合成エラー';
      setError(errorMessage);
      setIsSpeaking(false);
      throw err;
    }
  }, [synthesizeAudio, playQueue]);

  // 音声再生を停止
  const stop = useCallback(() => {
    // セッションIDを変更することで、すべての再生を中断
    currentSessionIdRef.current++;
    
    // 現在再生中の音声を停止
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
    }
    
    // キューをクリア
    audioQueueRef.current.forEach(item => {
      URL.revokeObjectURL(item.audioUrl);
    });
    audioQueueRef.current = [];
    
    isPlayingRef.current = false;
    setIsSpeaking(false);
  }, []);

  return {
    speak,
    stop,
    isSpeaking,
    error,
  };
}
