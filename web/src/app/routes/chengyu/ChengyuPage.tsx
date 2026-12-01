import { Button } from '@ui-sdk/react/button';
import { createStore, useSelector } from '@xstate/store-react';
import { useLayoutEffect, useRef, useState } from 'react';
import { ChengyuCard, chengyuCatalog, type SentencePlaybackRate } from '../../../domains/chengyu';
import { CardWheel } from '../../../shared/ui/CardWheel';
import { LessonLayout } from '../../routing/LessonLayout';
import { ChengyuLearning } from './ChengyuLearning';
import { ChengyuSession } from './ChengyuSession';

const characters = chengyuCatalog.map(({ character }) => character);
const total = chengyuCatalog.length;
type ChengyuView = 'overview' | 'study' | 'quiz';

function cardIndex(index: number) {
  return Math.max(0, Math.min(index, total - 1));
}

function createChengyuStore() {
  return createStore({
    context: { index: 0, view: 'overview' as ChengyuView, rate: 1 as SentencePlaybackRate },
    on: {
      selectCard: (context, event: { index: number }) => ({
        ...context,
        index: cardIndex(event.index),
      }),
      previous: (context) => ({ ...context, index: Math.max(context.index - 1, 0) }),
      next: (context) => ({ ...context, index: Math.min(context.index + 1, total) }),
      restart: (context) => ({ ...context, index: 0 }),
      openQuiz: (context) => ({ ...context, view: 'quiz' as const }),
      openStudy: (context) => ({ ...context, view: 'study' as const }),
      openOverview: (context) => ({ ...context, view: 'overview' as const }),
      changeRate: (context, event: { rate: SentencePlaybackRate }) => ({ ...context, rate: event.rate }),
      moveStudy: (context, event: { offset: -1 | 1 }) => ({
        ...context,
        index: cardIndex(context.index + event.offset),
      }),
    },
  });
}

export function ChengyuPage() {
  const [learning] = useState(createChengyuStore);
  const { index, view, rate } = useSelector(learning, (snapshot) => snapshot.context);
  const mainRef = useRef<HTMLElement>(null);
  const entry = chengyuCatalog[index];

  useLayoutEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [index, view]);

  return (
    <LessonLayout onStartSession={view !== 'quiz' ? () => learning.trigger.openQuiz() : undefined}>
      <main
        ref={mainRef}
        className={view === 'overview' ? 'learning-page chengyu-page browse-page' : 'learning-page chengyu-page'}
      >
        {view === 'quiz' ? (
          <ChengyuSession onExit={() => learning.trigger.openOverview()} />
        ) : view === 'study' && entry ? (
          <ChengyuLearning
            entry={entry}
            position={index + 1}
            total={total}
            rate={rate}
            onRateChange={(next) => learning.trigger.changeRate({ rate: next })}
            onMove={(offset) => learning.trigger.moveStudy({ offset })}
            onOverview={() => learning.trigger.openOverview()}
          />
        ) : (
          <>
            <div className="learning-heading">
              <h1>Chengyu lernen</h1>
            </div>
            <div className="browse-layout">
              {entry ? (
                <div className="card-browser">
                  <ChengyuCard
                    entry={entry}
                    position={index + 1}
                    total={total}
                    onPrevious={() => learning.trigger.previous()}
                    onNext={() => learning.trigger.next()}
                    onStudy={() => learning.trigger.openStudy()}
                  />
                  <CardWheel
                    characters={characters}
                    index={index}
                    onSelect={(nextIndex) => learning.trigger.selectCard({ index: nextIndex })}
                    lang="zh-Hans"
                    label="Chengyu wählen"
                  />
                </div>
              ) : (
                <section className="learning-card card-completion" aria-labelledby="chengyu-completion-heading">
                  <h2 id="chengyu-completion-heading" tabIndex={-1} ref={(heading) => { heading?.focus(); }}>
                    Durchgang abgeschlossen
                  </h2>
                  <Button className="button button-accent" onClick={() => learning.trigger.restart()}>
                    Neu starten
                  </Button>
                </section>
              )}
            </div>
          </>
        )}
      </main>
    </LessonLayout>
  );
}
