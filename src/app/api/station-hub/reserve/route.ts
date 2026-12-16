import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getDbPool, queryDb } from '@/lib/db';
import {
  STATION_HUB_SERVICES,
  calculateStationHubFare,
  getServiceById,
  getStationMeta,
  type StationCode,
  type StationHubBookingRecord,
} from '@/lib/station-hub-data';

const ReserveSchema = z.object({
  pnr: z
    .string()
    .trim()
    .transform((v) => v.replace(/[-\s]/g, ''))
    .refine((v) => /^\d{10}$/.test(v), {
      message: 'Please enter a valid 10-digit Indian Railways PNR number.',
    }),
  serviceId: z.string().trim().min(1, 'Service selection is required.'),
  stationCode: z.enum(['NDLS', 'MMCT', 'AGC', 'ST']),
  durationHours: z.number().int().min(2).max(48),
  guestsCount: z.number().int().min(1).max(8),
  checkInTime: z.string().trim().min(1).max(80).default('Today, 02:30 PM'),
  passengerName: z.string().trim().max(120).optional().default('Verified PNR Guest'),
  specialNote: z.string().trim().max(240).optional(),
});

// Process-wide in-memory fallback store so bookings persist across requests in dev/demo mode
declare global {
  var __irctcStationHubBookings: StationHubBookingRecord[] | undefined;
}

function getMemoryBookings(): StationHubBookingRecord[] {
  if (!globalThis.__irctcStationHubBookings) {
    globalThis.__irctcStationHubBookings = [];
  }
  return globalThis.__irctcStationHubBookings;
}

function generateVoucherCode(stationCode: StationCode): string {
  const token = crypto.randomBytes(2).toString('hex').toUpperCase();
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `HUB-${stationCode}-${token}${digits}`;
}

interface DbBookingRow {
  id: string;
  service_id: string;
  pnr: string;
  station_code: string;
  duration_hours: number;
  guests_count: number;
  total_fare: string | number;
  booking_status: string;
  access_code: string;
  created_at: string;
  service_title: string | null;
  category: string | null;
}

export async function GET(request: NextRequest) {
  const stationParam = (request.nextUrl.searchParams.get('station') || 'NDLS')
    .trim()
    .toUpperCase();
  const pnrParam = (request.nextUrl.searchParams.get('pnr') || '')
    .trim()
    .replace(/[-\s]/g, '');

  const station = getStationMeta(stationParam);
  const memoryBookings = getMemoryBookings();

  const pool = getDbPool();
  let dbBookings: StationHubBookingRecord[] = [];
  let source: 'postgres' | 'memory' = 'memory';

  if (pool) {
    try {
      const rows = await queryDb<DbBookingRow>(
        `SELECT b.id, b.service_id, b.pnr, b.station_code, b.duration_hours,
                b.guests_count, b.total_fare, b.booking_status, b.access_code,
                b.created_at, s.title AS service_title, s.category
         FROM station_hub_bookings b
         LEFT JOIN station_hub_services s ON s.id = b.service_id
         WHERE ($1 = '' OR b.pnr = $1)
         ORDER BY b.created_at DESC
         LIMIT 20`,
        [pnrParam]
      );
      if (rows.length > 0) {
        source = 'postgres';
        dbBookings = rows.map((row) => {
          const svc = getServiceById(row.service_id);
          const rowStation = getStationMeta(row.station_code);
          return {
            id: row.id,
            voucherCode: row.access_code,
            serviceId: row.service_id,
            serviceTitle: row.service_title || svc?.title || 'Station Hub Service',
            category:
              (row.category as StationHubBookingRecord['category']) ||
              svc?.category ||
              'LOUNGE',
            pnr: row.pnr,
            passengerName: 'Verified PNR Guest',
            stationCode: rowStation.code,
            stationName: rowStation.name,
            platformNote: svc?.platformByStation[rowStation.code] || rowStation.concourseNote,
            checkInTime: 'Scheduled Check-in',
            durationHours: Number(row.duration_hours),
            guestsCount: Number(row.guests_count),
            totalFare: Number(row.total_fare),
            status: 'CONFIRMED',
            persistence: 'postgres',
            createdAt: new Date(row.created_at).toISOString(),
          };
        });
      }
    } catch (err) {
      console.warn('Station Hub GET PG fallback:', err);
    }
  }

  const filteredMemory = pnrParam
    ? memoryBookings.filter((b) => b.pnr === pnrParam)
    : memoryBookings;

  const seenIds = new Set(dbBookings.map((b) => b.id));
  const combinedBookings = [
    ...dbBookings,
    ...filteredMemory.filter((b) => !seenIds.has(b.id)),
  ].slice(0, 20);

  return NextResponse.json({
    ok: true,
    station,
    services: STATION_HUB_SERVICES,
    bookings: combinedBookings,
    persistence: source,
  });
}

