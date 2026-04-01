import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET } from '@/app/api/dashboard/route';
import { aggregateTrafficData } from '@/services/traffic';
import { NextRequest } from 'next/server';

vi.mock('@/services/traffic', () => ({
  aggregateTrafficData: vi.fn(),
}));

describe('Dashboard API Contract', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return 200 and correctly formatted traffic metrics', async () => {
    const mockData = {
      traffic: {
        visits: 1200,
        impressions: 45000,
        conversionRate: 0.026,
      },
      sales: {
        totalRevenue: 2500.50,
        totalOrders: 45,
      },
      alerts: [],
    };

    (aggregateTrafficData as any).mockResolvedValue(mockData);

    // Mocking NextRequest and userId extraction logic
    const req = new NextRequest('http://localhost:3000/api/dashboard');
    // For MVP, we'll assume the user ID is somehow provided, e.g., session.
    // In a real implementation with authentication, we'd mock the session/auth.
    
    const response = await GET(req);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toHaveProperty('traffic');
    expect(body.traffic.visits).toBe(1200);
    expect(body).toHaveProperty('sales');
    expect(body).toHaveProperty('alerts');
  });
});
