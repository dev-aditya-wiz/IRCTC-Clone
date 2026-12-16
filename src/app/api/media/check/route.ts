import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';

const ALLOWED_VIDEOS = new Set(['hero-train.mp4', 'lounge-hero.mp4']);

export async function GET(req: NextRequest) {
  const file = req.nextUrl.searchParams.get('file') ?? '';
  if (!ALLOWED_VIDEOS.has(file)) {
    return NextResponse.json({ exists: false });
  }

  const videoPath = path.join(process.cwd(), 'public', 'videos', file);
  const exists = fs.existsSync(videoPath);
  return NextResponse.json({ exists });
}
