import { describe, it, expect, vi, beforeEach } from 'vitest';
import { runDailySync } from '@/services/sync-worker';
import prisma from '@/lib/prisma';
import { sendEmailAlert } from '@/lib/mailer';

vi.mock('@/lib/prisma', () => ({
  default: {
    product: {
      findMany: vi.fn(),
    },
    competitorInsight: {
      create: vi.fn(),
    },
    alert: {
      create: vi.fn(),
    },
  },
}));

vi.mock('@/lib/mailer', () => ({
  sendEmailAlert: vi.fn(),
}));

describe('Alerts Flow Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('triggers an email alert when a critical price drop is detected', async () => {
    const mockProduct = {
      id: 'p1',
      price: 100,
      title: 'Ceramic Vase',
      connection: {
        userId: 'u1',
        user: { email: 'seller@example.com' }
      }
    };
    
    (prisma.product.findMany as any).mockResolvedValue([mockProduct]);
    (prisma.alert.create as any).mockResolvedValue({ id: 'a1' });

    const result = await runDailySync();

    expect(result.processedCount).toBe(1);
    expect(prisma.alert.create).toHaveBeenCalled();
    expect(sendEmailAlert).toHaveBeenCalledWith(
      'seller@example.com',
      'Alerta de Precificação Crítica',
      expect.stringContaining('15.0%')
    );
  });
});
