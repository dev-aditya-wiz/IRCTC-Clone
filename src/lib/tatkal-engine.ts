import crypto from 'node:crypto';
import { getDbPool } from '@/lib/db';
import {
  acquireNxLock,
  cacheGet,
  cacheSet,
  getLockTtl,
  releaseLockIfMatch,
} from '@/lib/redis';
import type {
  BaySeatState,
  BookingPassengerRecord,
  BookingRecord,
  FareBreakdown,
  TatkalTelemetrySnapshot,
  TelemetryEventLog,
  WebhookEventRecord,
} from '@/lib/types';

export const LOCK_TTL_SECONDS = 480; // 8-minute Tatkal seat hold
export const GRACE_BUFFER_SECONDS = 30; // 30-second expiry sweeper grace buffer
const DEFAULT_WEBHOOK_SECRET =
  process.env.WEBHOOK_HMAC_SECRET ?? 'irctc_nextgen_webhook_hmac_secret_2026';

export interface LockBookingInput {
  userId?: string;
  trainNumber: string;
  trainName?: string;
  journeyDate: string;
  fromStation: string;
  toStation: string;
  classCode: string;
  quota: string;
  coach?: string;
  passengers: Array<{
    id?: string;
    name: string;
    age: number;
    gender: 'M' | 'F' | 'O';
    berthPreference: string;
  }>;
  selectedBerths: number[];
  insuranceOpted?: boolean; // Must default to false — zero dark patterns
  autoUpgrade?: boolean;
  lowerBerthOnly?: boolean;
  mobile?: string;
  email?: string;
  idempotencyKey: string;
  replaceLockToken?: string;
}

export interface LockBookingResult {
  ok: boolean;
  statusCode: number;
  error?: string;
  idempotentReplay?: boolean;
  bookingId?: string;
  pnr?: string;
  lockToken?: string;
  lockExpiresAt?: string;
  ttlSeconds?: number;
  bookingStatus?: BookingRecord['bookingStatus'];
  passengers?: BookingPassengerRecord[];
  fareBreakdown?: FareBreakdown;
  backendMode?: 'postgres+redis' | 'memory-fallback';
  telemetry?: TatkalTelemetrySnapshot;
}

export interface WebhookInputPayload {
  eventId: string;
  eventType: 'payment.captured' | 'payment.failed';
  provider?: string;
  bookingId: string;
  lockToken: string;
  paymentIntentId?: string;
  amount: number;
}

export interface WebhookResult {
  ok: boolean;
  statusCode: number;
  error?: string;
  deduplicated?: boolean;
  outcome?: 'CONFIRMED' | 'REFUND_INITIATED' | 'FAILED';
  pnr?: string;
  bookingId?: string;
  processingStatus?: WebhookEventRecord['processingStatus'];
  message?: string;
  telemetry?: TatkalTelemetrySnapshot;
}

export interface CancelPassengerResult {
  ok: boolean;
  statusCode: number;
  error?: string;
  cancelledPassenger?: BookingPassengerRecord;
  freedBerth?: { coach: string; berthNumber: number; berthType: string } | null;
  promotedPassenger?: (BookingPassengerRecord & { pnr: string }) | null;
  telemetry?: TatkalTelemetrySnapshot;
}

interface MemoryTatkalState {
  baySeats: BaySeatState[];
  bookings: Map<string, BookingRecord>;
  webhookEvents: Map<string, WebhookEventRecord>;
  nextWlNumber: number;
  eventLogs: TelemetryEventLog[];
}

function getBerthMeta(berthNumber: number): { type: BaySeatState['berthType']; full: string } {
  const rem = berthNumber % 8;
  if (rem === 1 || rem === 4) return { type: 'LB', full: 'Lower' };
  if (rem === 2 || rem === 5) return { type: 'MB', full: 'Middle' };
  if (rem === 3 || rem === 6) return { type: 'UB', full: 'Upper' };
  if (rem === 7) return { type: 'SL', full: 'Side Lower' };
  return { type: 'SU', full: 'Side Upper' };
}

function createInitialBaySeats(): BaySeatState[] {
  // Matches Coach B4 Bay 4 (Seats 25-32) from Booking_page.png:
  // 25 LB (Available/Pre-selected), 26 MB (Available), 27 UB (Occupied),
  // 28 LB (Occupied), 29 MB (Available), 30 UB (Occupied),
  // 31 SL (Available/Pre-selected), 32 SU (Available)
  const occupiedSet = new Set([27, 28, 30]);
  const bay4: BaySeatState[] = [];
  for (let b = 25; b <= 32; b++) {
    const meta = getBerthMeta(b);
    bay4.push({
      berthNumber: b,
      coach: 'B4',
      berthType: meta.type,
      berthTypeFull: meta.full,
      status: occupiedSet.has(b) ? 'BOOKED' : 'AVAILABLE',
      lockedByUserId: null,
      lockToken: null,
      lockExpiresAt: null,
      bookingId: occupiedSet.has(b) ? `seed_occ_${b}` : null,
      assignedPassenger: null,
      price: 2040,
    });
  }
  return bay4;
}

function createInitialState(): MemoryTatkalState {
  const bookings = new Map<string, BookingRecord>();
  const nowIso = new Date().toISOString();

  // Seed active FIFO Waitlist queue (WL #1, WL #2) so cancellation auto-promotion can be tested immediately
  bookings.set('bkg_wl_1001', {
    id: 'bkg_wl_1001',
    pnr: '4829105001',
    userId: 'user_aarav_2',
    trainNumber: '12952',
    trainName: 'MUMBAI RAJDHANI',
    journeyDate: '2026-12-10',
    fromStation: 'NDLS',
    toStation: 'MMCT',
    classCode: '3A',
    quota: 'TQ',
    bookingStatus: 'CONFIRMED',
    paymentStatus: 'PAID',
    totalFare: 2240,
    insuranceOpted: false,
    autoUpgrade: true,
    lowerBerthOnly: false,
    mobile: '+91 98111 22334',
    email: 'aarav.m@email.com',
    lockToken: null,
    lockExpiresAt: null,
    createdAt: nowIso,
    passengers: [
      {
        id: 'bp_wl_1',
        bookingId: 'bkg_wl_1001',
        name: 'Aarav Mehta',
        age: 28,
        gender: 'M',
        berthPreference: 'Lower Berth (LB)',
        bookingStatus: 'WL',
        currentStatus: 'WL',
        wlNumber: 1,
        racNumber: null,
        coach: null,
        berthNumber: null,
        berthType: null,
        fare: 2240,
      },
    ],
  });

  bookings.set('bkg_wl_1002', {
    id: 'bkg_wl_1002',
    pnr: '4829105002',
    userId: 'user_priya_3',
    trainNumber: '12952',
    trainName: 'MUMBAI RAJDHANI',
    journeyDate: '2026-12-10',
    fromStation: 'NDLS',
    toStation: 'MMCT',
    classCode: '3A',
    quota: 'TQ',
    bookingStatus: 'CONFIRMED',
    paymentStatus: 'PAID',
    totalFare: 2240,
    insuranceOpted: false,
    autoUpgrade: true,
    lowerBerthOnly: false,
    mobile: '+91 98222 33445',
    email: 'priya.n@email.com',
    lockToken: null,
    lockExpiresAt: null,
    createdAt: nowIso,
    passengers: [
      {
        id: 'bp_wl_2',
        bookingId: 'bkg_wl_1002',
        name: 'Priya Nair',
        age: 31,
        gender: 'F',
        berthPreference: 'Side Lower (SL)',
        bookingStatus: 'WL',
        currentStatus: 'WL',
        wlNumber: 2,
        racNumber: null,
        coach: null,
        berthNumber: null,
        berthType: null,
        fare: 2240,
      },
    ],
  });

  return {
    baySeats: createInitialBaySeats(),
    bookings,
    webhookEvents: new Map<string, WebhookEventRecord>(),
    nextWlNumber: 3,
    eventLogs: [
      {
        id: 'log_init_1',
        timestamp: nowIso,
        layer: 'FIFO_WL',
        action: 'WAITLIST_SEEDED',
        detail: 'FIFO waitlist_counters initialized at next_wl_number=3 (WL #1 Aarav Mehta, WL #2 Priya Nair).',
        severity: 'info',
      },
    ],
  };
}