export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid JSON request payload.' },
      { status: 400 }
    );
  }

  const parsed = ReserveSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        ok: false,
        error: firstIssue?.message || 'Invalid reservation details.',
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const {
    pnr,
    serviceId,
    stationCode,
    durationHours,
    guestsCount,
    checkInTime,
    passengerName,
    specialNote,
  } = parsed.data;

  const service = getServiceById(serviceId);
  if (!service) {
    return NextResponse.json(
      { ok: false, error: `Unknown Station Hub service: ${serviceId}` },
      { status: 404 }
    );
  }

  const station = getStationMeta(stationCode);
  const totalFare = calculateStationHubFare(service, durationHours, guestsCount);
  const bookingId = `shb_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
  const voucherCode = generateVoucherCode(station.code);
  const createdAt = new Date().toISOString();

  let persistence: 'postgres' | 'memory' = 'memory';

  const pool = getDbPool();
  if (pool) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const svcRes = await client.query<{ id: string; available_units: number }>(
        `SELECT id, available_units
         FROM station_hub_services
         WHERE id = $1
         FOR UPDATE`,
        [service.id]
      );

      if (svcRes.rows.length > 0) {
        const availableUnits = Number(svcRes.rows[0].available_units);
        if (availableUnits <= 0) {
          await client.query('ROLLBACK');
          return NextResponse.json(
            {
              ok: false,
              error: `No units currently available for ${service.title} at ${station.name}.`,
            },
            { status: 409 }
          );
        }

        await client.query(
          `UPDATE station_hub_services
           SET available_units = GREATEST(0, available_units - 1)
           WHERE id = $1`,
          [service.id]
        );

        await client.query(
          `INSERT INTO station_hub_bookings
           (id, service_id, user_id, pnr, station_code, duration_hours, guests_count, total_fare, booking_status, access_code)
           VALUES ($1, $2, NULL, $3, $4, $5, $6, $7, 'CONFIRMED', $8)`,
          [
            bookingId,
            service.id,
            pnr,
            station.code,
            durationHours,
            guestsCount,
            totalFare,
            voucherCode,
          ]
        );

        await client.query('COMMIT');
        persistence = 'postgres';
      } else {
        await client.query('ROLLBACK');
      }
    } catch (err) {
      await client.query('ROLLBACK').catch(() => undefined);
      console.warn(
        'PostgreSQL Station Hub reservation warning (using in-memory fallback):',
        err
      );
      persistence = 'memory';
    } finally {
      client.release();
    }
  }

  const booking: StationHubBookingRecord = {
    id: bookingId,
    voucherCode,
    serviceId: service.id,
    serviceTitle: service.title,
    category: service.category,
    pnr,
    passengerName: passengerName.trim() || 'Verified PNR Guest',
    stationCode: station.code,
    stationName: station.name,
    platformNote: service.platformByStation[station.code],
    checkInTime,
    durationHours,
    guestsCount,
    totalFare,
    specialNote: specialNote || undefined,
    status: 'CONFIRMED',
    persistence,
    createdAt,
  };

  getMemoryBookings().unshift(booking);

  return NextResponse.json(
    {
      ok: true,
      booking,
      persistence,
      message: `${service.title} confirmed at ${station.name} (${station.code}). Voucher: ${voucherCode}`,
    },
    { status: 201 }
  );
}
