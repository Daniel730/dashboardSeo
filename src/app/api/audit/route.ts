import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { performAudit } from '@/services/audit';

export async function POST(req: NextRequest) {
  try {
    const { productId, type } = await req.json();
    const userId = 'placeholder-user-id'; // To be replaced with actual auth

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.subscriptionStatus === 'FREE') {
      return NextResponse.json(
        { error: 'PRO_TIER_REQUIRED', message: 'Upgrade to Pro to access AI audits.' },
        { status: 403 }
      );
    }

    const audit = await performAudit(productId, type);
    return NextResponse.json({ auditId: audit.id, status: audit.status }, { status: 202 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Audit failed' }, { status: 500 });
  }
}