const globalForTatkal = globalThis as typeof globalThis & {
  __irctcTatkalEngineState?: MemoryTatkalState;
};

function getMemoryState(): MemoryTatkalState {
  if (!globalForTatkal.__irctcTatkalEngineState) {
    globalForTatkal.__irctcTatkalEngineState = createInitialState();
  }
  return globalForTatkal.__irctcTatkalEngineState;
}

function appendLog(
  layer: TelemetryEventLog['layer'],
  action: string,
  detail: string,
  severity: TelemetryEventLog['severity'] = 'info'
) {
  const state = getMemoryState();
  state.eventLogs.unshift({
    id: `log_${crypto.randomUUID().slice(0, 8)}`,
    timestamp: new Date().toISOString(),
    layer,
    action,
    detail,
    severity,
  });
  if (state.eventLogs.length > 40) {
    state.eventLogs.length = 40;
  }
}

export function normalizeQuotaCode(raw: string): string {
  const q = raw.trim().toLowerCase();
  if (q === 'tq' || q === 'tatkal') return 'TQ';
  if (q === 'pt' || q === 'premium tatkal') return 'PT';
  if (q === 'ld' || q === 'ladies') return 'LD';
  if (q === 'ss' || q.includes('lower') || q.includes('senior')) return 'SS';
  return 'GN';
}

export function computeFareBreakdown(params: {
  passengerCount: number;
  classCode: string;
  quota: string;
  trainNumber: string;
  insuranceOpted: boolean;
}): FareBreakdown {
  const count = Math.max(1, params.passengerCount);
  const qCode = normalizeQuotaCode(params.quota);

  const basePerPax =
    params.classCode === '1A'
      ? 4250
      : params.classCode === '2A'
        ? 3040
        : params.classCode === 'CC'
          ? 1290
          : params.classCode === 'EC'
            ? 2340
            : params.classCode === 'SL'
              ? 620
              : 2040; // 3A Rajdhani base matching 2 * 2040 = 4080 in Booking_page.png

  const baseFare = basePerPax * count;
  const tatkalCharges = qCode === 'TQ' ? (params.classCode === '1A' ? 250 : 200) * count : qCode === 'PT' ? 350 * count : 0;
  const isRajdhani = params.trainNumber === '12952' || params.trainNumber === '12954';
  const cateringCharges = isRajdhani ? 310 * count : 0; // 2 * 310 = 620 matching Booking_page.png
  const convenienceFeeGst = 35;
  const insuranceCharges = params.insuranceOpted ? Number((0.35 * count).toFixed(2)) : 0;
  const totalAmount = Number(
    (baseFare + tatkalCharges + cateringCharges + convenienceFeeGst + insuranceCharges).toFixed(2)
  );

  return {
    baseFare,
    tatkalCharges,
    cateringCharges,
    convenienceFeeGst,
    insuranceCharges,
    totalAmount,
    passengerCount: count,
  };
}

export function generateTenDigitPnr(): string {
  const suffix = crypto.randomInt(100000, 999999);
  return `4829${suffix}`;
}

export function signWebhookPayload(rawBody: string, secret = DEFAULT_WEBHOOK_SECRET): string {
  return crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
}

export function verifyWebhookSignature(
  rawBody: string,
  providedSignature: string | null,
  secret = DEFAULT_WEBHOOK_SECRET
): boolean {
  if (!providedSignature) return false;
  const cleanProvided = providedSignature.replace(/^sha256=/i, '').trim();
  const expected = signWebhookPayload(rawBody, secret);
  if (cleanProvided.length !== expected.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(cleanProvided, 'hex'), Buffer.from(expected, 'hex'));
  } catch {
    return false;
  }
}

export async function sweepExpiredLocks(graceSeconds = GRACE_BUFFER_SECONDS): Promise<number> {
  let sweptCount = 0;
  const now = Date.now();
  const state = getMemoryState();

  for (const seat of state.baySeats) {
    if (seat.status === 'LOCKED' && seat.lockExpiresAt) {
      const expireWithGrace = new Date(seat.lockExpiresAt).getTime() + graceSeconds * 1000;
      if (expireWithGrace < now) {
        seat.status = 'AVAILABLE';
        seat.lockedByUserId = null;
        seat.lockToken = null;
        seat.lockExpiresAt = null;
        seat.bookingId = null;
        seat.assignedPassenger = null;
        sweptCount++;
      }
    }
  }

  for (const bkg of state.bookings.values()) {
    if (bkg.bookingStatus === 'PENDING_LOCK' && bkg.lockExpiresAt) {
      const expireWithGrace = new Date(bkg.lockExpiresAt).getTime() + graceSeconds * 1000;
      if (expireWithGrace < now) {
        bkg.bookingStatus = 'EXPIRED';
      }
    }
  }

  const pool = getDbPool();
  if (pool) {
    try {
      const res = await pool.query(
        `UPDATE seat_inventory
         SET status = 'AVAILABLE',
             locked_by_user_id = NULL,
             lock_token = NULL,
             lock_expires_at = NULL,
             booking_id = NULL,
             updated_at = NOW()
         WHERE status = 'LOCKED'
           AND lock_expires_at + ($1 * INTERVAL '1 second') < NOW()`,
        [graceSeconds]
      );
      sweptCount += res.rowCount ?? 0;
    } catch {
      // Ignore if DB not initialized
    }
  }

  if (sweptCount > 0) {
    appendLog(
      'POSTGRES',
      'LOCK_SWEEPER',
      `Released ${sweptCount} expired berth hold(s) past ${graceSeconds}s grace buffer.`,
      'warning'
    );
  }

  return sweptCount;
}

