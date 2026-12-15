import Select from '@atlaskit/select';
import { Checkbox } from '@atlaskit/checkbox';
import { token } from '@atlaskit/tokens';
import type { PromiseStatus } from '../types';
import { STATUS_META, STATUS_ORDER } from '../status';

export interface FilterState {
  customer?: string;
  status?: PromiseStatus;
  onlyMine: boolean;
}

interface Option<T> {
  label: string;
  value: T;
}

interface Props {
  value: FilterState;
  customers: string[];
  onChange: (next: FilterState) => void;
}

export function Filters({ value, customers, onChange }: Props) {
  const customerOptions: Option<string>[] = customers.map((c) => ({ label: c, value: c }));
  const statusOptions: Option<PromiseStatus>[] = STATUS_ORDER.map((s) => ({ label: STATUS_META[s].label, value: s }));

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: token('space.150', '12px'),
        marginBottom: token('space.200', '16px'),
      }}
    >
      <div style={{ width: 200 }}>
        <Select<Option<string>>
          inputId="filter-customer"
          aria-label="Filter by customer"
          placeholder="All customers"
          isClearable
          options={customerOptions}
          value={customerOptions.find((o) => o.value === value.customer) ?? null}
          onChange={(o) => onChange({ ...value, customer: o?.value })}
        />
      </div>
      <div style={{ width: 170 }}>
        <Select<Option<PromiseStatus>>
          inputId="filter-status"
          aria-label="Filter by status"
          placeholder="All statuses"
          isClearable
          options={statusOptions}
          value={statusOptions.find((o) => o.value === value.status) ?? null}
          onChange={(o) => onChange({ ...value, status: o?.value })}
        />
      </div>
      <Checkbox
        label="Only my promises"
        isChecked={value.onlyMine}
        onChange={(e) => onChange({ ...value, onlyMine: e.target.checked })}
      />
    </div>
  );
}
