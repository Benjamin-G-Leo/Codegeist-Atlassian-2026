import { useEffect, useState } from 'react';
import Button from '@atlaskit/button/new';
import Lozenge, { type ThemeAppearance } from '@atlaskit/lozenge';
import ModalDialog, { ModalBody, ModalFooter, ModalHeader, ModalTitle, ModalTransition } from '@atlaskit/modal-dialog';
import SectionMessage from '@atlaskit/section-message';
import Spinner from '@atlaskit/spinner';
import { token } from '@atlaskit/tokens';
import { router } from '@forge/bridge';
import { getPromise, getRelatedContext } from '../api';
import type { CustomerPromise, HistoryEntry, LinkedIssue, PromiseWithIssues, RelatedItem } from '../types';
import { STATUS_META, daysUntil, formatDate } from '../status';

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';

interface Props {
  /** Promise to show; the modal is closed when undefined. */
  promiseId?: string;
  busy?: boolean;
  onClose: () => void;
  onEdit: (p: CustomerPromise) => void;
  onMarkKept: (p: CustomerPromise) => void;
}

const SOURCE_LABEL: Record<CustomerPromise['source']['type'], string> = {
  manual: 'Logged by hand',
  agent: 'Rovo agent',
  confluence: 'Confluence page',
  jsm: 'Service desk ticket',
  crm: 'CRM note',
};

const BY_LABEL: Record<HistoryEntry['by'], string> = { scan: 'Risk scan', user: 'User', agent: 'Rovo agent' };

const ISSUE_APPEARANCE: Record<LinkedIssue['statusCategory'], ThemeAppearance> = {
  new: 'default',
  indeterminate: 'inprogress',
  done: 'success',
};

function openIssue(url: string) {
  if (USE_MOCKS) window.open(url, '_blank', 'noopener');
  else void router.open(url);
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div style={{ fontSize: 12, color: token('color.text.subtle', '#44546F'), marginBottom: 2 }}>{label}</div>
      <div>{children}</div>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 style={{ fontSize: 14, fontWeight: 600, margin: `${token('space.300', '24px')} 0 ${token('space.100', '8px')}` }}>
      {children}
    </h3>
  );
}

function IssueCard({ issue, dueDate }: { issue: LinkedIssue; dueDate: string }) {
  const lateSprint =
    issue.statusCategory !== 'done' && issue.sprintEndDate !== undefined && issue.sprintEndDate > dueDate;
  const lateRelease =
    issue.statusCategory !== 'done' &&
    issue.fixVersionReleaseDate !== undefined &&
    issue.fixVersionReleaseDate > dueDate;
  const subtle = { color: token('color.text.subtle', '#44546F') };
  const warn = { color: token('color.text.warning', '#A54800'), fontWeight: 500 };

  return (
    <div
      style={{
        border: `1px solid ${token('color.border', '#091E4224')}`,
        borderRadius: token('border.radius.200', '8px'),
        padding: token('space.150', '12px'),
        marginBottom: token('space.100', '8px'),
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: token('space.100', '8px'), flexWrap: 'wrap' }}>
        <Button appearance="subtle" spacing="compact" onClick={() => openIssue(issue.url)}>
          {issue.key}
        </Button>
        <Lozenge appearance={ISSUE_APPEARANCE[issue.statusCategory]}>{issue.statusName}</Lozenge>
      </div>
      <div style={{ margin: `${token('space.050', '4px')} 0 ${token('space.100', '8px')}` }}>{issue.summary}</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: token('space.300', '24px'), rowGap: 4, fontSize: 13 }}>
        <span>
          <span style={subtle}>Sprint: </span>
          {issue.sprintName ? (
            <span style={lateSprint ? warn : undefined}>
              {issue.sprintName}
              {issue.sprintEndDate ? ` (ends ${formatDate(issue.sprintEndDate)})` : ''}
            </span>
          ) : (
            'Not in a sprint'
          )}
        </span>
        <span>
          <span style={subtle}>Assignee: </span>
          {issue.assigneeName ?? 'Unassigned'}
        </span>
        {issue.fixVersion ? (
          <span>
            <span style={subtle}>Release: </span>
            <span style={lateRelease ? warn : undefined}>
              {issue.fixVersion}
              {issue.fixVersionReleaseDate ? ` (${formatDate(issue.fixVersionReleaseDate)})` : ''}
            </span>
          </span>
        ) : null}
      </div>
    </div>
  );
}

