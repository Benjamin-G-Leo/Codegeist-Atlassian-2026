import { useCallback, useEffect, useMemo, useState } from 'react';
import Button from '@atlaskit/button/new';
import EmptyState from '@atlaskit/empty-state';
import Heading from '@atlaskit/heading';
import ModalDialog, { ModalBody, ModalFooter, ModalHeader, ModalTitle, ModalTransition } from '@atlaskit/modal-dialog';
import SectionMessage, { SectionMessageAction } from '@atlaskit/section-message';
import Spinner from '@atlaskit/spinner';
import { token } from '@atlaskit/tokens';
import { getAppInfo, listCustomers, listPromises, scanNow, seedDemo, updatePromise } from './api';
import { getCurrentAccountId } from './context';
import type { CustomerPromise } from './types';
import { CustomerCards, type CustomerSummary } from './components/CustomerCards';
import { Filters, type FilterState } from './components/Filters';
import { PromiseDetailModal } from './components/PromiseDetailModal';
import { PromiseFormModal } from './components/PromiseFormModal';
import { PromiseTable } from './components/PromiseTable';

type FormState = { open: false } | { open: true; promise?: CustomerPromise };

export function App() {
  const [promises, setPromises] = useState<CustomerPromise[]>([]);
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [accountId, setAccountId] = useState<string>();
  const [filters, setFilters] = useState<FilterState>({ onlyMine: false });
  const [loading, setLoading] = useState(true);
  // loadError replaces the page (nothing to show); actionError sits above the table that is still there.
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [busyId, setBusyId] = useState<string>();
  const [form, setForm] = useState<FormState>({ open: false });
  const [detailId, setDetailId] = useState<string>();
  const [seedEnabled, setSeedEnabled] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Load everything once; filters apply in the browser so switching them is instant.
  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const [p, c] = await Promise.all([listPromises(), listCustomers()]);
      setPromises(p.promises);
      setCustomers(c.customers);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load promises');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    getCurrentAccountId().then(setAccountId, () => undefined);
    getAppInfo().then((info) => setSeedEnabled(info.seedEnabled), () => undefined);
  }, [load]);

  const visible = useMemo(
    () =>
      promises.filter(
        (p) =>
          (!filters.customer || p.customer === filters.customer) &&
          (!filters.status || p.status === filters.status) &&
          (!filters.onlyMine || p.ownerAccountId === accountId),
      ),
    [promises, filters, accountId],
  );

  // Promises the scan moved to At risk / Broken since this person last looked (or in the last 24 h).
  const [lastSeen] = useState<string>(() => {
    const fallback = new Date(Date.now() - 86_400_000).toISOString();
    try {
      return window.localStorage.getItem('pk.lastSeen') ?? fallback;
    } catch {
      return fallback;
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem('pk.lastSeen', new Date().toISOString());
    } catch {
      // storage may be blocked in the iframe; the 24 h fallback still works
    }
  }, []);
  const newlyWorse = useMemo(
    () =>
      promises.filter(
        (p) =>
          (p.status === 'AT_RISK' || p.status === 'BROKEN') &&
          p.history.some((h) => h.by === 'scan' && h.to === p.status && h.at > lastSeen),
      ),
    [promises, lastSeen],
  );
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const needsAttention = promises.filter((p) => p.status === 'AT_RISK' || p.status === 'BROKEN').length;

  const handleScan = async () => {
    setScanning(true);
    setNotice(null);
    setActionError(null);
    try {
      const res = await scanNow();
      setNotice(
        res.changed.length
          ? `Scanned ${res.scanned} promises: ${res.changed.length} changed status.`
          : `Scanned ${res.scanned} promises: nothing changed.`,
      );
      await load();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Scan failed');
    } finally {
      setScanning(false);
    }
  };

  const handleSeed = async () => {
    setConfirmReset(false);
    setSeeding(true);
    setNotice(null);
    setActionError(null);
    try {
      const res = await seedDemo();
      setNotice(`Demo data ready: ${res.promises} sample promises for Acme Corp, Globex and Initech.`);
      await load();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not load demo data');
    } finally {
      setSeeding(false);
    }
  };

  const handleMarkKept = async (p: CustomerPromise) => {
    setBusyId(p.id);
    setActionError(null);
    try {
      await updatePromise({ id: p.id, patch: { status: 'KEPT' } });
      setNotice(`Marked "${p.title}" for ${p.customer} as kept.`);
      await load();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not update the promise');
    } finally {
      setBusyId(undefined);
    }
  };

  const handleSaved = async (saved: CustomerPromise) => {
    const wasEdit = form.open && form.promise;
    setForm({ open: false });
    setNotice(wasEdit ? `Saved "${saved.title}".` : `Logged "${saved.title}" for ${saved.customer}.`);
    await load();
  };

  return (
    <div
      style={{
        padding: token('space.300', '24px'),
        backgroundColor: token('elevation.surface', '#FFFFFF'),
        color: token('color.text', '#172B4D'),
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: token('space.200', '16px'),
          marginBottom: token('space.300', '24px'),
        }}
      >
        <div>
          <Heading size="large">Customer promises</Heading>
          <p style={{ margin: `${token('space.050', '4px')} 0 0`, color: token('color.text.subtle', '#44546F') }}>
            {loading
              ? 'Loading…'
              : promises.length === 0
                ? 'No promises logged yet.'
                : needsAttention
                ? `${needsAttention} of ${promises.length} promises need attention.`
                : `All ${promises.length} promises are on track or kept.`}
          </p>
        </div>
        <div style={{ display: 'flex', gap: token('space.100', '8px') }}>
          <Button isLoading={scanning} onClick={handleScan}>
            Scan now
          </Button>
          <Button appearance="primary" onClick={() => setForm({ open: true })}>
            Log promise
          </Button>
        </div>
      </div>

      {seedEnabled && !loading && promises.length ? (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: token('space.100', '8px'),
            marginBottom: token('space.200', '16px'),
            padding: `${token('space.100', '8px')} ${token('space.150', '12px')}`,
            borderRadius: token('border.radius.100', '4px'),
            backgroundColor: token('color.background.discovery', '#F3F0FF'),
            fontSize: 13,
          }}
        >
          <span>Sample data is available for the SHOP space. Resetting it keeps your own promises.</span>
          <Button spacing="compact" isLoading={seeding} onClick={() => setConfirmReset(true)}>
            Reset demo data
          </Button>
        </div>
      ) : null}

      {!loading && !bannerDismissed && newlyWorse.length ? (
        <div style={{ marginBottom: token('space.200', '16px') }}>
          <SectionMessage
            appearance="warning"
            title={`${newlyWorse.length} promise${newlyWorse.length === 1 ? '' : 's'} slipped since you last looked`}
            actions={[
              <SectionMessageAction key="dismiss" onClick={() => setBannerDismissed(true)}>
                Dismiss
              </SectionMessageAction>,
            ]}
          >
            <ul style={{ margin: 0, paddingLeft: token('space.250', '20px') }}>
              {newlyWorse.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => setDetailId(p.id)}
                    style={{ all: 'unset', cursor: 'pointer', color: token('color.link', '#0C66E4') }}
                  >
                    {p.customer}: {p.title}
                  </button>{' '}
                  ({p.status === 'BROKEN' ? 'broken' : 'at risk'})
                </li>
              ))}
            </ul>
          </SectionMessage>
        </div>
      ) : null}

      {actionError ? (
        <div style={{ marginBottom: token('space.200', '16px') }}>
          <SectionMessage
            appearance="error"
            title="That didn't work"
            actions={[<SectionMessageAction key="dismiss" onClick={() => setActionError(null)}>Dismiss</SectionMessageAction>]}
          >
            {actionError}
          </SectionMessage>
        </div>
      ) : null}

      {notice ? (
        <div style={{ marginBottom: token('space.200', '16px') }}>
          <SectionMessage appearance="success" actions={[<SectionMessageAction key="dismiss" onClick={() => setNotice(null)}>Dismiss</SectionMessageAction>]}>
            {notice}
          </SectionMessage>
        </div>
      ) : null}

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: token('space.500', '40px') }}>
          <Spinner size="large" label="Loading promises" />
        </div>
      ) : loadError ? (
        <EmptyState
          header="Unable to load promises"
          description={`${loadError} Check your connection and try again; if it keeps failing, the app may need to be reinstalled on this site.`}
          primaryAction={
            <Button appearance="primary" onClick={() => void load()}>
              Retry
            </Button>
          }
        />
      ) : promises.length === 0 ? (
        <EmptyState
          header="No promises yet"
          description={
            "Log what you told a customer and link the Jira work that delivers it. We'll warn you before it slips." +
            (seedEnabled ? ' To explore with sample data, create a Scrum space with the key SHOP, then load it here.' : '')
          }
          primaryAction={
            <Button appearance="primary" onClick={() => setForm({ open: true })}>
              Log your first promise
            </Button>
          }
          secondaryAction={
            seedEnabled ? (
              <Button isLoading={seeding} onClick={() => void handleSeed()}>
                Load demo data
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <CustomerCards
            customers={customers}
            selected={filters.customer}
            onSelect={(customer) => setFilters((f) => ({ ...f, customer }))}
          />
          <Filters value={filters} customers={customers.map((c) => c.name)} onChange={setFilters} />
          <PromiseTable
            promises={visible}
            busyId={busyId}
            onOpen={(p) => setDetailId(p.id)}
            onEdit={(p) => setForm({ open: true, promise: p })}
            onMarkKept={handleMarkKept}
            onClearFilters={
              filters.customer || filters.status || filters.onlyMine ? () => setFilters({ onlyMine: false }) : undefined
            }
          />
        </>
      )}

      <ModalTransition>
        {confirmReset ? (
          <ModalDialog onClose={() => setConfirmReset(false)} width="small">
            <ModalHeader>
              <ModalTitle>Reset the demo data?</ModalTitle>
            </ModalHeader>
            <ModalBody>
              The six sample promises and the SHOP sample issues go back to their starting state. Promises you logged
              yourself are kept.
            </ModalBody>
            <ModalFooter>
              <Button appearance="subtle" onClick={() => setConfirmReset(false)}>
                Cancel
              </Button>
              <Button appearance="primary" onClick={() => void handleSeed()}>
                Reset demo data
              </Button>
            </ModalFooter>
          </ModalDialog>
        ) : null}
      </ModalTransition>

      <PromiseDetailModal
        promiseId={detailId}
        busy={busyId !== undefined && busyId === detailId}
        onClose={() => setDetailId(undefined)}
        onEdit={(p) => {
          setDetailId(undefined);
          setForm({ open: true, promise: p });
        }}
        onMarkKept={async (p) => {
          await handleMarkKept(p);
          setDetailId(undefined);
        }}
      />

      <PromiseFormModal
        isOpen={form.open}
        promise={form.open ? form.promise : undefined}
        customers={customers.map((c) => c.name)}
        onClose={() => setForm({ open: false })}
        onSaved={handleSaved}
      />
    </div>
  );
}

export default App;
