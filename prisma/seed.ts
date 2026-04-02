import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Upsert demo user with PRO_BASIC access
  const user = await prisma.user.upsert({
    where: { email: 'demo@dashboardseo.local' },
    update: {},
    create: {
      email: 'demo@dashboardseo.local',
      name: 'Demo User',
      subscriptionStatus: 'PRO_BASIC',
    },
  });
  console.log(`✓ User: ${user.email} (${user.subscriptionStatus})`);

  // Upsert a demo Etsy marketplace connection
  const existingConn = await prisma.marketplaceConnection.findFirst({
    where: { userId: user.id, type: 'ETSY' },
  });

  const connection = existingConn ?? await prisma.marketplaceConnection.create({
    data: {
      userId: user.id,
      type: 'ETSY',
      shopId: 'demo-etsy-shop',
      apiKey: 'demo-api-key',
      lastSyncedAt: new Date(),
    },
  });
  console.log(`✓ MarketplaceConnection: ${connection.type} (${connection.shopId})`);

  // Upsert demo products
  const product1 = await prisma.product.upsert({
    where: { connectionId_externalId: { connectionId: connection.id, externalId: 'demo-ext-1' } },
    update: {},
    create: {
      connectionId: connection.id,
      externalId: 'demo-ext-1',
      title: 'Handmade Ceramic Vase',
      description: 'A beautiful handmade vase crafted from premium clay. Perfect for home decor.',
      price: 45.00,
      currency: 'USD',
      keywords: ['ceramic', 'vase', 'handmade', 'home decor', 'pottery'],
    },
  });

  const product2 = await prisma.product.upsert({
    where: { connectionId_externalId: { connectionId: connection.id, externalId: 'demo-ext-2' } },
    update: {},
    create: {
      connectionId: connection.id,
      externalId: 'demo-ext-2',
      title: 'Modern Coffee Table',
      description: 'Minimalist wooden coffee table with Scandinavian design influences.',
      price: 120.00,
      currency: 'USD',
      keywords: ['furniture', 'coffee table', 'modern', 'wood', 'scandinavian'],
    },
  });
  console.log(`✓ Products: "${product1.title}", "${product2.title}"`);

  // Seed demo alerts (only if none exist)
  const alertCount = await prisma.alert.count({ where: { userId: user.id } });
  if (alertCount === 0) {
    await prisma.alert.createMany({
      data: [
        {
          userId: user.id,
          productId: product1.id,
          severity: 'CRITICAL',
          message: 'Competitor dropped price by 20% on Handmade Ceramic Vase',
          channels: ['DASHBOARD'],
          sentAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        },
        {
          userId: user.id,
          productId: product1.id,
          severity: 'MEDIUM',
          message: 'Trending keyword "artisan pottery" detected in your niche',
          channels: ['DASHBOARD', 'EMAIL'],
          sentAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
        {
          userId: user.id,
          productId: product2.id,
          severity: 'LOW',
          message: 'SEO score improved from 62 to 74 after last optimization',
          channels: ['DASHBOARD'],
          sentAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        },
      ],
    });
    console.log('✓ Alerts: 3 demo alerts created');
  } else {
    console.log(`✓ Alerts: ${alertCount} already exist, skipped`);
  }

  console.log('\n✅ Seed complete. Demo user: demo@dashboardseo.local');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
