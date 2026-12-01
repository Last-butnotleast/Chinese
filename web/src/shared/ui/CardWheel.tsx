import { useEffectEvent, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';
import './card-wheel.css';

type Props = {
  characters: readonly string[];
  index: number;
  onSelect: (index: number) => void;
  lang: string;
  label: string;
};

type Drag = {
  pointer: number;
  start: number;
  startScroll: number;
  active: boolean;
};

type GlyphStyle = CSSProperties & { '--card-wheel-glyph-count': number };

const wheelStepPixels = 40;
const wheelStepInterval = 100;
const wheelPauseInterval = 180;
const mobileLayout = '(max-width: 46rem)';

const horizontalAxis = {
  size: 'width',
  scroll: 'scrollLeft',
  pointer: 'clientX',
  nextKey: 'ArrowRight',
  previousKey: 'ArrowLeft',
} as const;
const verticalAxis = {
  size: 'height',
  scroll: 'scrollTop',
  pointer: 'clientY',
  nextKey: 'ArrowDown',
  previousKey: 'ArrowUp',
} as const;

function subscribeToLayout(onChange: () => void) {
  const media = window.matchMedia(mobileLayout);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

function useHorizontalLayout() {
  return useSyncExternalStore(subscribeToLayout, () => window.matchMedia(mobileLayout).matches, () => false);
}

export function CardWheel({ characters, index, onSelect, lang, label }: Props) {
  const horizontal = useHorizontalLayout();
  const axis = horizontal ? horizontalAxis : verticalAxis;
  const orientation = horizontal ? 'horizontal' : 'vertical';
  const wheelId = useId();
  const viewportRef = useRef<HTMLDivElement>(null);
  const syncedIndex = useRef(-1);
  const previousLayout = useRef({ characters, orientation });
  const drag = useRef<Drag | null>(null);
  const ignoreClick = useRef(false);
  const wheelMotion = useRef({
    direction: 0,
    distance: 0,
    lastEventAt: -Infinity,
    lastStepAt: -Infinity,
  });
  const [position, setPosition] = useState(index);
  const last = characters.length - 1;
  const activeGlyphCount = [...(characters[index] ?? '')].length;

  function clamp(value: number) {
    return Math.max(0, Math.min(last, value));
  }

  function stepSize(viewport: HTMLDivElement) {
    return viewport.firstElementChild?.getBoundingClientRect()[axis.size] ?? 0;
  }

  const centerSelection = useEffectEvent((viewport: HTMLDivElement) => {
    syncedIndex.current = index;
    viewport[axis.scroll] = index * stepSize(viewport);
    setPosition(index);
  });

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const layoutChanged = previousLayout.current.characters !== characters
      || previousLayout.current.orientation !== orientation;
    if (syncedIndex.current === index && !layoutChanged) return;

    if (layoutChanged) {
      drag.current = null;
      delete viewport.dataset.dragging;
    }

    previousLayout.current = { characters, orientation };
    centerSelection(viewport);
  }, [characters, index, orientation]);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    let size = viewport.getBoundingClientRect()[axis.size];
    const observer = new ResizeObserver(() => {
      const next = viewport.getBoundingClientRect()[axis.size];
      if (size === next) return;
      size = next;
      if (!drag.current?.active) centerSelection(viewport);
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [axis]);

  function updateFromScroll(viewport: HTMLDivElement) {
    const size = stepSize(viewport);
    if (!size) return;

    const offset = clamp(viewport[axis.scroll] / size);
    const selected = Math.round(offset);
    setPosition(offset);
    if (selected !== syncedIndex.current) {
      syncedIndex.current = selected;
      onSelect(selected);
    }
  }

  const handleWheel = useEffectEvent((event: WheelEvent) => {
    const mode = event.deltaMode;
    const { deltaX, deltaY, timeStamp } = event;
    const delta = Math.abs(deltaX) > Math.abs(deltaY) ? (horizontal ? deltaX : 0) : deltaY;
    if (event.ctrlKey || !delta) return;

    event.preventDefault();
    const viewport = viewportRef.current;
    if (!viewport || drag.current?.active) return;

    const direction = Math.sign(delta);
    const motion = wheelMotion.current;
    if (motion.direction !== direction || timeStamp - motion.lastEventAt >= wheelPauseInterval) {
      motion.direction = direction;
      motion.distance = 0;
      motion.lastStepAt = -Infinity;
    }

    motion.lastEventAt = timeStamp;
    if (timeStamp - motion.lastStepAt < wheelStepInterval) return;

    motion.distance += mode === WheelEvent.DOM_DELTA_PIXEL ? Math.abs(delta) : wheelStepPixels;
    if (motion.distance < wheelStepPixels) return;

    motion.distance = 0;
    const next = clamp(syncedIndex.current + direction);
    const size = stepSize(viewport);
    if (next === syncedIndex.current || !size) return;

    motion.lastStepAt = timeStamp;
    viewport[axis.scroll] = next * size;
    updateFromScroll(viewport);
  });

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    viewport.addEventListener('wheel', handleWheel, { passive: false });
    return () => viewport.removeEventListener('wheel', handleWheel);
  }, []);

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    let target: number;
    switch (event.key) {
      case axis.nextKey: target = index + 1; break;
      case axis.previousKey: target = index - 1; break;
      case 'PageDown': target = index + 5; break;
      case 'PageUp': target = index - 5; break;
      case 'Home': target = 0; break;
      case 'End': target = last; break;
      default: return;
    }
    event.preventDefault();
    const next = clamp(target);
    if (next !== index) onSelect(next);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    ignoreClick.current = false;
    if (event.pointerType === 'touch' || event.button !== 0) return;

    const viewport = event.currentTarget;
    viewport.focus({ preventScroll: true });
    drag.current = {
      pointer: event.pointerId,
      start: event[axis.pointer],
      startScroll: viewport[axis.scroll],
      active: false,
    };
  }

  function scrub(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.pointer !== event.pointerId) return;

    const distance = gesture.start - event[axis.pointer];
    const viewport = event.currentTarget;
    if (!gesture.active) {
      if (Math.abs(distance) < 4) return;
      gesture.active = true;
      viewport.dataset.dragging = '';
      viewport.setPointerCapture(event.pointerId);
      ignoreClick.current = true;
    }

    viewport[axis.scroll] = gesture.startScroll + distance;
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.pointer !== event.pointerId) return;

    drag.current = null;
    if (!gesture.active) return;

    const viewport = event.currentTarget;
    const size = stepSize(viewport);
    if (size) viewport[axis.scroll] = clamp(Math.round(viewport[axis.scroll] / size)) * size;
    delete viewport.dataset.dragging;
    updateFromScroll(viewport);
  }

  return (
    <div className="card-wheel" data-orientation={orientation}>
      <div
        ref={viewportRef}
        className="card-wheel-viewport"
        role="listbox"
        aria-label={label}
        aria-orientation={orientation}
        aria-activedescendant={`${wheelId}-${index}`}
        tabIndex={0}
        onScroll={event => updateFromScroll(event.currentTarget)}
        onKeyDown={handleKey}
        onPointerDown={startDrag}
        onPointerMove={scrub}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag}
        onPointerLeave={event => {
          if (!drag.current?.active) finishDrag(event);
        }}
        onClickCapture={event => {
          if (!ignoreClick.current) return;
          ignoreClick.current = false;
          event.stopPropagation();
        }}
      >
        {characters.map((character, row) => {
          const selected = row === index;
          const distance = Math.min(2, Math.abs(row - position));
          const glyphStyle: GlyphStyle = {
            '--card-wheel-glyph-count': Math.max(1, activeGlyphCount, [...character].length),
            opacity: 1 - distance * 0.34,
            transform: `scale(${1 - distance * 0.16})`,
          };
          return (
            <div
              key={row}
              id={`${wheelId}-${row}`}
              role="option"
              aria-selected={selected}
              className="card-wheel-option"
              onClick={() => {
                viewportRef.current?.focus({ preventScroll: true });
                if (!selected) onSelect(row);
              }}
            >
              <span
                className="card-wheel-glyph"
                lang={lang}
                style={glyphStyle}
              >
                {character}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
