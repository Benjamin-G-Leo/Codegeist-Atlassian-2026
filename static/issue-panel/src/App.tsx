import { useCallback, useEffect, useState } from 'react';
import { view } from '@forge/bridge';
import Button from '@atlaskit/button/new';
import DynamicTable from '@atlaskit/dynamic-table';
import EmptyState from '@atlaskit/empty-state';
import Lozenge from '@atlaskit/lozenge';
import type { ThemeAppearance } from '@atlaskit/lozenge';
import Spinner from '@atlaskit/spinner';
import { token } from '@atlaskit/tokens';
import { getPromisesForIssue } from './api';
import type { CustomerPromise, PromiseStatus } from './types';

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';

const STATUS_META: Record<PromiseStatus, { label: string; appearance: ThemeAppearance }> = {
  ON_TRACK: { label: 'On track', appearance: 'inprogress' },
  AT_RISK: { label: 'At risk', appearance: 'moved' },
  BROKEN: { label: 'Broken', appearance: 'removed' },
  KEPT: { label: 'Kept', appearance: 'success' },
};

const TABLE_HEAD = {
  cells: [
    { key: 'title', content: 'Promise' },
    { key: 'customer', content: 'Customer' },
    { key: 'status', content: 'Status' },
    { key: 'dueDate', content: 'Due date' },
    { key: 'owner', content: 'Owner' },
  ],
};

export function App() {
  const [issueKey, setIssueKey] = useState<string>(USE_MOCKS ? 'SHOP-42' : '');
  const [promises, setPromises] = useState<CustomerPromise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadForIssue = useCallback(async (key: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getPromisesForIssue({ issueKey: key });
      setPromises(res.promises);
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
        if (!cancelled) {
          setIssueKey(key);
          if (key) {
            await loadForIssue(key);
          } else {
            setLoading(false);
          }
        }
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

  const rows = promises.map((p) => {
    const meta = STATUS_META[p.status];
    return {
      key: p.id,
      cells: [
        {
          key: 'title',
          content: (
            <div>
              <div style={{ fontWeight: 500 }}>{p.title}</div>
              {p.riskReason ? (
                <div
                  style={{
                    fontSize: '12px',
                    color: token('color.text.subtle', '#626F86'),
                    marginTop: token('space.050', '4px'),
                  }}
                >
                  {p.riskReason}
                </div>
              ) : null}
            </div>
          ),
        },
        { key: 'customer', content: p.customer },
        {
          key: 'status',
          content: <Lozenge appearance={meta.appearance}>{meta.label}</Lozenge>,
        },
        { key: 'dueDate', content: p.dueDate },
        { key: 'owner', content: p.ownerName },
      ],
    };
  });

  return (
    <div
      style={{
        padding: token('space.200', '16px'),
        backgroundColor: token('elevation.surface', '#FFFFFF'),
        color: token('color.text', '#172B4D'),
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: token('space.150', '12px'),
        }}
      >
        <div style={{ fontWeight: 600 }}>
          {promises.length === 1
            ? `1 customer promise depends on ${issueKey || 'this issue'}`
            : `${promises.length} customer promises depend on ${issueKey || 'this issue'}`}
        </div>
        {issueKey ? (
          <Button appearance="subtle" onClick={() => void loadForIssue(issueKey)}>
            Refresh
          </Button>
        ) : null}
      </div>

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
      ) : promises.length === 0 ? (
        <EmptyState
          header="No customer promises linked"
          description={`No customer promises currently depend on ${issueKey || 'this issue'}.`}
        />
      ) : (
        <DynamicTable head={TABLE_HEAD} rows={rows} />
      )}
    </div>
  );
}

export default App;