function Timeline({ history }: { history: HistoryEntry[] }) {
  const entries = [...history].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <ol style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {entries.map((h, i) => (
        <li
          key={`${h.at}-${i}`}
          style={{
            position: 'relative',
            paddingLeft: token('space.300', '24px'),
            paddingBottom: token('space.200', '16px'),
            borderLeft: i === entries.length - 1 ? 'none' : `2px solid ${token('color.border', '#091E4224')}`,
            marginLeft: 6,
          }}
        >
          <span
            aria-hidden
            style={{
              position: 'absolute',
              left: -7,
              top: 2,
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: token('elevation.surface', '#FFFFFF'),
              border: `2px solid ${token('color.border.bold', '#7B8797')}`,
            }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: token('space.075', '6px'), flexWrap: 'wrap' }}>
            {h.from ? (
              <>
                <Lozenge appearance={STATUS_META[h.from].appearance}>{STATUS_META[h.from].label}</Lozenge>
                <span aria-label="changed to">→</span>
              </>
            ) : null}
            <Lozenge appearance={STATUS_META[h.to].appearance}>{STATUS_META[h.to].label}</Lozenge>
          </div>
          <div style={{ marginTop: 4 }}>{h.reason}</div>
          <div style={{ fontSize: 12, color: token('color.text.subtle', '#44546F'), marginTop: 2 }}>
            {new Date(h.at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })} · {BY_LABEL[h.by]}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Related work from Teamwork Graph. Hidden entirely when the graph isn't available. */
function RelatedContext({ promiseId }: { promiseId: string }) {
  const [state, setState] = useState<{ items: RelatedItem[]; available: boolean } | 'loading'>('loading');

  useEffect(() => {
    let cancelled = false;
    setState('loading');
    getRelatedContext({ id: promiseId }).then(
      (res) => !cancelled && setState(res),
      () => !cancelled && setState({ items: [], available: false }),
    );
    return () => {
      cancelled = true;
    };
  }, [promiseId]);

  if (state !== 'loading' && !state.available) return null;
  return (
    <>
      <SectionTitle>Related context</SectionTitle>
      <p style={{ fontSize: 12, color: token('color.text.subtle', '#44546F'), margin: `0 0 ${token('space.100', '8px')}` }}>
        Found through Atlassian's Teamwork Graph: work that can hold this promise up.
      </p>
      {state === 'loading' ? (
        <Spinner size="small" label="Loading related context" />
      ) : state.items.length === 0 ? (
        <p style={{ color: token('color.text.subtle', '#44546F') }}>Nothing else is connected to the linked work.</p>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {state.items.map((item) => (
            <li
              key={item.url}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: token('space.100', '8px'),
                padding: `${token('space.075', '6px')} 0`,
                borderBottom: `1px solid ${token('color.border', '#091E4224')}`,
              }}
            >
              <Button appearance="subtle" spacing="compact" onClick={() => openIssue(item.url)}>
                {item.title}
              </Button>
              <Lozenge appearance={item.why.startsWith('Blocks') ? 'removed' : 'default'}>{item.why}</Lozenge>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function PromiseDetailModal({ promiseId, busy, onClose, onEdit, onMarkKept }: Props) {
  const [promise, setPromise] = useState<PromiseWithIssues>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!promiseId) return;
    let cancelled = false;
    setPromise(undefined);
    setError(undefined);
    getPromise({ id: promiseId }).then(
      (res) => !cancelled && setPromise(res.promise),
      (err) => !cancelled && setError(err instanceof Error ? err.message : 'Could not load the promise'),
    );
    return () => {
      cancelled = true;
    };
  }, [promiseId]);

  const meta = promise ? STATUS_META[promise.status] : undefined;
  const missing = promise ? promise.issueKeys.filter((k) => !promise.issues.some((i) => i.key === k)) : [];
  const days = promise ? daysUntil(promise.dueDate) : 0;

  return (
    <ModalTransition>
      {promiseId && (
        <ModalDialog onClose={onClose} width="large" shouldScrollInViewport>
          <ModalHeader>
            <ModalTitle>
              {promise ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: token('space.100', '8px'), flexWrap: 'wrap' }}>
                  {promise.title}
                  {meta ? <Lozenge appearance={meta.appearance}>{meta.label}</Lozenge> : null}
                </span>
              ) : (
                'Promise'
              )}
            </ModalTitle>
          </ModalHeader>
          <ModalBody>
            {error ? (
              <SectionMessage appearance="error" title="Couldn't load this promise">
                {error}
              </SectionMessage>
            ) : !promise ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: token('space.400', '32px') }}>
                <Spinner size="large" label="Loading promise" />
              </div>
            ) : (
              <>
                {(promise.status === 'AT_RISK' || promise.status === 'BROKEN') && promise.riskReason ? (
                  <div style={{ marginBottom: token('space.200', '16px') }}>
                    <SectionMessage
                      appearance={promise.status === 'BROKEN' ? 'error' : 'warning'}
                      title={promise.status === 'BROKEN' ? 'This promise is broken' : 'This promise is at risk'}
                    >
                      {promise.riskReason}
                    </SectionMessage>
                  </div>
                ) : null}

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                    gap: token('space.200', '16px'),
                  }}
                >
                  <Fact label="Customer">{promise.customer}</Fact>
                  <Fact label="Owner">{promise.ownerName}</Fact>
                  <Fact label="Promised by">
                    {formatDate(promise.dueDate)}
                    {promise.status !== 'KEPT' ? (
                      <div style={{ fontSize: 12, color: token('color.text.subtle', '#44546F') }}>
                        {days < 0 ? `${-days} days overdue` : days === 0 ? 'Today' : `in ${days} days`}
                      </div>
                    ) : null}
                  </Fact>
                  <Fact label="Source">
                    {promise.source.url ? (
                      <a href={promise.source.url} target="_blank" rel="noreferrer">
                        {SOURCE_LABEL[promise.source.type]}
                      </a>
                    ) : (
                      SOURCE_LABEL[promise.source.type]
                    )}
                  </Fact>
                </div>

                {promise.description ? (
                  <p style={{ marginTop: token('space.200', '16px'), whiteSpace: 'pre-wrap' }}>{promise.description}</p>
                ) : null}

                <SectionTitle>Linked Jira work ({promise.issueKeys.length})</SectionTitle>
                {promise.issueKeys.length === 0 ? (
                  <p style={{ color: token('color.text.subtle', '#44546F') }}>
                    No issues linked yet. Edit the promise to link the work that delivers it.
                  </p>
                ) : null}
                {promise.issues.map((issue) => (
                  <IssueCard key={issue.key} issue={issue} dueDate={promise.dueDate} />
                ))}
                {missing.length ? (
                  <p style={{ color: token('color.text.subtle', '#44546F'), fontSize: 13 }}>
                    {missing.join(', ')}: not found, or you don't have access.
                  </p>
                ) : null}

                <RelatedContext promiseId={promise.id} />

                <SectionTitle>History</SectionTitle>
                <Timeline history={promise.history} />
              </>
            )}
          </ModalBody>
          <ModalFooter>
            <Button appearance="subtle" onClick={onClose}>
              Close
            </Button>
            {promise ? (
              <>
                <Button onClick={() => onEdit(promise)}>Edit</Button>
                {promise.status !== 'KEPT' ? (
                  <Button appearance="primary" isLoading={busy} onClick={() => onMarkKept(promise)}>
                    Mark as kept
                  </Button>
                ) : null}
              </>
            ) : null}
          </ModalFooter>
        </ModalDialog>
      )}
    </ModalTransition>
  );
}
