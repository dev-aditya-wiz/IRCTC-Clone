import http from 'k6/http';
import crypto from 'k6/crypto';
import { check, fail } from 'k6';
import { Counter } from 'k6/metrics';

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:3000';
const WEBHOOK_SECRET =
  __ENV.WEBHOOK_HMAC_SECRET || 'irctc_nextgen_webhook_hmac_secret_2026';

const server5xxErrors = new Counter('server_5xx_errors');
const doubleBookingConflicts = new Counter('double_booking_conflicts');
const duplicateWebhooksDeduped = new Counter('duplicate_webhooks_deduped');
const fifoCancellationsOk = new Counter('fifo_cancellations_ok');

export const options = {
  scenarios: {
    tatkal_200_vus_rush: {
      executor: 'per-vu-iterations',
      vus: 200,
      iterations: 1,
      maxDuration: '60s',
    },
  },
  thresholds: {
    http_req_failed: ['rate==0'],
    server_5xx_errors: ['count==0'],
    double_booking_conflicts: ['count==0'],
    duplicate_webhooks_deduped: ['count>=1'],
    fifo_cancellations_ok: ['count==3'],
  },
};

function signPayload(rawBody) {
  return crypto.hmac('sha256', WEBHOOK_SECRET, rawBody, 'hex');
}

