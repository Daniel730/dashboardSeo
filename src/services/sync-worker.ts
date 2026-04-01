import prisma from '@/lib/prisma';
import { comparePrices } from '@/services/competitor';
import { sendEmailAlert } from '@/lib/mailer';

export async function runDailySync() {
  const products = await prisma.product.findMany({
    include: {
      connection: {
        include: {
          user: true,
        },
      },
    },
  });

  for (const product of products) {
    // In a real scenario, we'd fetch actual competitor data from a marketplace API/Crawler
    // For this MVP, we simulate finding a competitor price drop
    const mockCompetitorPrice = Number(product.price) * 0.85; // 15% drop
    const comparison = comparePrices(Number(product.price), mockCompetitorPrice);

    // 1. Record the insight
    await prisma.competitorInsight.create({
      data: {
        productId: product.id,
        competitorExternalId: 'mock-competitor-id',
        priceHistory: {
          timestamp: new Date().toISOString(),
          price: mockCompetitorPrice,
        },
        keywordsDetected: ['competitor', 'sale'],
      },
    });

    // 2. If critical, create alert and send email
    if (comparison.isCritical) {
      const message = `Alerta Crítico: O preço do concorrente para "${product.title}" caiu ${comparison.percentageDiff.toFixed(1)}%!`;
      
      const alert = await prisma.alert.create({
        data: {
          userId: product.connection.userId,
          productId: product.id,
          severity: 'CRITICAL',
          message,
          channels: ['DASHBOARD', 'EMAIL'],
        },
      });

      if (product.connection.user.email) {
        await sendEmailAlert(
          product.connection.user.email,
          'Alerta de Precificação Crítica',
          message
        );
      }
    }
  }

  return { success: true, processedCount: products.length };
}
