import { NextRequest, NextResponse } from 'next/server';
import { cancelPassengerWithFifoPromotion } from '@/lib/tatkal-engine';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!id || !id.trim()) {
    return NextResponse.json({ ok: false, error: 'Missing passenger id.' }, { status: 400 });
  }

  const result = await cancelPassengerWithFifoPromotion(id.trim());
  return NextResponse.json(result, { status: result.statusCode });
}
