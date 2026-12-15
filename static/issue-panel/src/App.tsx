import { useCallback, useEffect, useState } from 'react';
import { router, view } from '@forge/bridge';
import Button from '@atlaskit/button/new';
import EmptyState from '@atlaskit/empty-state';
import Lozenge from '@atlaskit/lozenge';
import Spinner from '@atlaskit/spinner';
import { token } from '@atlaskit/tokens';
import { getPromisesForIssue } from './api';
import type { CustomerPromise } from './types';
import { STATUS_META, STATUS_ORDER, daysUntil, formatDate } from './status';

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';

/** The Promises dashboard lives at /jira/apps/<appId>/<environmentId>; both ids are in our localId. */
function dashboardPath(localId?: string): string | undefined {
  const m = localId?.match(/extension\/([0-9a-f-]{36})\/([0-9a-f-]{36})/i);
  return m ? `/jira/apps/${m[1]}/${m[2]}` : undefined;
}

function dueText(p: CustomerPromise): { text: string; urgent: boolean } {
  if (p.status === 'KEPT') return { text: `Kept · was due ${formatDate(p.dueDate)}`, urgent: false };
  const d = daysUntil(p.dueDate);
  if (d < 0) return { text: `Due ${formatDate(p.dueDate)} · ${-d} days overdue`, urgent: true };
  if (d === 0) return { text: 'Due today', urgent: true };
  return { text: `Due ${formatDate(p.dueDate)} · in ${d} days`, urgent: d <= 7 };
}

export function App() {
  const [issueKey, setIssueKey] = useState<string>(USE_MOCKS ? 'SHOP-42' : '');
  const [dashboard, setDashboard] = useState<string>();
  const [promises, setPromises] = useState<CustomerPromise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadForIssue = useCallback(async (key: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getPromisesForIssue({ issueKey: key });
      const order = (s: CustomerPromise['status']) => STATUS_ORDER.indexOf(s);
      setPromises([...res.promises].sort((a, b) => order(a.status) - order(b.status) || a.dueDate.localeCompare(b.dueDate)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load promises');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      if (USE_MOCKS) {
        await loadForIssue('SHOP-42');
        return;
      }
      try {
        const ctx = await view.getContext();
        const key = (ctx.extension as { issue?: { key?: string } })?.issue?.key ?? '';
        if (cancelled) return;
        setIssueKey(key);
        setDashboard(dashboardPath(ctx.localId));
        if (key) await loadForIssue(key);
        else setLoading(false);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to read Jira context');
          setLoading(false);
        }
      }
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, [loadForIssue]);

  const subtle = { fontSize: 12, color: token('color.text.subtle', '#44546F') };

  return (
    <div style={{ padding: `${token('space.100', '8px')} 0`, color: token('color.text', '#172B4D') }}>
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: token('space.300', '24px') }}>
          <Spinner size="medium" label="Loading linked promises" />
        </div>
      ) : error ? (
        <EmptyState
          header="Unable to load promises"
          description={error}
          primaryAction={
            issueKey ? (
              <Button appearance="primary" onClick={() => void loadForIssue(issueKey)}>
                Retry
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div style={{ marginBottom: token('space.150', '12px') }}>
            {promises.length === 0
              ? `No customer promises depend on ${issueKey || 'this issue'}.`
              : `${promises.length} customer promise${promises.length === 1 ? '' : 's'} depend${promises.length === 1 ? 's' : ''} on ${issueKey || 'this issue'}. Moving it can break ${promises.length === 1 ? 'it' : 'them'}.`}
          </div>

          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {promises.map((p) => {
              const due = dueText(p);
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
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ fontWeight: 600 }}>{p.customer}</span>
                    <Lozenge appearance={STATUS_META[p.status].appearance}>{STATUS_META[p.status].label}</Lozenge>
                  </div>
                  <div style={{ margin: `${token('space.050', '4px')} 0` }}>{p.title}</div>
                  <div style={{ ...subtle, color: due.urgent ? token('color.text.warning', '#A54800') : subtle.color }}>
                    {due.text} · {p.ownerName}
                  </div>
                  {p.riskReason && p.status !== 'KEPT' ? <div style={{ ...subtle, marginTop: 4 }}>{p.riskReason}</div> : null}
                </li>
              );
            })}
          </ul>

          <div style={{ display: 'flex', gap: token('space.100', '8px') }}>
            {dashboard ? (
              <Button appearance="subtle" spacing="compact" onClick={() => void router.navigate(dashboard)}>
                Open Promises dashboard
              </Button>
            ) : null}
            {issueKey ? (
              <Button appearance="subtle" spacing="compact" onClick={() => void loadForIssue(issueKey)}>
                Refresh
              </Button>
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}

export default App;
