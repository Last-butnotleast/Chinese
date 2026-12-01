import { PronunciationButton } from '../../../shared/ui/PronunciationButton';

export function NumberAudioButton({ number }: { number: number }) {
  const src = `${import.meta.env.BASE_URL}audio/numbers/openrouter-${number}.mp3`;
  return <PronunciationButton key={number} src={src} />;
}