export async function getTatkalTelemetrySnapshot(
  userId = 'user_rohan_1',
  trainNumber = '12952',
  journeyDate = '2026-12-10'
): Promise<TatkalTelemetrySnapshot> {
  await sweepExpiredLocks();
  const state = getMemoryState();
  const lockKey = `tatkal:checkout_lock:${userId}:${trainNumber}:${journeyDate}`;
  const redisStatus = await getLockTtl(lockKey);

  const waitlistQueue: Array<BookingPassengerRecord & { pnr: string }> = [];
  for (const bkg of state.bookings.values()) {
    for (const pax of bkg.passengers) {
      if (pax.currentStatus === 'WL') {
        waitlistQueue.push({ ...pax, pnr: bkg.pnr });
      }
    }
  }
  waitlistQueue.sort((a, b) => (a.wlNumber ?? 9999) - (b.wlNumber ?? 9999));

  const pool = getDbPool();
  const backendMode: 'postgres+redis' | 'memory-fallback' =
    pool && process.env.REDIS_URL ? 'postgres+redis' : 'memory-fallback';

  return {
    backendMode,
    redisGate: {
      lockKey,
      active: redisStatus.exists,
      ttlSeconds: redisStatus.ttlSeconds,
      lockToken: redisStatus.value,
    },
    waitlistCounter: {
      trainNumber,
      journeyDate,
      classCode: '3A',
      quota: 'TQ',
      nextWlNumber: state.nextWlNumber,
      activeWaitlistCount: waitlistQueue.length,
    },
    baySeats: state.baySeats.map((s) => ({ ...s })),
    activeBookings: Array.from(state.bookings.values()).slice(-6).reverse(),
    waitlistQueue,
    webhookEvents: Array.from(state.webhookEvents.values()).slice(-8).reverse(),
    eventLogs: state.eventLogs.slice(0, 20),
  };
}

