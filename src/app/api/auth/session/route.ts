import { NextResponse } from 'next/server';
import { getActiveSession } from '@/lib/auth/session';

export async function GET() {
  const { user, silentlyRefreshed } = await getActiveSession();
  return NextResponse.json({
    authenticated: Boolean(user),
    silentlyRefreshed,
    user,
  });
}
