import { Button } from '@ui-sdk/react/button';
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { chengyuCatalog } from '../../data/chengyu-catalog';
import { sentenceAudioUrl } from '../../data/sentence-audio';
import './passive-listening.css';

type PlaybackPhase = 'idle' | 'loading' | 'playing' | 'error';

type PassiveListeningControls = {
  familiarIds: readonly number[];
  markFamiliar: (id: number) => void;
  phase: PlaybackPhase;
  start: () => void;
  stop: () => void;
};

type Playback = {
  ids: readonly number[];
  index: number;
};

const PassiveListeningContext = createContext<PassiveListeningControls | null>(null);
const catalogIds = chengyuCatalog.map(({ id }) => id);

export function PassiveListeningProvider({ children }: { children: ReactNode }) {
  const [familiarIds, setFamiliarIds] = useState<readonly number[]>([]);
  const [phase, setPhase] = useState<PlaybackPhase>('idle');
  const audio = useRef<HTMLAudioElement>(null);
  const playback = useRef<Playback | null>(null);

  function markFamiliar(id: number) {
    if (!catalogIds.includes(id)) return;
    setFamiliarIds((ids) => ids.includes(id) ? ids : [...ids, id]);
  }

  const releaseAudio = useCallback(() => {
    playback.current = null;
    const player = audio.current;
    if (!player?.hasAttribute('src')) return;

    player.pause();
    player.removeAttribute('src');
    player.load();
  }, []);

  const stop = useCallback(() => {
    releaseAudio();
    setPhase('idle');
  }, [releaseAudio]);

  function fail() {
    if (playback.current === null) return;
    releaseAudio();
    setPhase('error');
  }

  async function play(ids: readonly number[], index: number) {
    const player = audio.current;
    if (!player) return;

    const item = { ids, index };
    playback.current = item;
    player.src = sentenceAudioUrl(ids[index]);

    try {
      await player.play();
      if (playback.current === item) setPhase('playing');
    } catch {
      if (playback.current === item) fail();
    }
  }

  function start() {
    if (playback.current || familiarIds.length === 0) return;
    setPhase('loading');
    const ids = catalogIds.filter((id) => familiarIds.includes(id));
    void play(ids, 0);
  }

  function playNext() {
    const current = playback.current;
    if (current) void play(current.ids, (current.index + 1) % current.ids.length);
  }

  useEffect(() => {
    const player = audio.current;
    function stopForOtherAudio(event: Event) {
      if (playback.current && event.target instanceof HTMLAudioElement && event.target !== player) stop();
    }

    document.addEventListener('play', stopForOtherAudio, true);
    return () => {
      document.removeEventListener('play', stopForOtherAudio, true);
      playback.current = null;
      player?.pause();
    };
  }, [stop]);

  return (
    <PassiveListeningContext.Provider value={{ familiarIds, markFamiliar, phase, start, stop }}>
      {children}
      <audio
        ref={audio}
        preload="none"
        data-testid="passive-listening-audio"
        onEnded={playNext}
        onError={(event) => { if (event.currentTarget.error) fail(); }}
      />
    </PassiveListeningContext.Provider>
  );
}

export function usePassiveListening() {
  const controls = useContext(PassiveListeningContext);
  if (!controls) throw new Error('Passive listening requires PassiveListeningProvider.');
  return controls;
}

export function PassiveListeningStatus() {
  const { phase, stop } = usePassiveListening();
  if (phase !== 'loading' && phase !== 'playing') return null;

  return (
    <Button
      type="button"
      className="button button-outline passive-listening-stop"
      aria-label="Passiv hören stoppen"
      onClick={stop}
    >
      Stoppen
    </Button>
  );
}

export function PassiveListeningPanel() {
  const { familiarIds, phase, start, stop } = usePassiveListening();
  const headingId = useId();
  const familiar = chengyuCatalog.filter(({ id }) => familiarIds.includes(id));
  const running = phase === 'loading' || phase === 'playing';

  return (
    <section className="learning-card passive-listening-panel" aria-labelledby={headingId}>
      <h2 id={headingId}>Passiv hören</h2>
      {familiar.length ? (
        <>
          <p>Höre vertraute Sätze nebenbei. Die Wiedergabe läuft auch beim Wechsel der Lektion weiter.</p>
          <div className="passive-listening-controls">
            <Button
              type="button"
              className="button button-accent"
              aria-label={running ? 'Passiv hören stoppen' : 'Passiv hören starten'}
              onClick={running ? stop : start}
            >
              {running ? 'Stoppen' : 'Starten'}
            </Button>
            <p role="status">
              {phase === 'loading' && 'Wiedergabe wird geladen …'}
              {phase === 'playing' && 'Wiedergabe läuft'}
            </p>
          </div>
          {phase === 'error' && <p role="alert">Die Wiedergabe ist fehlgeschlagen. Du kannst sie erneut starten.</p>}
          <ul className="passive-listening-queue" aria-label="Vertraute Sätze" role="list">
            {familiar.map(({ id, example }) => <li key={id} lang="zh-Hans">{example.chinese}</li>)}
          </ul>
        </>
      ) : <p>Markiere beim aktiven Hören einen Satz als vertraut.</p>}
    </section>
  );
}