export async function lockTatkalBooking(input: LockBookingInput): Promise<LockBookingResult> {
  const userId = input.userId?.trim() || 'user_rohan_1';
  const trainNumber = input.trainNumber.trim() || '12952';
  const trainName = input.trainName?.trim() || 'MUMBAI RAJDHANI';
  const journeyDate = input.journeyDate || '2026-12-10';
  const fromStation = (input.fromStation || 'NDLS').toUpperCase();
  const toStation = (input.toStation || 'MMCT').toUpperCase();
  const classCode = (input.classCode || '3A').toUpperCase();
  const quotaCode = normalizeQuotaCode(input.quota || 'Tatkal');
  const insuranceOpted = Boolean(input.insuranceOpted === true); // Never default true

  if (!input.passengers || input.passengers.length === 0) {
    return { ok: false, statusCode: 400, error: 'At least one passenger is required.' };
  }
  if (!input.idempotencyKey?.trim()) {
    return { ok: false, statusCode: 400, error: 'Missing idempotencyKey.' };
  }

  // 1. Idempotency check (Redis / memory cache)
  const idempCacheKey = `irctc:idemp:lock:${input.idempotencyKey.trim()}`;
  const cachedReplay = await cacheGet(idempCacheKey);
  if (cachedReplay) {
    try {
      const parsed = JSON.parse(cachedReplay) as LockBookingResult;
      appendLog(
        'REDIS',
        'IDEMPOTENCY_HIT',
        `Replayed existing lock ${parsed.lockToken} for idempotencyKey=${input.idempotencyKey}.`,
        'info'
      );
      return {
        ...parsed,
        idempotentReplay: true,
        telemetry: await getTatkalTelemetrySnapshot(userId, trainNumber, journeyDate),
      };
    } catch {
      // Ignore malformed cache
    }
  }

  // 2. Sweep expired locks with 30s grace buffer before locking
  await sweepExpiredLocks();

  const redisLockKey = `tatkal:checkout_lock:${userId}:${trainNumber}:${journeyDate}`;
  if (input.replaceLockToken) {
    await releaseLockIfMatch(redisLockKey, input.replaceLockToken);
    const state = getMemoryState();
    for (const seat of state.baySeats) {
      if (seat.lockToken === input.replaceLockToken && seat.status === 'LOCKED') {
        seat.status = 'AVAILABLE';
        seat.lockedByUserId = null;
        seat.lockToken = null;
        seat.lockExpiresAt = null;
        seat.bookingId = null;
        seat.assignedPassenger = null;
      }
    }
  }

  // 3. Redis User Checkout Gate (SET NX EX 480)
  const lockToken = `lck_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
  const gate = await acquireNxLock(redisLockKey, lockToken, LOCK_TTL_SECONDS);
  if (!gate.acquired) {
    appendLog(
      'REDIS',
      'CHECKOUT_GATE_CONFLICT',
      `Blocked concurrent checkout tab for ${userId} (existing lock ${gate.existingValue}, TTL ${gate.ttlSeconds}s).`,
      'warning'
    );
    return {
      ok: false,
      statusCode: 409,
      error: `Concurrent Tatkal checkout lock active (${gate.ttlSeconds}s remaining). Complete or release existing hold first.`,
      lockToken: gate.existingValue ?? undefined,
      ttlSeconds: gate.ttlSeconds,
      telemetry: await getTatkalTelemetrySnapshot(userId, trainNumber, journeyDate),
    };
  }

  const lockExpiresAtDate = new Date(Date.now() + LOCK_TTL_SECONDS * 1000);
  const lockExpiresAt = lockExpiresAtDate.toISOString();
  const bookingId = `bkg_${crypto.randomUUID().slice(0, 10)}`;
  const pnr = generateTenDigitPnr();
  const fareBreakdown = computeFareBreakdown({
    passengerCount: input.passengers.length,
    classCode,
    quota: quotaCode,
    trainNumber,
    insuranceOpted,
  });

  // 4. Try PostgreSQL SELECT ... FOR UPDATE SKIP LOCKED first if DATABASE_URL is active
  const pool = getDbPool();
  let usedPostgres = false;
  const allocatedPassengers: BookingPassengerRecord[] = [];

  if (pool) {
    const client = await pool.connect().catch(() => null);
    if (client) {
      try {
        await client.query('BEGIN');

        // Release expired holds with 30s grace buffer inside transaction
        await client.query(
          `UPDATE seat_inventory
           SET status = 'AVAILABLE',
               locked_by_user_id = NULL,
               lock_token = NULL,
               lock_expires_at = NULL,
               booking_id = NULL
           WHERE status = 'LOCKED'
             AND lock_expires_at + ($1 * INTERVAL '1 second') < NOW()`,
          [GRACE_BUFFER_SECONDS]
        );

        const trainRes = await client.query<{ id: string }>(
          `SELECT id FROM trains WHERE number = $1 LIMIT 1`,
          [trainNumber]
        );
        const trainId = trainRes.rows[0]?.id;

        if (trainId) {
          const lockedSeats: Array<{
            id: number;
            coach: string;
            berth_number: number;
            berth_type: string;
            price: string | number;
          }> = [];

          // Prefer explicitly requested berths first using FOR UPDATE SKIP LOCKED
          if (input.selectedBerths.length > 0) {
            const prefRes = await client.query<{
              id: number;
              coach: string;
              berth_number: number;
              berth_type: string;
              price: string | number;
            }>(
              `SELECT id, coach, berth_number, berth_type, price
               FROM seat_inventory
               WHERE train_id = $1
                 AND journey_date = $2::date
                 AND class_code = $3
                 AND status = 'AVAILABLE'
                 AND berth_number = ANY($4::int[])
               ORDER BY berth_number ASC
               LIMIT $5
               FOR UPDATE SKIP LOCKED`,
              [trainId, journeyDate, classCode, input.selectedBerths, input.passengers.length]
            );
            lockedSeats.push(...prefRes.rows);
          }

          const remainingCount = input.passengers.length - lockedSeats.length;
          if (remainingCount > 0) {
            const excludeIds = lockedSeats.map((s) => s.id);
            const fallbackRes = await client.query<{
              id: number;
              coach: string;
              berth_number: number;
              berth_type: string;
              price: string | number;
            }>(
              `SELECT id, coach, berth_number, berth_type, price
               FROM seat_inventory
               WHERE train_id = $1
                 AND journey_date = $2::date
                 AND class_code = $3
                 AND status = 'AVAILABLE'
                 AND ($4::int[] IS NULL OR NOT (id = ANY($4::int[])))
               ORDER BY id ASC
               LIMIT $5
               FOR UPDATE SKIP LOCKED`,
              [
                trainId,
                journeyDate,
                classCode,
                excludeIds.length > 0 ? excludeIds : null,
                remainingCount,
              ]
            );
            lockedSeats.push(...fallbackRes.rows);
          }

          if (lockedSeats.length > 0) {
            await client.query(
              `UPDATE seat_inventory
               SET status = 'LOCKED',
                   locked_by_user_id = $1,
                   lock_token = $2,
                   lock_expires_at = $3,
                   booking_id = $4,
                   updated_at = NOW()
               WHERE id = ANY($5::int[])`,
              [userId, lockToken, lockExpiresAtDate, bookingId, lockedSeats.map((s) => s.id)]
            );
          }

          await client.query(
            `INSERT INTO bookings
             (id, pnr, user_id, train_id, journey_date, from_station, to_station, class_code, quota,
              booking_status, payment_status, total_fare, insurance_opted, lock_token, lock_expires_at)
             VALUES ($1, $2, $3, $4, $5::date, $6, $7, $8, $9, 'PENDING_LOCK', 'PENDING', $10, $11, $12, $13)`,
            [
              bookingId,
              pnr,
              userId,
              trainId,
              journeyDate,
              fromStation,
              toStation,
              classCode,
              quotaCode,
              fareBreakdown.totalAmount,
              insuranceOpted,
              lockToken,
              lockExpiresAtDate,
            ]
          );

          for (let i = 0; i < input.passengers.length; i++) {
            const pax = input.passengers[i];
            const seat = lockedSeats[i];
            const paxId = `bp_${crypto.randomUUID().slice(0, 10)}`;
            const perPaxFare = Number((fareBreakdown.totalAmount / input.passengers.length).toFixed(2));

            if (seat) {
              await client.query(
                `INSERT INTO booking_passengers
                 (id, booking_id, name, age, gender, berth_preference, booking_status, current_status,
                  seat_inventory_id, coach, berth_number, berth_type, fare)
                 VALUES ($1, $2, $3, $4, $5, $6, 'CNF', 'CNF', $7, $8, $9, $10, $11)`,
                [
                  paxId,
                  bookingId,
                  pax.name,
                  pax.age,
                  pax.gender,
                  pax.berthPreference,
                  seat.id,
                  seat.coach,
                  seat.berth_number,
                  seat.berth_type,
                  perPaxFare,
                ]
              );
              allocatedPassengers.push({
                id: paxId,
                bookingId,
                name: pax.name,
                age: pax.age,
                gender: pax.gender,
                berthPreference: pax.berthPreference,
                bookingStatus: 'CNF',
                currentStatus: 'CNF',
                wlNumber: null,
                racNumber: null,
                coach: seat.coach,
                berthNumber: seat.berth_number,
                berthType: seat.berth_type,
                fare: perPaxFare,
              });
            } else {
              // Allocate immutable FIFO waitlist number
              await client.query(
                `INSERT INTO waitlist_counters (train_id, journey_date, class_code, quota, next_wl_number, next_rac_number)
                 VALUES ($1, $2::date, $3, $4, 1, 1)
                 ON CONFLICT (train_id, journey_date, class_code, quota) DO NOTHING`,
                [trainId, journeyDate, classCode, quotaCode]
              );
              const wlRes = await client.query<{ assigned_wl: number }>(
                `UPDATE waitlist_counters
                 SET next_wl_number = next_wl_number + 1
                 WHERE train_id = $1 AND journey_date = $2::date AND class_code = $3 AND quota = $4
                 RETURNING next_wl_number - 1 AS assigned_wl`,
                [trainId, journeyDate, classCode, quotaCode]
              );
              const wlNumber = wlRes.rows[0]?.assigned_wl ?? 1;
              await client.query(
                `INSERT INTO booking_passengers
                 (id, booking_id, name, age, gender, berth_preference, booking_status, current_status, wl_number, fare)
                 VALUES ($1, $2, $3, $4, $5, $6, 'WL', 'WL', $7, $8)`,
                [paxId, bookingId, pax.name, pax.age, pax.gender, pax.berthPreference, wlNumber, perPaxFare]
              );
              allocatedPassengers.push({
                id: paxId,
                bookingId,
                name: pax.name,
                age: pax.age,
                gender: pax.gender,
                berthPreference: pax.berthPreference,
                bookingStatus: 'WL',
                currentStatus: 'WL',
                wlNumber,
                racNumber: null,
                coach: null,
                berthNumber: null,
                berthType: null,
                fare: perPaxFare,
              });
            }
          }

          await client.query('COMMIT');
          usedPostgres = true;
        } else {
          await client.query('ROLLBACK');
        }
      } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        console.warn('Postgres lock fallback to memory:', err);
      } finally {
        client.release();
      }
    }
  }

  // 5. Mirror / fallback into in-memory state so UI & Telemetry Drawer always reflect live state
  const state = getMemoryState();
  if (!usedPostgres) {
    const lockedMemorySeats: BaySeatState[] = [];

    // First lock requested berths (SKIP LOCKED semantics: skip BOOKED or LOCKED)
    for (const requestedBerth of input.selectedBerths) {
      if (lockedMemorySeats.length >= input.passengers.length) break;
      const seat = state.baySeats.find(
        (s) => s.berthNumber === requestedBerth && s.status === 'AVAILABLE'
      );
      if (seat) {
        lockedMemorySeats.push(seat);
      }
    }

    // Fill any remaining passengers from other AVAILABLE berths
    for (const seat of state.baySeats) {
      if (lockedMemorySeats.length >= input.passengers.length) break;
      if (seat.status === 'AVAILABLE' && !lockedMemorySeats.includes(seat)) {
        lockedMemorySeats.push(seat);
      }
    }

    for (let i = 0; i < input.passengers.length; i++) {
      const pax = input.passengers[i];
      const seat = lockedMemorySeats[i];
      const paxId = `bp_${crypto.randomUUID().slice(0, 10)}`;
      const perPaxFare = Number((fareBreakdown.totalAmount / input.passengers.length).toFixed(2));

      if (seat) {
        seat.status = 'LOCKED';
        seat.lockedByUserId = userId;
        seat.lockToken = lockToken;
        seat.lockExpiresAt = lockExpiresAt;
        seat.bookingId = bookingId;
        seat.assignedPassenger = pax.name;

        allocatedPassengers.push({
          id: paxId,
          bookingId,
          name: pax.name,
          age: pax.age,
          gender: pax.gender,
          berthPreference: pax.berthPreference,
          bookingStatus: 'CNF',
          currentStatus: 'CNF',
          wlNumber: null,
          racNumber: null,
          coach: seat.coach,
          berthNumber: seat.berthNumber,
          berthType: seat.berthType,
          fare: perPaxFare,
        });
      } else {
        const wlNumber = state.nextWlNumber++;
        allocatedPassengers.push({
          id: paxId,
          bookingId,
          name: pax.name,
          age: pax.age,
          gender: pax.gender,
          berthPreference: pax.berthPreference,
          bookingStatus: 'WL',
          currentStatus: 'WL',
          wlNumber,
          racNumber: null,
          coach: null,
          berthNumber: null,
          berthType: null,
          fare: perPaxFare,
        });
      }
    }
  }

  const bookingRecord: BookingRecord = {
    id: bookingId,
    pnr,
    userId,
    trainNumber,
    trainName,
    journeyDate,
    fromStation,
    toStation,
    classCode,
    quota: quotaCode,
    bookingStatus: 'PENDING_LOCK',
    paymentStatus: 'PENDING',
    totalFare: fareBreakdown.totalAmount,
    insuranceOpted,
    autoUpgrade: input.autoUpgrade ?? true,
    lowerBerthOnly: input.lowerBerthOnly ?? false,
    mobile: input.mobile || '+91 98765 43210',
    email: input.email || 'rohan.k@email.com',
    lockToken,
    lockExpiresAt,
    createdAt: new Date().toISOString(),
    passengers: allocatedPassengers,
  };
  state.bookings.set(bookingId, bookingRecord);

  const lockedSeatLabels = allocatedPassengers
    .map((p) => (p.coach && p.berthNumber ? `${p.coach}-${p.berthNumber} (${p.berthType})` : `WL #${p.wlNumber}`))
    .join(', ');

  appendLog(
    'REDIS',
    'SET_NX_EX_480',
    `Acquired checkout gate ${redisLockKey} -> ${lockToken} (TTL 480s).`,
    'success'
  );
  appendLog(
    'POSTGRES',
    'FOR_UPDATE_SKIP_LOCKED',
    `Held [${lockedSeatLabels}] for PNR ${pnr} until ${lockExpiresAtDate.toLocaleTimeString('en-IN')}.`,
    'success'
  );

  const result: LockBookingResult = {
    ok: true,
    statusCode: 200,
    bookingId,
    pnr,
    lockToken,
    lockExpiresAt,
    ttlSeconds: LOCK_TTL_SECONDS,
    bookingStatus: 'PENDING_LOCK',
    passengers: allocatedPassengers,
    fareBreakdown,
    backendMode: usedPostgres && process.env.REDIS_URL ? 'postgres+redis' : 'memory-fallback',
  };

  await cacheSet(idempCacheKey, JSON.stringify(result), LOCK_TTL_SECONDS);

  return {
    ...result,
    telemetry: await getTatkalTelemetrySnapshot(userId, trainNumber, journeyDate),
  };
}

