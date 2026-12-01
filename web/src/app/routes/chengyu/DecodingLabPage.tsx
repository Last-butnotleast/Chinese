import { Link } from '@tanstack/react-router';
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from '@ui-sdk/react/collapsible';
import { Select, SelectContent, SelectLabel, SelectTrigger, SelectValue } from '@ui-sdk/react/select';
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import { Toggle } from '@ui-sdk/react/toggle';
import { createStore, useSelector } from '@xstate/store-react';
import { useState } from 'react';
import { chengyuCatalog } from '../../../domains/chengyu';
import { ChengyuDecoding, DecodingFlow, DecodingFocus } from '../../../domains/chengyu/ui/experiments';
import { LessonLayout } from '../../routing/LessonLayout';
import './decoding-lab.css';

const layouts = [
  { value: 'raster', label: 'Raster' },
  { value: 'lesefluss', label: 'Lesefluss' },
  { value: 'wortfokus', label: 'Wortfokus' },
] as const;

type Layout = (typeof layouts)[number]['value'];

const sampleItems = chengyuCatalog.map(({ character }) => ({ value: character, label: character }));

function createLabStore() {
  return createStore({
    context: { sample: chengyuCatalog[0].character, layout: 'raster' as Layout, narrow: false },
    on: {
      selectSample: (context, event: { sample: string }) => ({ ...context, sample: event.sample }),
      selectLayout: (context, event: { layout: Layout }) => ({ ...context, layout: event.layout }),
      setNarrow: (context, event: { narrow: boolean }) => ({ ...context, narrow: event.narrow }),
    },
  });
}

export function DecodingLabPage() {
  const [lab] = useState(createLabStore);
  const { sample, layout, narrow } = useSelector(lab, (snapshot) => snapshot.context);
  const entry = chengyuCatalog.find(({ character }) => character === sample) ?? chengyuCatalog[0];
  const { example } = entry;

  return (
    <LessonLayout>
      <main className="learning-page decoding-lab">
        <header className="decoding-lab-heading">
          <Link className="decoding-lab-back" to="/chengyu">
            <span aria-hidden="true">←</span> Chengyu-Lektion
          </Link>
          <h1>Dekodierung vergleichen</h1>
          <p>Wähle einen Beispielsatz und vergleiche die drei Ansichten.</p>
        </header>

        <div className="decoding-lab-controls">
          <div className="decoding-lab-select">
            <Select
              items={sampleItems}
              value={sample}
              onValueChange={(next) => {
                if (next !== null) lab.trigger.selectSample({ sample: next });
              }}
            >
              <SelectLabel className="decoding-lab-label">Beispielsatz</SelectLabel>
              <SelectTrigger className="button button-outline decoding-lab-trigger">
                <SelectValue lang="zh-Hans" />
                <span className="decoding-lab-chevron" aria-hidden="true" />
              </SelectTrigger>
              <SelectContent lang="zh-Hans" className="decoding-lab-options" side="bottom" align="start" sideOffset={6} />
            </Select>
          </div>
          <Toggle
            className="button button-outline decoding-lab-width"
            pressed={narrow}
            onPressedChange={(pressed) => lab.trigger.setNarrow({ narrow: pressed })}
          >
            Handybreite
          </Toggle>
        </div>

        <Tabs
          className="decoding-lab-stage"
          data-narrow={narrow || undefined}
          value={layout}
          onValueChange={(next) => {
            if (next !== null) lab.trigger.selectLayout({ layout: next });
          }}
        >
          <TabsList className="decoding-lab-tabs" aria-label="Dekodierungsvarianten">
            {layouts.map(({ value, label }) => (
              <TabsTab className="decoding-lab-tab" key={value} value={value}>{label}</TabsTab>
            ))}
            <TabsIndicator className="decoding-lab-tab-indicator" />
          </TabsList>
          <article className="learning-card decoding-lab-card" aria-label="Beispielsatz" data-layout={layout}>
            <header className="decoding-lab-original">
              <h2 className="decoding-lab-sentence" lang="zh-Hans">{example.chinese}</h2>
            </header>
            <TabsPanel className="decoding-lab-panel" value="raster">
              <p className="decoding-lab-hint">Alle Umschriften und Glossen sind direkt sichtbar.</p>
              <ChengyuDecoding words={example.decoding} label="Beispielsatz Wort für Wort" testId="decoding-lab-grid" />
            </TabsPanel>
            <TabsPanel className="decoding-lab-panel" value="lesefluss">
              <p className="decoding-lab-hint">Lies Chinesisch und Deutsch zusammen. Schalte bei Bedarf Umschriften ein.</p>
              <DecodingFlow key={entry.id} words={example.decoding} />
            </TabsPanel>
            <TabsPanel className="decoding-lab-panel" value="wortfokus">
              <p className="decoding-lab-hint">Wähle ein Wort, um seine Glosse und Umschriften zu sehen.</p>
              <DecodingFocus key={entry.id} words={example.decoding} />
            </TabsPanel>
            <dl className="decoding-lab-translation">
              <dt className="decoding-lab-label">Natürliche Übersetzung</dt>
              <dd>{example.german}</dd>
            </dl>
          </article>
        </Tabs>

        <Collapsible className="decoding-lab-tasks">
          <CollapsibleTrigger className="button button-outline decoding-lab-task-trigger">
            Vergleichsaufgaben
            <span className="decoding-lab-chevron" aria-hidden="true" />
          </CollapsibleTrigger>
          <CollapsiblePanel className="decoding-lab-task-panel">
            <ol>
              <li>Finde im Beispielsatz zu <span lang="zh-Hans">守株待兔</span> die deutsche Glosse und die Wade–Giles-Umschrift von <span lang="zh-Hans">得</span>.</li>
              <li>Lies bei <span lang="zh-Hans">半途而废</span> den Anfang bis <span lang="zh-Hans">下去</span>. Wie ist der Satz mit <span lang="zh-Hans">把</span> aufgebaut?</li>
              <li>Lies <span lang="zh-Hans">刻舟求剑</span> in Handybreite. Suche <span lang="zh-Hans">地图</span> und gehe dann zu <span lang="zh-Hans">路线</span> zurück.</li>
            </ol>
            <p>Wiederhole die Aufgaben in allen Ansichten. Achte darauf, wie schnell du die Stelle findest, wie oft du antippst und wo du beim Lesen den Faden verlierst.</p>
          </CollapsiblePanel>
        </Collapsible>
      </main>
    </LessonLayout>
  );
}
