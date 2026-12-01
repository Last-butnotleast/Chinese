import { Button } from '@ui-sdk/react/button';
import { useEffect, useRef, useState } from 'react';

export function PronunciationButton({ src, label = 'Anhören' }: { src: string; label?: string }) {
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
    <div className="pronunciation-control">
      <Button className="button button-outline" type="button" onClick={() => void play()}>
        {label}
      </Button>
      <audio ref={audioRef} src={src} preload="none" onError={() => setFailed(true)} />
      {failed && <p role="alert">Die Aussprache konnte nicht abgespielt werden.</p>}
    </div>
  );
}