export function setup() {
  const resetRes = http.post(
    `${BASE_URL}/api/bookings/telemetry`,
    JSON.stringify({ action: 'reset' }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  check(resetRes, {
    'setup reset returned 200': (r) => r.status === 200,
  });

  return { runId: Date.now() };
}

export default function (data) {
  const vuId = __VU;
  const runId = data.runId;

  // 1. 200 concurrent VUs race for Tatkal berth locks on 12952 (2026-12-10)
  const lockPayload = JSON.stringify({
    userId: `k6_vu_${vuId}_${runId}`,
    trainNumber: '12952',
    trainName: 'MUMBAI RAJDHANI',
    journeyDate: '2026-12-10',
    fromStation: 'NDLS',
    toStation: 'MMCT',
    classCode: '3A',
    quota: 'Tatkal',
    coach: 'B4',
    passengers: [
      {
        name: `Tatkal Tester ${vuId}`,
        age: 26 + (vuId % 30),
        gender: vuId % 2 === 0 ? 'F' : 'M',
        berthPreference: 'Lower Berth (LB)',
      },
    ],
    selectedBerths: [25, 26, 29, 31, 32],
    insuranceOpted: false,
    idempotencyKey: `k6_lock_${runId}_${vuId}`,
  });

  const lockRes = http.post(`${BASE_URL}/api/bookings/lock`, lockPayload, {
    headers: { 'Content-Type': 'application/json' },
    tags: { endpoint: 'bookings_lock' },
  });

  if (lockRes.status >= 500) {
    server5xxErrors.add(1);
  }

  let lockJson = null;
  try {
    lockJson = lockRes.json();
  } catch {
    lockJson = null;
  }

  check(lockRes, {
    'lock status is 200 (not 5xx)': (r) => r.status === 200,
    'lock response ok=true': () => Boolean(lockJson && lockJson.ok === true),
    'lock returned bookingId & lockToken': () =>
      Boolean(lockJson && lockJson.bookingId && lockJson.lockToken),
  });

  if (!lockJson || !lockJson.bookingId || !lockJson.lockToken) {
    return;
  }

  // 2. Signed payment.captured webhook confirmation
  const eventId = `evt_k6_${runId}_${vuId}`;
  const webhookBody = JSON.stringify({
    eventId,
    eventType: 'payment.captured',
    provider: 'k6_upi_sim',
    bookingId: lockJson.bookingId,
    lockToken: lockJson.lockToken,
    paymentIntentId: `upi_k6_${runId}_${vuId}`,
    amount:
      (lockJson.fareBreakdown && lockJson.fareBreakdown.totalAmount) || 2585,
  });

  const signature = signPayload(webhookBody);
  const webhookRes = http.post(
    `${BASE_URL}/api/webhooks/payment`,
    webhookBody,
    {
      headers: {
        'Content-Type': 'application/json',
        'x-irctc-signature': signature,
      },
      tags: { endpoint: 'webhooks_payment' },
    }
  );

  if (webhookRes.status >= 500) {
    server5xxErrors.add(1);
  }

  let webhookJson = null;
  try {
    webhookJson = webhookRes.json();
  } catch {
    webhookJson = null;
  }

  check(webhookRes, {
    'webhook status is 200': (r) => r.status === 200,
    'webhook confirmed booking': () =>
      Boolean(webhookJson && webhookJson.ok && webhookJson.outcome === 'CONFIRMED'),
  });

  // 3. Replay 10% duplicate POST /api/webhooks/payment events (VUs 10, 20, ..., 200)
  if (vuId % 10 === 0) {
    const dupRes = http.post(`${BASE_URL}/api/webhooks/payment`, webhookBody, {
      headers: {
        'Content-Type': 'application/json',
        'x-irctc-signature': signature,
      },
      tags: { endpoint: 'webhooks_payment_duplicate' },
    });

    if (dupRes.status >= 500) {
      server5xxErrors.add(1);
    }

    let dupJson = null;
    try {
      dupJson = dupRes.json();
    } catch {
      dupJson = null;
    }

    const dedupOk = Boolean(
      dupRes.status === 200 && dupJson && dupJson.ok && dupJson.deduplicated === true
    );
    if (dedupOk) {
      duplicateWebhooksDeduped.add(1);
    }

    check(dupRes, {
      'duplicate webhook status 200': (r) => r.status === 200,
      'duplicate webhook deduplicated=true': () => dedupOk,
    });
  }
}

export function teardown() {
  // 4. Audit server state across all 200 bookings for 0 double-bookings
  const auditRes = http.get(`${BASE_URL}/api/bookings/telemetry?audit=1`, {
    tags: { endpoint: 'telemetry_audit' },
  });

  if (auditRes.status >= 500) {
    server5xxErrors.add(1);
  }

  let auditJson = null;
  try {
    auditJson = auditRes.json();
  } catch {
    auditJson = null;
  }

  const audit = auditJson && auditJson.audit;
  if (!audit) {
    fail('Failed to retrieve Tatkal audit summary from /api/bookings/telemetry?audit=1');
  }

  if (audit.duplicateBerths > 0) {
    doubleBookingConflicts.add(audit.duplicateBerths);
  }

  check(auditRes, {
    'audit reports 0 double-bookings': () => audit.duplicateBerths === 0,
    'at least 3 confirmed passengers available to cancel': () =>
      Array.isArray(audit.confirmedPassengerIds) &&
      audit.confirmedPassengerIds.length >= 3,
  });

  // 5. Cancel 3 confirmed passengers atomically & verify FIFO waitlist auto-promotion
  const toCancel = (audit.confirmedPassengerIds || []).slice(0, 3);
  for (const paxId of toCancel) {
    const cancelRes = http.post(
      `${BASE_URL}/api/passengers/${encodeURIComponent(paxId)}/cancel`,
      null,
      { tags: { endpoint: 'passengers_cancel' } }
    );

    if (cancelRes.status >= 500) {
      server5xxErrors.add(1);
    }

    let cancelJson = null;
    try {
      cancelJson = cancelRes.json();
    } catch {
      cancelJson = null;
    }

    const cancelledOk = Boolean(
      cancelRes.status === 200 && cancelJson && cancelJson.ok === true
    );
    if (cancelledOk) {
      fifoCancellationsOk.add(1);
    }

    check(cancelRes, {
      'passenger cancel returned 200': (r) => r.status === 200,
      'passenger cancel ok & freed berth': () =>
        Boolean(cancelledOk && cancelJson.freedBerth),
      'FIFO waitlist promoted': () =>
        Boolean(cancelJson && cancelJson.promotedPassenger),
    });
  }
}
