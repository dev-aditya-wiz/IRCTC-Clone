import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getActiveSession } from '@/lib/auth/session';
import { getTatkalTelemetrySnapshot, lockTatkalBooking } from '@/lib/tatkal-engine';

const passengerSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1).max(120),
  age: z.number().int().min(1).max(120),
  gender: z.enum(['M', 'F', 'O']),
  berthPreference: z.string().min(1).max(60),
});

const lockRequestSchema = z.object({
  userId: z.string().optional(),
  trainNumber: z.string().min(1).max(12).default('12952'),
  trainName: z.string().optional(),
  journeyDate: z.string().min(4).max(20).default('2026-12-10'),
  fromStation: z.string().min(2).max(10).default('NDLS'),
  toStation: z.string().min(2).max(10).default('MMCT'),
  classCode: z.string().min(1).max(10).default('3A'),
  quota: z.string().min(1).max(30).default('Tatkal'),
  coach: z.string().optional(),
  passengers: z.array(passengerSchema).min(1).max(6),
  selectedBerths: z.array(z.number().int().min(1).max(72)).default([]),
  insuranceOpted: z.boolean().optional().default(false),
  autoUpgrade: z.boolean().optional().default(true),
  lowerBerthOnly: z.boolean().optional().default(false),
  mobile: z.string().optional(),
  email: z.string().optional(),
  idempotencyKey: z.string().min(4).max(120),
  replaceLockToken: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const trainNumber = searchParams.get('train') ?? '12952';
  const journeyDate = searchParams.get('date') ?? '2026-12-10';
  const session = await getActiveSession().catch(() => ({ user: null }));
  const snapshot = await getTatkalTelemetrySnapshot(
    session.user?.id ?? 'user_rohan_1',
    trainNumber,
    journeyDate
  );
  return NextResponse.json(snapshot);
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = lockRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: 'Validation failed.', issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const session = await getActiveSession().catch(() => ({ user: null }));
  const userId = parsed.data.userId ?? session.user?.id ?? 'user_rohan_1';

  const result = await lockTatkalBooking({
    ...parsed.data,
    userId,
    insuranceOpted: parsed.data.insuranceOpted === true, // Zero dark-pattern guarantee
  });

  return NextResponse.json(result, { status: result.statusCode });
}
