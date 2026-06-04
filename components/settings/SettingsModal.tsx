'use client';

import { useState } from 'react';
import { useChatStore } from '@/lib/store';
import { getPersonalityBySpeakerId } from '@/lib/characterPersonalities';

export default function SettingsModal() {
  const [isOpen, setIsOpen] = useState(false);
  const { settings, updateSettings, characters, currentCharacter, setCurrentCharacter } = useChatStore();
  const [localSettings, setLocalSettings] = useState(settings);

  const handleSave = () => {
    updateSettings(localSettings);
    setIsOpen(false);
  };

  const handleCharacterChange = (speakerId: number) => {
    const character = characters.find(c => c.speakerId === speakerId);
    if (character) {
      setCurrentCharacter(character);
      // キャラクターに応じた性格設定を自動的に適用
      // キャラクター名も渡すことで、定義がない場合も基本的な設定を生成
      const personality = getPersonalityBySpeakerId(character.speakerId, character.name);
      setLocalSettings({
        ...localSettings,
        character: {
          ...localSettings.character,
          speakerId: character.speakerId,
          name: character.name,
          personality: personality,
        },
      });
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        title="設定"
      >
        <span className="text-2xl">⚙️</span>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">設定</h2>
          <button
            onClick={() => setIsOpen(false)}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* OpenAI設定 */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">OpenAI API設定</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                APIキー
              </label>
              <input
                type="password"
                value={localSettings.openai.apiKey}
                onChange={(e) => setLocalSettings({
                  ...localSettings,
                  openai: { ...localSettings.openai, apiKey: e.target.value }
                })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="sk-..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                エンドポイント
              </label>
              <input
                type="text"
                value={localSettings.openai.endpoint}
                onChange={(e) => setLocalSettings({
                  ...localSettings,
                  openai: { ...localSettings.openai, endpoint: e.target.value }
                })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="例: https://models.inference.ai.azure.com (空欄で環境変数を使用)"
              />
              <p className="mt-1 text-xs text-gray-500">
                GitHub Models: https://models.inference.ai.azure.com<br/>
                OpenAI: https://api.openai.com/v1
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                モデル
              </label>
              <input
                type="text"
                value={localSettings.openai.model}
                onChange={(e) => setLocalSettings({
                  ...localSettings,
                  openai: { ...localSettings.openai, model: e.target.value }
                })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="例: gpt-4o-mini (空欄で環境変数を使用)"
              />
              <p className="mt-1 text-xs text-gray-500">
                GitHub Models: gpt-4o-mini, gpt-4o<br/>
                OpenAI: gpt-3.5-turbo, gpt-4
              </p>
            </div>
          </div>

          {/* キャラクター設定 */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">キャラクター設定</h3>
            
            {characters.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  キャラクター選択
                </label>
                <select
                  value={localSettings.character.speakerId}
                  onChange={(e) => handleCharacterChange(Number(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {characters.map((char) => (
                    <option key={char.speakerId} value={char.speakerId}>
                      {char.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                性格設定（システムプロンプト）
              </label>
              <textarea
                value={localSettings.character.personality}
                onChange={(e) => setLocalSettings({
                  ...localSettings,
                  character: { ...localSettings.character, personality: e.target.value }
                })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows={4}
                placeholder="キャラクターの性格や口調を設定..."
              />
            </div>
          </div>

          {/* VOICEVOX音声設定 */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">VOICEVOX音声設定</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                話速: {localSettings.voicevox.speedScale.toFixed(2)}x
              </label>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={localSettings.voicevox.speedScale}
                onChange={(e) => setLocalSettings({
                  ...localSettings,
                  voicevox: { ...localSettings.voicevox, speedScale: parseFloat(e.target.value) }
                })}
                className="w-full"
              />
              <p className="mt-1 text-xs text-gray-500">0.5（遅い）～ 2.0（速い）</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                音高: {localSettings.voicevox.pitchScale >= 0 ? '+' : ''}{localSettings.voicevox.pitchScale.toFixed(2)}
              </label>
              <input
                type="range"
                min="-0.15"
                max="0.15"
                step="0.01"
                value={localSettings.voicevox.pitchScale}
                onChange={(e) => setLocalSettings({
                  ...localSettings,
                  voicevox: { ...localSettings.voicevox, pitchScale: parseFloat(e.target.value) }
                })}
                className="w-full"
              />
              <p className="mt-1 text-xs text-gray-500">-0.15（低い）～ +0.15（高い）</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                抑揚: {localSettings.voicevox.intonationScale.toFixed(2)}
              </label>
              <input
                type="range"
                min="0.0"
                max="2.0"
                step="0.1"
                value={localSettings.voicevox.intonationScale}
                onChange={(e) => setLocalSettings({
                  ...localSettings,
                  voicevox: { ...localSettings.voicevox, intonationScale: parseFloat(e.target.value) }
                })}
                className="w-full"
              />
              <p className="mt-1 text-xs text-gray-500">0.0（平坦）～ 2.0（抑揚強）</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                音量: {localSettings.voicevox.volumeScale.toFixed(2)}
              </label>
              <input
                type="range"
                min="0.0"
                max="2.0"
                step="0.1"
                value={localSettings.voicevox.volumeScale}
                onChange={(e) => setLocalSettings({
                  ...localSettings,
                  voicevox: { ...localSettings.voicevox, volumeScale: parseFloat(e.target.value) }
                })}
                className="w-full"
              />
              <p className="mt-1 text-xs text-gray-500">0.0（無音）～ 2.0（大音量）</p>
            </div>
          </div>

          {/* UI設定 */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">UI設定</h3>
            
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={localSettings.ui.autoScroll}
                onChange={(e) => setLocalSettings({
                  ...localSettings,
                  ui: { ...localSettings.ui, autoScroll: e.target.checked }
                })}
                className="w-5 h-5 text-blue-500 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">自動スクロール</span>
            </label>

            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={localSettings.ui.autoPlay}
                onChange={(e) => setLocalSettings({
                  ...localSettings,
                  ui: { ...localSettings.ui, autoPlay: e.target.checked }
                })}
                className="w-5 h-5 text-blue-500 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">音声自動再生</span>
            </label>
          </div>
        </div>

        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end space-x-3">
          <button
            onClick={() => setIsOpen(false)}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
          >
            キャンセル
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
}
