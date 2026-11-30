import { Button } from '@ui-sdk/react/button';
import { useEffect, useRef, useState } from 'react';
import pronunciations from '../data/pronunciations.json';
import type { Radical } from '../data/radical-queries';

const pronunciationFiles: Readonly<Partial<Record<string, string>>> = pronunciations;

type Props = {
  radical: Pick<Radical, 'number' | 'pinyin'>;
};

export function RadicalAudioButton({ radical }: Props) {
  const file = pronunciationFiles[radical.pinyin.normalize('NFC')];
  if (!file) return <p>Für dieses Radikal liegt keine Aufnahme vor.</p>;

  const src = `${import.meta.env.BASE_URL}audio/radicals/${file}`;
  return <PronunciationPlayer key={`${radical.number}:${file}`} src={src} />;
}

function PronunciationPlayer({ src }: { src: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const player = audioRef.current;
    return () => player?.pause();
  }, []);

  async function play() {
    const player = audioRef.current;
    if (!player) return;

    setFailed(false);
    try {
      if (player.error) player.load();
      player.currentTime = 0;
      await player.play();
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        setFailed(true);
      }
    }
  }

  return (
    <div className="radical-audio">
      <Button className="button button-outline" type="button" onClick={() => void play()}>
        Anhören
      </Button>
      <audio ref={audioRef} src={src} preload="none" onError={() => setFailed(true)} />
      {failed && <p role="alert">Die Aussprache konnte nicht abgespielt werden.</p>}
    </div>
  );
}
