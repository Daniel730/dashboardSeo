import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST } from '@/app/api/audit/route';
import prisma from '@/lib/prisma';
import { NextRequest } from 'next/server';
import { performAudit } from '@/services/audit';

vi.mock('@/lib/prisma', () => ({
  default: {
    user: {
      findUnique: vi.fn(),
    },
  },
}));

vi.mock('@/services/audit', () => ({
  performAudit: vi.fn(),
}));

describe('Audit API Contract', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return 403 if user is on FREE tier', async () => {
    (prisma.user.findUnique as any).mockResolvedValue({
      id: 'user-1',
      subscriptionStatus: 'FREE',
    });

    const req = new NextRequest('http://localhost:3000/api/audit', {
      method: 'POST',
      body: JSON.stringify({ productId: 'prod-1', type: 'SEO' }),
    });

    const response = await POST(req);
    const body = await response.json();

    expect(response.status).toBe(403);
    expect(body.error).toBe('PRO_TIER_REQUIRED');
  });

  it('should return 202 and auditId if user is PRO', async () => {
    (prisma.user.findUnique as any).mockResolvedValue({
      id: 'user-1',
      subscriptionStatus: 'PRO_BASIC',
    });
    
    (performAudit as any).mockResolvedValue({
      id: 'audit-123',
      status: 'COMPLETED',
    });

    const req = new NextRequest('http://localhost:3000/api/audit', {
      method: 'POST',
      body: JSON.stringify({ productId: 'prod-1', type: 'SEO' }),
    });

    const response = await POST(req);
    const body = await response.json();

    expect(response.status).toBe(202);
    expect(body.auditId).toBe('audit-123');
  });
});
