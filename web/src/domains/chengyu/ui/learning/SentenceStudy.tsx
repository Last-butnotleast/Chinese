import { Button } from '@ui-sdk/react/button';
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control';
import { Toggle } from '@ui-sdk/react/toggle';
import { useEffect, useRef, useState } from 'react';
import type { ChengyuEntry } from '../../data/chengyu-catalog';
import { sentenceAudioUrl, sentenceWordAudioUrl, type SentencePlaybackRate } from '../../data/sentence-audio';
import { sentenceWordStarts } from '../../data/sentence-timing';
import { SentenceTimeline } from './SentenceTimeline';
import './sentence-study.css';

type Props = {
  entry: ChengyuEntry;
  rate: SentencePlaybackRate;
  onAudioStart: () => void;
  onRateChange: (rate: SentencePlaybackRate) => void;
};

type PlaybackRequest = { kind: 'sentence'; from?: number } | { kind: 'word'; index: number };

function releaseWordAudio(player: HTMLAudioElement | null) {
  if (!player?.hasAttribute('src')) return;
  player.pause();
  player.removeAttribute('src');
  player.load();
}

export function SentenceStudy({ entry, rate, onAudioStart, onRateChange }: Props) {
  const starts = sentenceWordStarts[entry.id];
  const audio = useRef<HTMLAudioElement>(null);
  const wordAudio = useRef<HTMLAudioElement>(null);
  const markerToggle = useRef<HTMLButtonElement>(null);
  const playback = useRef<PlaybackRequest | null>(null);
  const frame = useRef<number | null>(null);
  const [startIndex, setStartIndex] = useState(0);
  const [pickingStart, setPickingStart] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [canResume, setCanResume] = useState(false);
  const [failed, setFailed] = useState<PlaybackRequest['kind'] | null>(null);

  useEffect(() => {
    for (const player of [audio.current, wordAudio.current]) {
      if (!player) continue;
      player.preservesPitch = true;
      player.defaultPlaybackRate = rate;
      player.playbackRate = rate;
    }
  }, [rate]);

  useEffect(() => {
    const player = audio.current;
    const wordPlayer = wordAudio.current;
    return () => {
      playback.current = null;
      player?.pause();
      releaseWordAudio(wordPlayer);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;
    };
  }, []);

  function updatePlayback() {
    const player = audio.current;
    if (playback.current?.kind !== 'sentence' || !player || player.paused || player.seeking) return;
    let index = starts.length - 1;
    while (index >= 0 && starts[index] > player.currentTime) index--;
    setActiveIndex(index < 0 ? null : index);
  }

  function tick() {
    updatePlayback();
    frame.current = playback.current?.kind === 'sentence' && audio.current?.paused === false
      ? requestAnimationFrame(tick)
      : null;
  }

  function clearPlayback() {
    playback.current = null;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    setPlaying(false);
    setActiveIndex(null);
  }

  function stopPlayback() {
    clearPlayback();
    audio.current?.pause();
    releaseWordAudio(wordAudio.current);
  }

  function failPlayback(request: PlaybackRequest) {
    if (playback.current !== request) return;
    clearPlayback();
    if (request.kind === 'sentence') setCanResume(false);
    setFailed(request.kind);
  }

  async function play(request: PlaybackRequest) {
    const player = request.kind === 'sentence' ? audio.current : wordAudio.current;
    if (!player) return;

    stopPlayback();
    onAudioStart();
    playback.current = request;
    setFailed(null);
    try {
      if (request.kind === 'sentence') {
        if (player.error) player.load();
        if (request.from !== undefined) player.currentTime = request.from;
        setCanResume(true);
      } else {
        player.src = sentenceWordAudioUrl(entry.id, request.index);
        setActiveIndex(request.index);
      }
      await player.play();
    } catch {
      failPlayback(request);
    }
  }

  function setMarker(index: number) {
    stopPlayback();
    setStartIndex(index);
    setPickingStart(false);
    setCanResume(false);
  }

  return (
    <section
      className="sentence-study"
      aria-label="Satz und Wiedergabe"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && pickingStart) {
          setPickingStart(false);
          markerToggle.current?.focus();
        }
      }}
    >
      <div className="sentence-study-toolbar">
        <div className="sentence-study-transport" role="group" aria-label="Wiedergabe">
          <Button
            className="button button-accent sentence-study-play"
            type="button"
            data-playing={playing || undefined}
            disabled={pickingStart}
            onClick={() => {
              if (playback.current?.kind === 'sentence' && audio.current?.paused === false) stopPlayback();
              else void play({ kind: 'sentence', from: canResume ? undefined : starts[startIndex] });
            }}
          >
            <span className="sentence-study-play-icon" aria-hidden="true" />
            <span>{playing ? 'Pause' : canResume ? 'Fortsetzen' : startIndex === 0 ? 'Satz hören' : 'Ab Marke hören'}</span>
          </Button>
          <Button
            className="button sentence-study-restart"
            type="button"
            aria-label="Ab Startmarke neu abspielen"
            title="Ab Startmarke neu abspielen"
            disabled={!canResume || pickingStart}
            onClick={() => void play({ kind: 'sentence', from: starts[startIndex] })}
          >
            <span aria-hidden="true">↻</span>
          </Button>
        </div>
        <div className="sentence-study-options">
          <Toggle
            ref={markerToggle}
            className="button sentence-study-picker"
            pressed={pickingStart}
            onPressedChange={(pressed) => {
              if (pressed) stopPlayback();
              setPickingStart(pressed);
            }}
          >
            <span className="sentence-study-flag" aria-hidden="true" />
            Startpunkt wählen
          </Toggle>
          <SegmentedControl
            aria-label="Wiedergabetempo"
            className="sentence-study-segments"
            value={rate === 1 ? 'normal' : 'slow'}
            onValueChange={(next) => {
              if (next !== null) onRateChange(next === 'slow' ? 0.8 : 1);
            }}
          >
            <SegmentedControlItem value="normal" aria-label="Normaltempo">1×</SegmentedControlItem>
            <SegmentedControlItem value="slow">0,8×</SegmentedControlItem>
          </SegmentedControl>
        </div>
      </div>
      <div className="sentence-study-reading" data-picking-start={pickingStart || undefined}>
        <div className="sentence-study-guide">
          <p>{pickingStart ? 'Wähle ein Wort als Startpunkt.' : 'Tippe zum Anhören auf ein Wort.'}</p>
          <p className="sentence-study-start" role="status">
            <span className="sentence-study-flag" aria-hidden="true" />
            {startIndex === 0 ? 'Start am Satzanfang' : <>Start bei <span lang="zh-Hans">{entry.example.decoding[startIndex].hanzi}</span></>}
          </p>
        </div>
        <SentenceTimeline
          words={entry.example.decoding}
          activeIndex={activeIndex}
          startIndex={startIndex}
          pickingStart={pickingStart}
          onPlayWord={(index) => void play({ kind: 'word', index })}
          onSetStart={setMarker}
        />
      </div>
      <audio
        ref={audio}
        src={sentenceAudioUrl(entry.id)}
        preload="metadata"
        data-testid="chengyu-sentence-audio"
        onPlay={({ currentTarget: player }) => {
          if (playback.current?.kind !== 'sentence' || player.paused) return;
          setPlaying(true);
          if (frame.current === null) frame.current = requestAnimationFrame(tick);
        }}
        onTimeUpdate={updatePlayback}
        onPause={({ currentTarget: player }) => {
          if (playback.current?.kind === 'sentence' && player.paused && !player.ended && !player.error) clearPlayback();
        }}
        onEnded={({ currentTarget: player }) => {
          if (playback.current?.kind !== 'sentence' || !player.ended) return;
          clearPlayback();
          setCanResume(false);
        }}
        onError={({ currentTarget: player }) => {
          const current = playback.current;
          if (current?.kind === 'sentence' && player.error) failPlayback(current);
        }}
      />
      <audio
        ref={wordAudio}
        preload="none"
        data-testid="chengyu-word-audio"
        onPause={({ currentTarget: player }) => {
          if (playback.current?.kind === 'word' && player.paused && !player.error) clearPlayback();
        }}
        onEnded={({ currentTarget: player }) => {
          if (playback.current?.kind === 'word' && player.ended) clearPlayback();
        }}
        onError={({ currentTarget: player }) => {
          const current = playback.current;
          if (current?.kind === 'word' && player.error) failPlayback(current);
        }}
      />
      {failed && <p role="alert">{failed === 'sentence' ? 'Der Satz konnte nicht' : 'Das Wort konnte nicht'} abgespielt werden.</p>}
      <dl className="sentence-study-translation">
        <dt>Sinngemäß</dt>
        <dd>{entry.example.german}</dd>
      </dl>
    </section>
  );
}
