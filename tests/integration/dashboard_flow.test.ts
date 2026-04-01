import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import DashboardPage from '@/app/dashboard/page';

// Mocking the fetch call for the client component (if it were one)
// Or the server component data fetching.
// Since it's a server component by default, we'll mock the internal service.
vi.mock('@/services/traffic', () => ({
  aggregateTrafficData: vi.fn(),
}));

import { aggregateTrafficData } from '@/services/traffic';

describe('Dashboard Flow Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the dashboard with traffic metrics', async () => {
    const mockData = {
      traffic: { visits: 100, impressions: 1000, conversionRate: 0.1 },
      sales: { totalRevenue: 10, totalOrders: 5 },
      alerts: [],
    };
    (aggregateTrafficData as any).mockResolvedValue(mockData);

    const Page = await DashboardPage();
    render(Page);

    expect(screen.getByText('100')).toBeDefined(); // Visits
    expect(screen.getByText('1000')).toBeDefined(); // Impressions
    expect(screen.getByText('10%')).toBeDefined(); // Conversion rate formatted
  });
});
