import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getDemoUserId } from '@/lib/demo';

export async function GET(_req: NextRequest) {
  try {
    const userId = await getDemoUserId();
    if (!userId) {
      return NextResponse.json([], { status: 200 });
    }

    const alerts = await prisma.alert.findMany({
      where: { userId },
      orderBy: { sentAt: 'desc' },
      take: 20,
    });
    return NextResponse.json(alerts);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch alerts';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
