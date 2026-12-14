import { useCallback, useEffect, useState } from 'react';
import Button from '@atlaskit/button/new';
import DynamicTable from '@atlaskit/dynamic-table';
import EmptyState from '@atlaskit/empty-state';
import Lozenge from '@atlaskit/lozenge';
import type { ThemeAppearance } from '@atlaskit/lozenge';
import Spinner from '@atlaskit/spinner';
import { token } from '@atlaskit/tokens';
import { listPromises, scanNow } from './api';
import type { CustomerPromise, PromiseStatus } from './types';

const STATUS_META: Record<PromiseStatus, { label: string; appearance: ThemeAppearance }> = {
  ON_TRACK: { label: 'On track', appearance: 'inprogress' },
  AT_RISK: { label: 'At risk', appearance: 'moved' },
  BROKEN: { label: 'Broken', appearance: 'removed' },
  KEPT: { label: 'Kept', appearance: 'success' },
};

const TABLE_HEAD = {
  cells: [
    { key: 'title', content: 'Promise', isSortable: true },
    { key: 'customer', content: 'Customer', isSortable: true },
    { key: 'status', content: 'Status', isSortable: true },
    { key: 'dueDate', content: 'Due date', isSortable: true },
    { key: 'issues', content: 'Linked issues' },
    { key: 'owner', content: 'Owner', isSortable: true },
  ],
};

export function App() {
  const [promises, setPromises] = useState<CustomerPromise[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPromises = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listPromises();
      setPromises(res.promises);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load promises');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPromises();
  }, [loadPromises]);

  const handleScan = async () => {
    setScanning(true);
    try {
      await scanNow();
      await loadPromises();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Scan failed');
    } finally {
      setScanning(false);
    }
  };

  const rows = promises.map((p) => {
    const meta = STATUS_META[p.status];
    return {
      key: p.id,
      cells: [
        { key: 'title', content: p.title },
        { key: 'customer', content: p.customer },
        {
          key: 'status',
          content: <Lozenge appearance={meta.appearance}>{meta.label}</Lozenge>,
        },
        { key: 'dueDate', content: p.dueDate },
        { key: 'issues', content: p.issueKeys.join(', ') || '—' },
        { key: 'owner', content: p.ownerName },
      ],
    };
  });

  return (
    <div
      style={{
        padding: token('space.300', '24px'),
        backgroundColor: token('elevation.surface', '#FFFFFF'),
        color: token('color.text', '#172B4D'),
        minHeight: '100vh',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: token('space.300', '24px'),
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 600 }}>
            Promise Keeper
          </h1>
          <p
            style={{
              margin: `${token('space.050', '4px')} 0 0`,
              color: token('color.text.subtle', '#626F86'),
            }}
          >
            Customer promises linked to Jira delivery work
          </p>
        </div>
        <Button appearance="primary" isLoading={scanning} onClick={handleScan}>
          Scan now
        </Button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: token('space.500', '40px') }}>
          <Spinner size="large" label="Loading promises" />
        </div>
      ) : error ? (
        <EmptyState
          header="Unable to load promises"
          description={error}
          primaryAction={
            <Button appearance="primary" onClick={loadPromises}>
              Retry
            </Button>
          }
        />
      ) : promises.length === 0 ? (
        <EmptyState
          header="No promises yet"
          description="Promises logged manually or by the Rovo agent will appear here."
        />
      ) : (
        <DynamicTable head={TABLE_HEAD} rows={rows} />
      )}
    </div>
  );
}

export default App;