export async function processPaymentWebhook(params: {
  rawBody: string;
  signatureHeader: string | null;
  payload: WebhookInputPayload;
}): Promise<WebhookResult> {
  const { rawBody, signatureHeader, payload } = params;
  const signatureValid = verifyWebhookSignature(rawBody, signatureHeader);

  if (!signatureValid) {
    appendLog(
      'WEBHOOK',
      'HMAC_REJECTED',
      `Invalid HMAC-SHA256 signature for event_id=${payload.eventId}. Rejected 401.`,
      'error'
    );
    return {
      ok: false,
      statusCode: 401,
      error: 'Invalid webhook HMAC signature.',
    };
  }

  const state = getMemoryState();
  const pool = getDbPool();

  // Check Postgres webhook_events deduplication first if DB is live
  if (pool) {
    const client = await pool.connect().catch(() => null);
    if (client) {
      try {
        await client.query('BEGIN');

        const existingRes = await client.query<{
          event_id: string;
          processing_status: WebhookEventRecord['processingStatus'];
          booking_id: string | null;
        }>(`SELECT event_id, processing_status, booking_id FROM webhook_events WHERE event_id = $1`, [
          payload.eventId,
        ]);

        if (existingRes.rows[0]) {
          await client.query('COMMIT');
          const bkgRes = existingRes.rows[0].booking_id
            ? await pool.query<{ pnr: string }>(`SELECT pnr FROM bookings WHERE id = $1`, [
                existingRes.rows[0].booking_id,
              ])
            : { rows: [] };
          return {
            ok: true,
            statusCode: 200,
            deduplicated: true,
            bookingId: existingRes.rows[0].booking_id ?? payload.bookingId,
            pnr: bkgRes.rows[0]?.pnr,
            processingStatus: existingRes.rows[0].processing_status,
            message: `Duplicate webhook ${payload.eventId} safely deduplicated.`,
            telemetry: await getTatkalTelemetrySnapshot(),
          };
        }

        const bkgRes = await client.query<{
          id: string;
          pnr: string;
          user_id: string;
          train_id: string;
          journey_date: Date;
          lock_token: string | null;
          lock_expires_at: Date | null;
          booking_status: string;
        }>(
          `SELECT id, pnr, user_id, train_id, journey_date, lock_token, lock_expires_at, booking_status
           FROM bookings
           WHERE id = $1
           FOR UPDATE`,
          [payload.bookingId]
        );

        const bkg = bkgRes.rows[0];
        if (bkg) {
          const isExpired =
            !bkg.lock_expires_at ||
            new Date(bkg.lock_expires_at).getTime() + GRACE_BUFFER_SECONDS * 1000 < Date.now() ||
            bkg.booking_status === 'EXPIRED';

          if (payload.eventType === 'payment.captured' && !isExpired) {
            await client.query(
              `UPDATE bookings
               SET booking_status = 'CONFIRMED',
                   payment_status = 'PAID',
                   payment_intent_id = $2,
                   updated_at = NOW()
               WHERE id = $1`,
              [bkg.id, payload.paymentIntentId ?? `upi_${Date.now()}`]
            );
            await client.query(
              `UPDATE seat_inventory
               SET status = 'BOOKED',
                   lock_expires_at = NULL,
                   updated_at = NOW()
               WHERE booking_id = $1`,
              [bkg.id]
            );
            await client.query(
              `INSERT INTO webhook_events
               (event_id, provider, event_type, payload, signature_valid, processing_status, booking_id, processed_at)
               VALUES ($1, $2, $3, $4::jsonb, true, 'PROCESSED', $5, NOW())`,
              [
                payload.eventId,
                payload.provider ?? 'upi_gateway',
                payload.eventType,
                rawBody,
                bkg.id,
              ]
            );
            await client.query('COMMIT');
          } else {
            await client.query(
              `UPDATE bookings
               SET booking_status = 'REFUND_INITIATED',
                   payment_status = 'REFUND_INITIATED',
                   payment_intent_id = $2,
                   updated_at = NOW()
               WHERE id = $1`,
              [bkg.id, payload.paymentIntentId ?? `upi_${Date.now()}`]
            );
            await client.query(
              `UPDATE seat_inventory
               SET status = 'AVAILABLE',
                   locked_by_user_id = NULL,
                   lock_token = NULL,
                   lock_expires_at = NULL,
                   booking_id = NULL,
                   updated_at = NOW()
               WHERE booking_id = $1 AND status = 'LOCKED'`,
              [bkg.id]
            );
            await client.query(
              `INSERT INTO webhook_events
               (event_id, provider, event_type, payload, signature_valid, processing_status, booking_id, processed_at)
               VALUES ($1, $2, $3, $4::jsonb, true, 'REFUND_TRIGGERED', $5, NOW())`,
              [
                payload.eventId,
                payload.provider ?? 'upi_gateway',
                payload.eventType,
                rawBody,
                bkg.id,
              ]
            );
            await client.query('COMMIT');
          }
        } else {
          await client.query('ROLLBACK');
        }
      } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        console.warn('Webhook PG warning (continuing memory store):', err);
      } finally {
        client.release();
      }
    }
  }

  // In-memory deduplication & state update
  const existingEvent = state.webhookEvents.get(payload.eventId);
  if (existingEvent) {
    appendLog(
      'WEBHOOK',
      'WEBHOOK_DEDUP',
      `Duplicate event_id=${payload.eventId} skipped idempotently (${existingEvent.processingStatus}).`,
      'info'
    );
    return {
      ok: true,
      statusCode: 200,
      deduplicated: true,
      bookingId: existingEvent.bookingId ?? payload.bookingId,
      pnr: existingEvent.pnr ?? undefined,
      processingStatus: existingEvent.processingStatus,
      outcome: existingEvent.processingStatus === 'REFUND_TRIGGERED' ? 'REFUND_INITIATED' : 'CONFIRMED',
      message: `Duplicate webhook event ${payload.eventId} deduplicated cleanly.`,
      telemetry: await getTatkalTelemetrySnapshot(),
    };
  }

  const booking = state.bookings.get(payload.bookingId);
  if (!booking) {
    return {
      ok: false,
      statusCode: 404,
      error: `Booking ${payload.bookingId} not found.`,
    };
  }

  const now = Date.now();
  const expired =
    booking.bookingStatus === 'EXPIRED' ||
    !booking.lockExpiresAt ||
    new Date(booking.lockExpiresAt).getTime() + GRACE_BUFFER_SECONDS * 1000 < now;

  const redisLockKey = `tatkal:checkout_lock:${booking.userId}:${booking.trainNumber}:${booking.journeyDate}`;
  await releaseLockIfMatch(redisLockKey, booking.lockToken ?? undefined);

  if (payload.eventType === 'payment.captured' && !expired) {
    booking.bookingStatus = 'CONFIRMED';
    booking.paymentStatus = 'PAID';
    for (const seat of state.baySeats) {
      if (seat.bookingId === booking.id && seat.status === 'LOCKED') {
        seat.status = 'BOOKED';
        seat.lockExpiresAt = null;
      }
    }

    const eventRec: WebhookEventRecord = {
      eventId: payload.eventId,
      provider: payload.provider ?? 'upi_gateway',
      eventType: payload.eventType,
      signatureValid: true,
      processingStatus: 'PROCESSED',
      bookingId: booking.id,
      pnr: booking.pnr,
      processedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      note: `Confirmed 10-digit PNR ${booking.pnr}`,
    };
    state.webhookEvents.set(payload.eventId, eventRec);

    appendLog(
      'WEBHOOK',
      'PNR_CONFIRMED',
      `Verified HMAC for ${payload.eventId}. Confirmed PNR ${booking.pnr} & committed berths to BOOKED.`,
      'success'
    );

    return {
      ok: true,
      statusCode: 200,
      deduplicated: false,
      outcome: 'CONFIRMED',
      pnr: booking.pnr,
      bookingId: booking.id,
      processingStatus: 'PROCESSED',
      message: `Payment verified. PNR ${booking.pnr} confirmed.`,
      telemetry: await getTatkalTelemetrySnapshot(booking.userId, booking.trainNumber, booking.journeyDate),
    };
  }

  // Lock expired before payment capture -> trigger automatic idempotent refund
  booking.bookingStatus = 'REFUND_INITIATED';
  booking.paymentStatus = 'REFUND_INITIATED';
  for (const seat of state.baySeats) {
    if (seat.bookingId === booking.id && seat.status === 'LOCKED') {
      seat.status = 'AVAILABLE';
      seat.lockedByUserId = null;
      seat.lockToken = null;
      seat.lockExpiresAt = null;
      seat.bookingId = null;
      seat.assignedPassenger = null;
    }
  }

  const refundEvent: WebhookEventRecord = {
    eventId: payload.eventId,
    provider: payload.provider ?? 'upi_gateway',
    eventType: payload.eventType,
    signatureValid: true,
    processingStatus: 'REFUND_TRIGGERED',
    bookingId: booking.id,
    pnr: booking.pnr,
    processedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    note: 'Lock expired before capture — auto-refund initiated',
  };
  state.webhookEvents.set(payload.eventId, refundEvent);

  appendLog(
    'WEBHOOK',
    'AUTO_REFUND_TRIGGERED',
    `Lock expired before UPI capture on ${booking.id}. Set status=REFUND_INITIATED & released berths.`,
    'warning'
  );

  return {
    ok: true,
    statusCode: 200,
    deduplicated: false,
    outcome: 'REFUND_INITIATED',
    pnr: booking.pnr,
    bookingId: booking.id,
    processingStatus: 'REFUND_TRIGGERED',
    message: 'Seat lock expired before capture. Automatic idempotent refund initiated.',
    telemetry: await getTatkalTelemetrySnapshot(booking.userId, booking.trainNumber, booking.journeyDate),
  };
}

