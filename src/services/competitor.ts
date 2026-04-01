export function comparePrices(currentPrice: number, competitorPrice: number) {
  const diff = currentPrice - competitorPrice;
  const percentageDiff = (diff / currentPrice) * 100;

  return {
    percentageDiff,
    isCritical: percentageDiff > 10,
  };
}

export async function processCompetitorInsights(productId: string) {
  // Logic to fetch competitor prices and trigger alerts
  // This would be called by the sync worker
}
