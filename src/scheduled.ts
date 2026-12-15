import { scanAll } from './risk/scan';
import { log } from './lib/log';

/** Hourly risk scan (scheduledTrigger in manifest.yml). */
export async function handler(): Promise<void> {
  try {
    await scanAll();
  } catch (err) {
    log('scan.failed', { message: err instanceof Error ? err.message : String(err) });
  }
}
