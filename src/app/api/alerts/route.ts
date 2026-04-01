import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(req: NextRequest) {
  // For MVP, we'll use a placeholder user ID
  const userId = 'placeholder-user-id';

  try {
    const alerts = await prisma.alert.findMany({
      where: { userId },
      orderBy: { sentAt: 'desc' },
      take: 20,
    });
    return NextResponse.json(alerts);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