export async function cancelPassengerWithFifoPromotion(
  passengerId: string
): Promise<CancelPassengerResult> {
  const pool = getDbPool();
  let dbCancelled: BookingPassengerRecord | null = null;
  let dbFreedBerth: { coach: string; berthNumber: number; berthType: string } | null = null;
  let dbPromoted: (BookingPassengerRecord & { pnr: string }) | null = null;

  if (pool) {
    const client = await pool.connect().catch(() => null);
    if (client) {
      try {
        await client.query('BEGIN');

        const paxRes = await client.query<{
          id: string;
          booking_id: string;
          name: string;
          age: number;
          gender: 'M' | 'F' | 'O';
          berth_preference: string;
          booking_status: 'CNF' | 'RAC' | 'WL';
          current_status: 'CNF' | 'RAC' | 'WL' | 'CAN';
          wl_number: number | null;
          rac_number: number | null;
          seat_inventory_id: number | null;
          coach: string | null;
          berth_number: number | null;
          berth_type: string | null;
          fare: string | number;
          train_id: string;
          journey_date: Date;
          class_code: string;
        }>(
          `SELECT bp.*, b.train_id, b.journey_date, b.class_code
           FROM booking_passengers bp
           JOIN bookings b ON b.id = bp.booking_id
           WHERE bp.id = $1
           FOR UPDATE OF bp`,
          [passengerId]
        );

        const target = paxRes.rows[0];
        if (target && target.current_status !== 'CAN') {
          await client.query(
            `UPDATE booking_passengers
             SET current_status = 'CAN', cancelled_at = NOW()
             WHERE id = $1`,
            [passengerId]
          );

          dbCancelled = {
            id: target.id,
            bookingId: target.booking_id,
            name: target.name,
            age: target.age,
            gender: target.gender,
            berthPreference: target.berth_preference,
            bookingStatus: target.booking_status,
            currentStatus: 'CAN',
            wlNumber: target.wl_number,
            racNumber: target.rac_number,
            coach: target.coach,
            berthNumber: target.berth_number,
            berthType: target.berth_type,
            fare: Number(target.fare),
            cancelledAt: new Date().toISOString(),
          };

          if (target.seat_inventory_id && target.coach && target.berth_number && target.berth_type) {
            dbFreedBerth = {
              coach: target.coach,
              berthNumber: target.berth_number,
              berthType: target.berth_type,
            };

            const nextWlRes = await client.query<{
              id: string;
              booking_id: string;
              pnr: string;
              name: string;
              age: number;
              gender: 'M' | 'F' | 'O';
              berth_preference: string;
              booking_status: 'CNF' | 'RAC' | 'WL';
              wl_number: number;
              fare: string | number;
            }>(
              `SELECT bp.id, bp.booking_id, b.pnr, bp.name, bp.age, bp.gender,
                      bp.berth_preference, bp.booking_status, bp.wl_number, bp.fare
               FROM booking_passengers bp
               JOIN bookings b ON b.id = bp.booking_id
               WHERE b.train_id = $1
                 AND b.journey_date = $2
                 AND b.class_code = $3
                 AND bp.current_status = 'WL'
               ORDER BY bp.wl_number ASC
               LIMIT 1
               FOR UPDATE OF bp SKIP LOCKED`,
              [target.train_id, target.journey_date, target.class_code]
            );

            const wlCandidate = nextWlRes.rows[0];
            if (wlCandidate) {
              await client.query(
                `UPDATE booking_passengers
                 SET current_status = 'CNF',
                     seat_inventory_id = $2,
                     coach = $3,
                     berth_number = $4,
                     berth_type = $5
                 WHERE id = $1`,
                [
                  wlCandidate.id,
                  target.seat_inventory_id,
                  target.coach,
                  target.berth_number,
                  target.berth_type,
                ]
              );
              await client.query(
                `UPDATE seat_inventory
                 SET status = 'BOOKED',
                     booking_id = $2,
                     updated_at = NOW()
                 WHERE id = $1`,
                [target.seat_inventory_id, wlCandidate.booking_id]
              );

              dbPromoted = {
                id: wlCandidate.id,
                bookingId: wlCandidate.booking_id,
                pnr: wlCandidate.pnr,
                name: wlCandidate.name,
                age: wlCandidate.age,
                gender: wlCandidate.gender,
                berthPreference: wlCandidate.berth_preference,
                bookingStatus: wlCandidate.booking_status,
                currentStatus: 'CNF',
                wlNumber: wlCandidate.wl_number,
                racNumber: null,
                coach: target.coach,
                berthNumber: target.berth_number,
                berthType: target.berth_type,
                fare: Number(wlCandidate.fare),
              };
            } else {
              await client.query(
                `UPDATE seat_inventory
                 SET status = 'AVAILABLE',
                     locked_by_user_id = NULL,
                     lock_token = NULL,
                     lock_expires_at = NULL,
                     booking_id = NULL,
                     updated_at = NOW()
                 WHERE id = $1`,
                [target.seat_inventory_id]
              );
            }
          }
        }
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        console.warn('Cancel PG warning (falling back to memory):', err);
      } finally {
        client.release();
      }
    }
  }

  // Mirror / execute in memory state
  const state = getMemoryState();
  let foundBooking: BookingRecord | null = null;
  let targetPax: BookingPassengerRecord | null = null;

  for (const bkg of state.bookings.values()) {
    const match = bkg.passengers.find((p) => p.id === passengerId);
    if (match) {
      foundBooking = bkg;
      targetPax = match;
      break;
    }
  }

  if (!targetPax || !foundBooking) {
    if (dbCancelled) {
      return {
        ok: true,
        statusCode: 200,
        cancelledPassenger: dbCancelled,
        freedBerth: dbFreedBerth,
        promotedPassenger: dbPromoted,
        telemetry: await getTatkalTelemetrySnapshot(),
      };
    }
    return { ok: false, statusCode: 404, error: `Passenger ${passengerId} not found.` };
  }

  if (targetPax.currentStatus === 'CAN') {
    return {
      ok: false,
      statusCode: 409,
      error: `Passenger ${targetPax.name} is already cancelled.`,
      telemetry: await getTatkalTelemetrySnapshot(),
    };
  }

  targetPax.currentStatus = 'CAN';
  targetPax.cancelledAt = new Date().toISOString();

  let freedBerth: { coach: string; berthNumber: number; berthType: string } | null = null;
  let promotedPassenger: (BookingPassengerRecord & { pnr: string }) | null = null;

  if (targetPax.coach && targetPax.berthNumber && targetPax.berthType) {
    freedBerth = {
      coach: targetPax.coach,
      berthNumber: targetPax.berthNumber,
      berthType: targetPax.berthType,
    };

    // FIFO promotion: lowest active wlNumber across bookings
    let lowestWlCandidate: { pax: BookingPassengerRecord; bkg: BookingRecord } | null = null;
    for (const bkg of state.bookings.values()) {
      for (const p of bkg.passengers) {
        if (p.currentStatus === 'WL' && p.wlNumber !== null) {
          if (
            !lowestWlCandidate ||
            p.wlNumber < (lowestWlCandidate.pax.wlNumber ?? Number.MAX_SAFE_INTEGER)
          ) {
            lowestWlCandidate = { pax: p, bkg };
          }
        }
      }
    }

    const seat = state.baySeats.find(
      (s) => s.coach === targetPax.coach && s.berthNumber === targetPax.berthNumber
    );

    if (lowestWlCandidate) {
      lowestWlCandidate.pax.currentStatus = 'CNF';
      lowestWlCandidate.pax.coach = targetPax.coach;
      lowestWlCandidate.pax.berthNumber = targetPax.berthNumber;
      lowestWlCandidate.pax.berthType = targetPax.berthType;

      if (seat) {
        seat.status = 'BOOKED';
        seat.bookingId = lowestWlCandidate.bkg.id;
        seat.assignedPassenger = lowestWlCandidate.pax.name;
      }

      promotedPassenger = {
        ...lowestWlCandidate.pax,
        pnr: lowestWlCandidate.bkg.pnr,
      };

      appendLog(
        'FIFO_WL',
        'FIFO_AUTO_PROMOTION',
        `Cancelled ${targetPax.name} (${freedBerth.coach}-${freedBerth.berthNumber}). Promoted WL #${lowestWlCandidate.pax.wlNumber} ${lowestWlCandidate.pax.name} -> CNF ${freedBerth.coach}-${freedBerth.berthNumber}!`,
        'success'
      );
    } else {
      if (seat) {
        seat.status = 'AVAILABLE';
        seat.lockedByUserId = null;
        seat.lockToken = null;
        seat.lockExpiresAt = null;
        seat.bookingId = null;
        seat.assignedPassenger = null;
      }
      appendLog(
        'FIFO_WL',
        'BERTH_RELEASED',
        `Cancelled ${targetPax.name}; no active WL in queue, released ${freedBerth.coach}-${freedBerth.berthNumber} to AVAILABLE.`,
        'info'
      );
    }
  }

  return {
    ok: true,
    statusCode: 200,
    cancelledPassenger: { ...targetPax },
    freedBerth,
    promotedPassenger: dbPromoted ?? promotedPassenger,
    telemetry: await getTatkalTelemetrySnapshot(
      foundBooking.userId,
      foundBooking.trainNumber,
      foundBooking.journeyDate
    ),
  };
}

