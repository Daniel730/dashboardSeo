import prisma from '@/lib/prisma';
import { runProductAudit } from '@/services/gemini';

export async function performAudit(productId: string, type: 'SEO' | 'PRICING' | 'COMPETITOR') {
  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product) {
    throw new Error('Product not found');
  }

  const audit = await prisma.audit.create({
    data: {
      productId,
      type,
      status: 'PENDING',
      inputData: product as any,
      cotReasoning: '',
    },
  });

  try {
    const result = await runProductAudit(product, type);
    
    return await prisma.audit.update({
      where: { id: audit.id },
      data: {
        status: 'COMPLETED',
        cotReasoning: result.cot,
        result: result,
      },
    });
  } catch (error: any) {
    await prisma.audit.update({
      where: { id: audit.id },
      data: { status: 'FAILED' },
    });
    throw error;
  }
}
