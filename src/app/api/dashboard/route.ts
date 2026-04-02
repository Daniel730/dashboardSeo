import { NextRequest, NextResponse } from 'next/server';
import { aggregateTrafficData } from '@/services/traffic';
import { getDemoUserId } from '@/lib/demo';

export async function GET(_req: NextRequest) {
  try {
    const userId = await getDemoUserId();
    if (!userId) {
      return NextResponse.json(
        { error: 'SETUP_REQUIRED', message: 'Run npm run db:seed to initialise demo data.' },
        { status: 503 }
      );
    }

    const data = await aggregateTrafficData(userId);
    return NextResponse.json(data);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load dashboard';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
