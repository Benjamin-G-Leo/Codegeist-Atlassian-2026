import { view } from '@forge/bridge';

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';

/** Account id of the person looking at the page (for "Only mine"). */
export async function getCurrentAccountId(): Promise<string | undefined> {
  if (USE_MOCKS) return 'acc-cs-1';
  const ctx = await view.getContext();
  return ctx.accountId;
}