export async function expireBookingLockForDemo(bookingId: string): Promise<TatkalTelemetrySnapshot> {
  const state = getMemoryState();
  const booking = state.bookings.get(bookingId);
  const pastIso = new Date(Date.now() - (GRACE_BUFFER_SECONDS + 15) * 1000).toISOString();

  if (booking) {
    booking.lockExpiresAt = pastIso;
    booking.bookingStatus = 'EXPIRED';
    for (const seat of state.baySeats) {
      if (seat.bookingId === bookingId && seat.status === 'LOCKED') {
        seat.lockExpiresAt = pastIso;
      }
    }
    const redisLockKey = `tatkal:checkout_lock:${booking.userId}:${booking.trainNumber}:${booking.journeyDate}`;
    await releaseLockIfMatch(redisLockKey, booking.lockToken ?? undefined);
    appendLog(
      'POSTGRES',
      'LOCK_FORCE_EXPIRED',
      `Simulated 8-min Tatkal lock expiry on booking ${bookingId} (+30s grace elapsed).`,
      'warning'
    );
  }

  return getTatkalTelemetrySnapshot();
}

export async function resetBayDemoState(): Promise<TatkalTelemetrySnapshot> {
  const state = getMemoryState();
  for (const bkg of state.bookings.values()) {
    if (bkg.lockToken) {
      const key = `tatkal:checkout_lock:${bkg.userId}:${bkg.trainNumber}:${bkg.journeyDate}`;
      await releaseLockIfMatch(key, bkg.lockToken);
    }
  }
  globalForTatkal.__irctcTatkalEngineState = createInitialState();
  appendLog('REDIS', 'STATE_RESET', 'Reset Coach B4 Bay 4 & FIFO WL queue to clean initial state.', 'info');
  return getTatkalTelemetrySnapshot();
}

