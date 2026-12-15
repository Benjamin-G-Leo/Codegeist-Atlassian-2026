import { useEffect, useRef, useState } from 'react';
import Button from '@atlaskit/button/new';
import { ErrorMessage, HelperMessage, Label } from '@atlaskit/form';
import ModalDialog, { ModalBody, ModalFooter, ModalHeader, ModalTitle, ModalTransition } from '@atlaskit/modal-dialog';
import SectionMessage from '@atlaskit/section-message';
import { AsyncSelect, CreatableSelect } from '@atlaskit/select';
import TextArea from '@atlaskit/textarea';
import Textfield from '@atlaskit/textfield';
import { token } from '@atlaskit/tokens';
import { createPromise, searchIssues, updatePromise } from '../api';
import type { CustomerPromise } from '../types';

interface Option {
  label: string;
  value: string;
}

interface Props {
  isOpen: boolean;
  /** Editing this promise, or creating a new one when undefined. */
  promise?: CustomerPromise;
  customers: string[];
  onClose: () => void;
  onSaved: (p: CustomerPromise) => void;
}

interface Draft {
  title: string;
  customer: string;
  dueDate: string;
  issues: Option[];
  description: string;
}

function emptyDraft(): Draft {
  return { title: '', customer: '', dueDate: '', issues: [], description: '' };
}

function draftFrom(p: CustomerPromise): Draft {
  return {
    title: p.title,
    customer: p.customer,
    dueDate: p.dueDate,
    issues: p.issueKeys.map((k) => ({ label: k, value: k })),
    description: p.description ?? '',
  };
}

type Errors = Partial<Record<'title' | 'customer' | 'dueDate', string>>;

function validate(d: Draft): Errors {
  const e: Errors = {};
  if (!d.title.trim()) e.title = 'Say what was promised.';
  if (!d.customer.trim()) e.customer = 'Pick or type a customer.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.dueDate)) e.dueDate = 'Pick the date you promised.';
  return e;
}

/** Waits until the user stops typing before searching Jira. */
function useDebouncedSearch(delayMs = 250) {
  const timer = useRef<ReturnType<typeof setTimeout>>();
  return (query: string) =>
    new Promise<Option[]>((resolve) => {
      clearTimeout(timer.current);
      timer.current = setTimeout(async () => {
        try {
          const { issues } = await searchIssues({ query });
          resolve(issues.map((i) => ({ value: i.key, label: `${i.key} · ${i.summary}` })));
        } catch {
          resolve([]);
        }
      }, delayMs);
    });
}

export function PromiseFormModal({ isOpen, promise, customers, onClose, onSaved }: Props) {
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const loadIssues = useDebouncedSearch();

  useEffect(() => {
    if (!isOpen) return;
    setDraft(promise ? draftFrom(promise) : emptyDraft());
    setErrors({});
    setServerError(undefined);
  }, [isOpen, promise]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const submit = async () => {
    const found = validate(draft);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    setServerError(undefined);
    const fields = {
      title: draft.title.trim(),
      customer: draft.customer.trim(),
      dueDate: draft.dueDate,
      issueKeys: draft.issues.map((o) => o.value),
      description: draft.description.trim() || undefined,
    };
    try {
      const res = promise
        ? await updatePromise({ id: promise.id, patch: fields })
        : await createPromise(fields);
      onSaved(res.promise);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Could not save the promise.');
    } finally {
      setSaving(false);
    }
  };

  const customerOptions: Option[] = customers.map((c) => ({ label: c, value: c }));
  const gap = { marginTop: token('space.200', '16px') };

  return (
    <ModalTransition>
      {isOpen && (
        <ModalDialog onClose={onClose} width="medium" shouldScrollInViewport>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            <ModalHeader>
              <ModalTitle>{promise ? 'Edit promise' : 'Log a customer promise'}</ModalTitle>
            </ModalHeader>
            <ModalBody>
              {serverError ? (
                <div style={{ marginBottom: token('space.200', '16px') }}>
                  <SectionMessage appearance="error" title="Couldn't save">
                    {serverError}
                  </SectionMessage>
                </div>
              ) : null}

              <Label htmlFor="promise-title">What did we promise? *</Label>
              <Textfield
                id="promise-title"
                autoFocus
                placeholder="CSV export of orders"
                value={draft.title}
                isInvalid={Boolean(errors.title)}
                onChange={(e) => set('title', (e.target as HTMLInputElement).value)}
              />
              {errors.title ? <ErrorMessage>{errors.title}</ErrorMessage> : null}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: token('space.200', '16px'), ...gap }}>
                <div>
                  <Label htmlFor="promise-customer">Customer *</Label>
                  <CreatableSelect<Option>
                    inputId="promise-customer"
                    placeholder="Acme Corp"
                    options={customerOptions}
                    value={draft.customer ? { label: draft.customer, value: draft.customer } : null}
                    onChange={(o) => set('customer', o?.value ?? '')}
                    onCreateOption={(name) => set('customer', name.trim())}
                    formatCreateLabel={(name) => `New customer "${name}"`}
                    isInvalid={Boolean(errors.customer)}
                    isClearable
                  />
                  {errors.customer ? <ErrorMessage>{errors.customer}</ErrorMessage> : null}
                </div>
                <div>
                  <Label htmlFor="promise-due">Promised by *</Label>
                  <Textfield
                    id="promise-due"
                    type="date"
                    value={draft.dueDate}
                    isInvalid={Boolean(errors.dueDate)}
                    onChange={(e) => set('dueDate', (e.target as HTMLInputElement).value)}
                  />
                  {errors.dueDate ? <ErrorMessage>{errors.dueDate}</ErrorMessage> : null}
                </div>
              </div>

              <div style={gap}>
                <Label htmlFor="promise-issues">Jira work that delivers it</Label>
                <AsyncSelect<Option, true>
                  inputId="promise-issues"
                  isMulti
                  cacheOptions
                  defaultOptions
                  placeholder="Search by key or text, e.g. SHOP-1 or export"
                  loadOptions={loadIssues}
                  value={draft.issues}
                  onChange={(opts) => set('issues', [...opts])}
                  noOptionsMessage={({ inputValue }) => (inputValue ? 'No matching issues' : 'Type to search')}
                />
                <HelperMessage>We watch these issues and warn you if they slip past the date.</HelperMessage>
              </div>

              <div style={gap}>
                <Label htmlFor="promise-description">Notes</Label>
                <TextArea
                  id="promise-description"
                  placeholder="Where and how the promise was made"
                  minimumRows={2}
                  value={draft.description}
                  onChange={(e) => set('description', e.target.value)}
                />
              </div>
            </ModalBody>
            <ModalFooter>
              <Button appearance="subtle" onClick={onClose}>
                Cancel
              </Button>
              <Button appearance="primary" type="submit" isLoading={saving}>
                {promise ? 'Save changes' : 'Log promise'}
              </Button>
            </ModalFooter>
          </form>
        </ModalDialog>
      )}
    </ModalTransition>
  );
}
