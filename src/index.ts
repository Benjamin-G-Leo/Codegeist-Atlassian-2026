import Resolver from '@forge/resolver';
import { log } from './lib/log';

/**
 * Single resolver shared by the dashboard and the issue panel.
 * Every resolver name and shape must match docs/CONTRACT.md.
 * Real resolvers (listPromises, createPromise, …) arrive in issue #7.
 */
const resolver = new Resolver();

// Health check so the frontend can confirm it is wired to the backend.
resolver.define('ping', () => {
  log('ping');
  return { ok: true, app: 'promise-keeper', version: '0.1.0' };
});

export const handler = resolver.getDefinitions();
