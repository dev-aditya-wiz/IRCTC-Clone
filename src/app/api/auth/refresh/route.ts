import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { REFRESH_COOKIE_NAME } from '@/lib/auth/tokens';
import { rotateRefreshSession } from '@/lib/auth/session';

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const rawRefresh = cookieStore.get(REFRESH_COOKIE_NAME)?.value;

  if (!rawRefresh) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }

  const rotated = await rotateRefreshSession(rawRefresh, {
    userAgent: req.headers.get('user-agent') ?? undefined,
    ipAddress: req.headers.get('x-forwarded-for') ?? undefined,
  });

  if (!rotated) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    rotated: true,
    user: rotated.user,
  });
}
