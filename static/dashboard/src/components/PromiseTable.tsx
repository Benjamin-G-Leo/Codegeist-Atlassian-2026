import Button from '@atlaskit/button/new';
import DynamicTable from '@atlaskit/dynamic-table';
import Lozenge from '@atlaskit/lozenge';
import { token } from '@atlaskit/tokens';
import type { CustomerPromise } from '../types';
import { STATUS_META, STATUS_ORDER, daysUntil, formatDate } from '../status';

interface Props {
  promises: CustomerPromise[];
  busyId?: string;
  onOpen: (p: CustomerPromise) => void;
  onEdit: (p: CustomerPromise) => void;
  onMarkKept: (p: CustomerPromise) => void;
}

const HEAD = {
  cells: [
    { key: 'title', content: 'Promise', isSortable: true, width: 30 },
    { key: 'customer', content: 'Customer', isSortable: true, width: 12 },
    { key: 'status', content: 'Status', isSortable: true, width: 10 },
    { key: 'dueDate', content: 'Due', isSortable: true, width: 13 },
    { key: 'issues', content: 'Linked issues', width: 12 },
    { key: 'owner', content: 'Owner', isSortable: true, width: 11 },
    { key: 'actions', content: <span style={{ position: 'absolute', left: -9999 }}>Actions</span>, width: 12 },
  ],
};

function dueHint(p: CustomerPromise): { text: string; urgent: boolean } | undefined {
  if (p.status === 'KEPT') return undefined;
  const d = daysUntil(p.dueDate);
  if (d < 0) return { text: `${-d} day${d === -1 ? '' : 's'} overdue`, urgent: true };
  if (d === 0) return { text: 'Due today', urgent: true };
  return { text: `in ${d} day${d === 1 ? '' : 's'}`, urgent: d <= 7 };
}

export function PromiseTable({ promises, busyId, onOpen, onEdit, onMarkKept }: Props) {
  const subtle = { fontSize: 12, color: token('color.text.subtle', '#44546F'), marginTop: token('space.050', '4px') };

  const rows = promises.map((p) => {
    const meta = STATUS_META[p.status];
    const hint = dueHint(p);
    return {
      key: p.id,
      cells: [
        {
          key: p.title.toLowerCase(),
          content: (
            <div>
              <button
                type="button"
                onClick={() => onOpen(p)}
                style={{
                  all: 'unset',
                  cursor: 'pointer',
                  fontWeight: 500,
                  color: token('color.link', '#0C66E4'),
                }}
              >
                {p.title}
              </button>
              {p.riskReason && p.status !== 'KEPT' ? <div style={subtle}>{p.riskReason}</div> : null}
            </div>
          ),
        },
        { key: p.customer.toLowerCase(), content: p.customer },
        { key: STATUS_ORDER.indexOf(p.status), content: <Lozenge appearance={meta.appearance}>{meta.label}</Lozenge> },
        {
          key: p.dueDate,
          content: (
            <div>
              <div>{formatDate(p.dueDate)}</div>
              {hint ? (
                <div
                  style={{
                    ...subtle,
                    color: hint.urgent ? token('color.text.warning', '#A54800') : subtle.color,
                  }}
                >
                  {hint.text}
                </div>
              ) : null}
            </div>
          ),
        },
        { key: 'issues', content: p.issueKeys.join(', ') || '—' },
        { key: p.ownerName.toLowerCase(), content: p.ownerName },
        {
          key: 'actions',
          content: (
            <div style={{ display: 'flex', gap: token('space.050', '4px'), justifyContent: 'flex-end' }}>
              <Button appearance="subtle" spacing="compact" onClick={() => onEdit(p)}>
                Edit
              </Button>
              {p.status !== 'KEPT' ? (
                <Button
                  appearance="subtle"
                  spacing="compact"
                  isLoading={busyId === p.id}
                  onClick={() => onMarkKept(p)}
                >
                  Mark kept
                </Button>
              ) : null}
            </div>
          ),
        },
      ],
    };
  });

  return (
    <DynamicTable
      head={HEAD}
      rows={rows}
      defaultSortKey="dueDate"
      defaultSortOrder="ASC"
      emptyView={<p style={{ color: token('color.text.subtle', '#44546F') }}>No promises match these filters.</p>}
    />
  );
}
