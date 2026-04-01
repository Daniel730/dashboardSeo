import prisma from '@/lib/prisma';

export async function cleanupOldData() {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  try {
    // In a real scenario, we might need to parse the JSON priceHistory 
    // or store it in a way that's easier to prune.
    // For this MVP, we'll assume we delete records where the entire 
    // CompetitorInsight is older than 30 days if not updated.
    
    const deleted = await prisma.competitorInsight.deleteMany({
      where: {
        lastCheckedAt: {
          lt: thirtyDaysAgo,
        },
      },
    });

    console.log(`Pruned ${deleted.count} old competitor insights.`);
    return { success: true, count: deleted.count };
  } catch (error) {
    console.error('Failed to prune old data:', error);
    return { success: false, error };
  }
}
