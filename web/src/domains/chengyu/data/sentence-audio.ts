export type SentencePlaybackRate = 1 | 0.8;

export function sentenceAudioUrl(id: number) {
  return `${import.meta.env.BASE_URL}audio/chengyu/sentences/openrouter-${id}.mp3`;
}

export function sentenceWordAudioUrl(sentenceId: number, zeroBasedWordIndex: number) {
  return `${import.meta.env.BASE_URL}audio/chengyu/words/openrouter-${sentenceId}-${zeroBasedWordIndex + 1}.mp3`;
}
