import { NextRequest, NextResponse } from 'next/server';
import {
  expireBookingLockForDemo,
  getTatkalAuditSummary,
  getTatkalTelemetrySnapshot,
  resetBayDemoState,
  sweepExpiredLocks,
} from '@/lib/tatkal-engine';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  if (searchParams.get('audit') === '1') {
    const audit = await getTatkalAuditSummary();
    return NextResponse.json({ ok: true, audit });
  }
  const train = searchParams.get('train') ?? '12952';
  const date = searchParams.get('date') ?? '2026-12-10';
  const snapshot = await getTatkalTelemetrySnapshot('user_rohan_1', train, date);
  return NextResponse.json(snapshot);
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as {
    action?: 'sweep' | 'expire_lock' | 'reset';
    bookingId?: string;
  };

  if (body.action === 'expire_lock' && body.bookingId) {
    const telemetry = await expireBookingLockForDemo(body.bookingId);
    return NextResponse.json({ ok: true, telemetry });
  }
  if (body.action === 'reset') {
    const telemetry = await resetBayDemoState();
    return NextResponse.json({ ok: true, telemetry });
  }

  const sweptCount = await sweepExpiredLocks();
  const telemetry = await getTatkalTelemetrySnapshot();
  return NextResponse.json({ ok: true, sweptCount, telemetry });
}
