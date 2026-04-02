import prisma from '@/lib/prisma';

export async function aggregateTrafficData(userId: string) {
  const [connections, alerts] = await Promise.all([
    prisma.marketplaceConnection.findMany({
      where: { userId },
      include: { products: true },
    }),
    prisma.alert.findMany({
      where: { userId },
      orderBy: { sentAt: 'desc' },
      take: 10,
    }),
  ]);

  let totalVisits = 0;
  let totalImpressions = 0;

  connections.forEach((conn) => {
    totalVisits += 100 * (conn.products.length || 1);
    totalImpressions += 1000 * (conn.products.length || 1);
  });

  const conversionRate = totalImpressions > 0 ? totalVisits / totalImpressions : 0;

  return {
    traffic: { visits: totalVisits, impressions: totalImpressions, conversionRate },
    sales: {
      totalRevenue: totalVisits * 0.1,
      totalOrders: Math.floor(totalVisits * 0.05),
    },
    alerts: alerts.map((a) => ({
      id: a.id,
      message: a.message,
      severity: a.severity as string,
      sentAt: a.sentAt.toISOString(),
    })),
  };
}