export interface TatkalAuditSummary {
  totalBookings: number;
  confirmedBookings: number;
  allocatedBerths: number;
  duplicateBerths: number;
  duplicateBerthKeys: string[];
  confirmedPassengerIds: string[];
  waitlistCount: number;
  cancelledCount: number;
  webhookEventsCount: number;
}

export async function getTatkalAuditSummary(): Promise<TatkalAuditSummary> {
  const state = getMemoryState();
  const seenBerths = new Map<string, number>();
  const confirmedPassengerIds: string[] = [];
  let confirmedBookings = 0;
  let allocatedBerths = 0;
  let waitlistCount = 0;
  let cancelledCount = 0;

  for (const bkg of state.bookings.values()) {
    if (bkg.bookingStatus === 'CONFIRMED') {
      confirmedBookings++;
    }
    for (const pax of bkg.passengers) {
      if (pax.currentStatus === 'CAN') {
        cancelledCount++;
        continue;
      }
      if (pax.currentStatus === 'WL') {
        waitlistCount++;
        continue;
      }
      if (pax.currentStatus === 'CNF' && pax.coach && pax.berthNumber !== null) {
        allocatedBerths++;
        const berthKey = `${pax.coach}-${pax.berthNumber}`;
        seenBerths.set(berthKey, (seenBerths.get(berthKey) ?? 0) + 1);
        if (bkg.bookingStatus === 'CONFIRMED') {
          confirmedPassengerIds.push(pax.id);
        }
      }
    }
  }

  const duplicateBerthKeys: string[] = [];
  for (const [key, count] of seenBerths.entries()) {
    if (count > 1) {
      duplicateBerthKeys.push(key);
    }
  }

  return {
    totalBookings: state.bookings.size,
    confirmedBookings,
    allocatedBerths,
    duplicateBerths: duplicateBerthKeys.length,
    duplicateBerthKeys,
    confirmedPassengerIds,
    waitlistCount,
    cancelledCount,
    webhookEventsCount: state.webhookEvents.size,
  };
}
