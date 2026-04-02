import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { performAudit } from '@/services/audit';
import { getDemoUserId } from '@/lib/demo';

export async function GET(req: NextRequest) {
  const auditId = req.nextUrl.searchParams.get('auditId');
  if (!auditId) {
    return NextResponse.json({ error: 'auditId query param required' }, { status: 400 });
  }
  try {
    const audit = await prisma.audit.findUnique({ where: { id: auditId } });
    if (!audit) {
      return NextResponse.json({ error: 'Audit not found' }, { status: 404 });
    }
    return NextResponse.json(audit);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch audit';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { productId, type } = await req.json();

    const userId = await getDemoUserId();
    if (!userId) {
      return NextResponse.json(
        { error: 'SETUP_REQUIRED', message: 'Run npm run db:seed to initialise demo data.' },
        { status: 503 }
      );
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.subscriptionStatus === 'FREE') {
      return NextResponse.json(
        { error: 'PRO_TIER_REQUIRED', message: 'Upgrade to Pro to access AI audits.' },
        { status: 403 }
      );
    }

    const audit = await performAudit(productId, type);
    return NextResponse.json({ auditId: audit.id, status: audit.status }, { status: 202 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Audit failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
