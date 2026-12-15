import Lozenge from '@atlaskit/lozenge';
import { token } from '@atlaskit/tokens';
import type { PromiseStatus } from '../types';
import { STATUS_META, STATUS_ORDER } from '../status';

export interface CustomerSummary {
  name: string;
  counts: Record<PromiseStatus, number>;
}

interface Props {
  customers: CustomerSummary[];
  selected?: string;
  onSelect: (name: string | undefined) => void;
}

/** One card per customer with status counts. Clicking a card filters the table to that customer. */
export function CustomerCards({ customers, selected, onSelect }: Props) {
  if (!customers.length) return null;
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        gap: token('space.150', '12px'),
        marginBottom: token('space.300', '24px'),
      }}
    >
      {customers.map((c) => {
        const isSelected = selected === c.name;
        const needsAttention = c.counts.BROKEN + c.counts.AT_RISK > 0;
        return (
          <button
            key={c.name}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(isSelected ? undefined : c.name)}
            style={{
              textAlign: 'left',
              cursor: 'pointer',
              font: 'inherit',
              color: token('color.text', '#172B4D'),
              padding: token('space.200', '16px'),
              borderRadius: token('border.radius.200', '8px'),
              backgroundColor: isSelected
                ? token('color.background.selected', '#E9F2FF')
                : token('elevation.surface.raised', '#FFFFFF'),
              boxShadow: token('elevation.shadow.raised', '0 1px 1px #091E4240'),
              border: `${isSelected ? 2 : 1}px solid ${
                isSelected
                  ? token('color.border.selected', '#0C66E4')
                  : needsAttention
                    ? token('color.border.warning', '#E56910')
                    : token('color.border', '#091E4224')
              }`,
            }}
          >
            <div style={{ fontWeight: 600, marginBottom: token('space.100', '8px') }}>{c.name}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: token('space.050', '4px') }}>
              {STATUS_ORDER.filter((s) => c.counts[s] > 0).map((s) => (
                <Lozenge key={s} appearance={STATUS_META[s].appearance}>
                  {c.counts[s]} {STATUS_META[s].label}
                </Lozenge>
              ))}
            </div>
          </button>
        );
      })}
    </div>
  );
}
