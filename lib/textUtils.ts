/**
 * テキストを文章単位で分割する
 * 句点（。）、感嘆符（！）、疑問符（？）で分割
 */
export function splitIntoSentences(text: string): string[] {
  // 改行を削除
  const cleanText = text.replace(/\n+/g, '');
  
  // 句点、感嘆符、疑問符で分割（区切り文字も含める）
  const sentences = cleanText.split(/([。！？!?]+)/);
  
  // 分割された文章と区切り文字を結合
  const result: string[] = [];
  for (let i = 0; i < sentences.length; i += 2) {
    const sentence = sentences[i];
    const delimiter = sentences[i + 1] || '';
    
    if (sentence.trim()) {
      result.push((sentence + delimiter).trim());
    }
  }
  
  // 分割できなかった場合は元のテキストを返す
  return result.length > 0 ? result : [text];
}
