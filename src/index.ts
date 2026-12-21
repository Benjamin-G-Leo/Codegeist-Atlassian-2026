import Resolver from '@forge/resolver';
import { log } from './lib/log';
import { registerPromiseResolvers } from './resolvers/promises';
import { runSeed } from './seed';

/**
 * Single resolver shared by the dashboard and the issue panel.
 * Every resolver name and shape must match docs/CONTRACT.md.
 */
const resolver = new Resolver();

// Health check so the frontend can confirm it is wired to the backend.
resolver.define('ping', () => {
  log('ping');
  return { ok: true, app: 'promise-keeper', version: '0.1.0' };
});

registerPromiseResolvers(resolver);

// Demo-data loader: only where the SEED_ENABLED variable is "true". It replaces only the demo promises.
const seedEnabled = () => process.env.SEED_ENABLED === 'true';

resolver.define('getAppInfo', () => ({ seedEnabled: seedEnabled() }));

resolver.define('seedDemo', async () => {
  if (!seedEnabled()) throw new Error('Loading demo data is turned off in this environment.');
  try {
    const result = await runSeed();
    log('seed.done', result);
    return { ok: true as const, promises: result.promises as number };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    log('seed.failed', { message });
    throw new Error(`Could not load the demo data. ${message}`);
  }
});

export const handler = resolver.getDefinitions();
