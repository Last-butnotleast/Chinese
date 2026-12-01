import { Select, SelectContent, SelectLabel, SelectTrigger, SelectValue } from '@ui-sdk/react/select';
import type { StudyOrder } from '../../../domains/radicals';
import { studyOrderOptions } from './StudyOptions';
import './browse-order-select.css';

const orderItems = [...studyOrderOptions];

type BrowseOrderSelectProps = {
  value: StudyOrder;
  onChange: (order: StudyOrder) => void;
};

export function BrowseOrderSelect({ value, onChange }: BrowseOrderSelectProps) {
  return (
    <div className="browse-order-select">
      <Select
        items={orderItems}
        value={value}
        onValueChange={(next) => {
          if (next !== null) onChange(next);
        }}
      >
        <SelectLabel className="browse-order-label">Reihenfolge</SelectLabel>
        <SelectTrigger className="browse-order-trigger">
          <SelectValue className="browse-order-value" />
          <span className="browse-order-chevron" aria-hidden="true" />
        </SelectTrigger>
        <SelectContent className="browse-order-popup" side="bottom" align="start" sideOffset={6} />
      </Select>
    </div>
  );
}
