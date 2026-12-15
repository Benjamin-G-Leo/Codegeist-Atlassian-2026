import Button from '@atlaskit/button/new';
import DynamicTable from '@atlaskit/dynamic-table';
import Lozenge from '@atlaskit/lozenge';
import { token } from '@atlaskit/tokens';
import { useEffect, useState } from 'react';
import type { CustomerPromise } from '../types';
import { STATUS_META, STATUS_ORDER, daysUntil, formatDate } from '../status';

interface Props {
  promises: CustomerPromise[];
  busyId?: string;
  onOpen: (p: CustomerPromise) => void;
  onEdit: (p: CustomerPromise) => void;
  onMarkKept: (p: CustomerPromise) => void;
  /** Set when filters are active, so the empty view can offer to clear them. */
  onClearFilters?: () => void;
}

/** Below this width the 7-column table is unreadable, so each promise becomes a card. */
const NARROW_QUERY = '(max-width: 760px)';

function useIsNarrow(): boolean {
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(NARROW_QUERY);
    const onChange = () => setNarrow(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return narrow;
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

export function PromiseTable({ promises, busyId, onOpen, onEdit, onMarkKept, onClearFilters }: Props) {
  const narrow = useIsNarrow();
  const subtle = { fontSize: 12, color: token('color.text.subtle', '#44546F'), marginTop: token('space.050', '4px') };

  const titleLink = (p: CustomerPromise) => (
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
  );

  const dueText = (p: CustomerPromise) => {
    const hint = dueHint(p);
    return hint ? (
      <div style={{ ...subtle, color: hint.urgent ? token('color.text.warning', '#A54800') : subtle.color }}>
        {hint.text}
      </div>
    ) : null;
  };

  const actions = (p: CustomerPromise) => (
    <div style={{ display: 'flex', gap: token('space.050', '4px'), justifyContent: 'flex-end' }}>
      <Button appearance="subtle" spacing="compact" onClick={() => onEdit(p)}>
        Edit
      </Button>
      {p.status !== 'KEPT' ? (
        <Button appearance="subtle" spacing="compact" isLoading={busyId === p.id} onClick={() => onMarkKept(p)}>
          Mark kept
        </Button>
      ) : null}
    </div>
  );

  const emptyView = (
    <div style={{ padding: token('space.300', '24px'), textAlign: 'center', color: token('color.text.subtle', '#44546F') }}>
      <p style={{ margin: `0 0 ${token('space.100', '8px')}` }}>No promises match these filters.</p>
      {onClearFilters ? (
        <Button appearance="subtle" onClick={onClearFilters}>
          Clear filters
        </Button>
      ) : null}
    </div>
  );

  if (narrow) {
    if (!promises.length) return emptyView;
    const sorted = [...promises].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    return (
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {sorted.map((p) => {
          const meta = STATUS_META[p.status];
          return (
            <li
              key={p.id}
              style={{
                padding: token('space.150', '12px'),
                marginBottom: token('space.100', '8px'),
                borderRadius: token('border.radius.200', '8px'),
                border: `1px solid ${token('color.border', '#091E4224')}`,
                backgroundColor: token('elevation.surface.raised', '#FFFFFF'),
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span style={{ fontWeight: 600 }}>{p.customer}</span>
                <Lozenge appearance={meta.appearance}>{meta.label}</Lozenge>
              </div>
              <div style={{ margin: `${token('space.050', '4px')} 0` }}>{titleLink(p)}</div>
              <div style={subtle}>
                Due {formatDate(p.dueDate)} · {p.ownerName}
                {p.issueKeys.length ? ` · ${p.issueKeys.join(', ')}` : ''}
              </div>
              {dueText(p)}
              {p.riskReason && p.status !== 'KEPT' ? <div style={subtle}>{p.riskReason}</div> : null}
              <div style={{ marginTop: token('space.100', '8px') }}>{actions(p)}</div>
            </li>
          );
        })}
      </ul>
    );
  }

  const rows = promises.map((p) => {
    const meta = STATUS_META[p.status];
    return {
      key: p.id,
      cells: [
        {
          key: p.title.toLowerCase(),
          content: (
            <div>
              {titleLink(p)}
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
              {dueText(p)}
            </div>
          ),
        },
        { key: 'issues', content: p.issueKeys.join(', ') || '—' },
        { key: p.ownerName.toLowerCase(), content: p.ownerName },
        {
          key: 'actions',
          content: actions(p),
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
      emptyView={emptyView}
    />
  );
}
