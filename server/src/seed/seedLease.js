import crypto from 'node:crypto';
import { BASELINE_SITE_CONFIG } from './baselineConfigData.js';

const DEFAULT_LEASE_MS = 60_000;
const DEFAULT_WAIT_TIMEOUT_MS = 30_000;
const DEFAULT_POLL_INTERVAL_MS = 100;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function readSiteConfigDoc(SiteConfigModel) {
  if (typeof SiteConfigModel?.findOne !== 'function') return null;
  const query = SiteConfigModel.findOne({ singletonKey: BASELINE_SITE_CONFIG.singletonKey });
  return typeof query?.lean === 'function' ? query.lean() : query;
}

export async function runWithBaselineSeedLease(
  SiteConfigModel,
  seedWorkFn,
  {
    leaseMs = DEFAULT_LEASE_MS,
    waitTimeoutMs = DEFAULT_WAIT_TIMEOUT_MS,
    pollIntervalMs = DEFAULT_POLL_INTERVAL_MS,
  } = {},
) {
  await SiteConfigModel.updateOne(
    { singletonKey: BASELINE_SITE_CONFIG.singletonKey },
    { $setOnInsert: BASELINE_SITE_CONFIG },
    { upsert: true },
  );

  if (typeof SiteConfigModel?.findOneAndUpdate !== 'function') {
    return seedWorkFn();
  }

  const deadline = Date.now() + waitTimeoutMs;
  const renewIntervalMs = Math.max(25, Math.floor(leaseMs / 3));

  while (true) {
    const ownerToken = crypto.randomUUID();
    const now = new Date();
    const leaseExpiresAt = new Date(now.getTime() + leaseMs);

    const query = SiteConfigModel.findOneAndUpdate(
      {
        singletonKey: BASELINE_SITE_CONFIG.singletonKey,
        $or: [
          { baselineSeedState: { $exists: false } },
          { baselineSeedState: 'pending' },
          { baselineSeedState: 'in_progress', baselineSeedLeaseUntil: { $lte: now } },
        ],
      },
      {
        $set: {
          baselineSeedState: 'in_progress',
          baselineSeedOwner: ownerToken,
          baselineSeedLeaseUntil: leaseExpiresAt,
        },
      },
      { returnDocument: 'after' },
    );
    const lock = typeof query?.lean === 'function' ? await query.lean() : await query;

    if (lock) {
      let leaseLost = false;
      let renewing = false;
      const renewTimer = setInterval(async () => {
        if (leaseLost || renewing) return;
        renewing = true;
        try {
          const res = await SiteConfigModel.updateOne(
            {
              singletonKey: BASELINE_SITE_CONFIG.singletonKey,
              baselineSeedState: 'in_progress',
              baselineSeedOwner: ownerToken,
            },
            { $set: { baselineSeedLeaseUntil: new Date(Date.now() + leaseMs) } },
          );
          if (res?.matchedCount === 0) {
            leaseLost = true;
            clearInterval(renewTimer);
          }
        } catch {
          // Transient error: next tick retries; ownerToken filter still protects completion.
        } finally {
          renewing = false;
        }
      }, renewIntervalMs);
      renewTimer.unref?.();

      try {
        const result = await seedWorkFn();
        clearInterval(renewTimer);
        if (leaseLost) {
          const latest = await readSiteConfigDoc(SiteConfigModel);
          if (latest?.baselineSeedState === 'completed') {
            return null;
          }
          throw new Error('Lost baseline seed lease before completion.');
        }

        const completed = await SiteConfigModel.updateOne(
          {
            singletonKey: BASELINE_SITE_CONFIG.singletonKey,
            baselineSeedState: 'in_progress',
            baselineSeedOwner: ownerToken,
          },
          {
            $set: {
              baselineSeedState: 'completed',
              baselineSeedOwner: null,
              baselineSeedLeaseUntil: null,
              baselineSeededAt: new Date(),
            },
          },
        );

        if (completed?.matchedCount === 0) {
          const latest = await readSiteConfigDoc(SiteConfigModel);
          if (latest?.baselineSeedState === 'completed') {
            return null;
          }
          throw new Error('Failed to finalize baseline seed lease: ownership lost.');
        }
        return result;
      } catch (err) {
        clearInterval(renewTimer);
        await SiteConfigModel.updateOne(
          {
            singletonKey: BASELINE_SITE_CONFIG.singletonKey,
            baselineSeedState: 'in_progress',
            baselineSeedOwner: ownerToken,
          },
          {
            $set: {
              baselineSeedState: 'pending',
              baselineSeedOwner: null,
              baselineSeedLeaseUntil: null,
            },
          },
        ).catch(() => {});
        throw err;
      }
    }

    const current = await readSiteConfigDoc(SiteConfigModel);
    if (current?.baselineSeedState === 'completed') {
      return null;
    }

    const expiredOrPending =
      !current?.baselineSeedState ||
      current.baselineSeedState === 'pending' ||
      (current.baselineSeedState === 'in_progress' &&
        current.baselineSeedLeaseUntil &&
        new Date(current.baselineSeedLeaseUntil).getTime() <= Date.now());

    if (expiredOrPending) {
      continue;
    }

    if (Date.now() >= deadline) {
      throw new Error('Timed out waiting for baseline seed initialization to complete.');
    }

    await sleep(Math.min(pollIntervalMs, Math.max(1, deadline - Date.now())));
  }
}
