import { describe, it, expect } from 'vitest';
import { comparePrices } from '@/services/competitor';

describe('Competitor Service', () => {
  describe('comparePrices', () => {
    it('should identify a critical alert for price drops > 10%', () => {
      const currentPrice = 100;
      const competitorPrice = 85; // 15% drop
      
      const result = comparePrices(currentPrice, competitorPrice);
      
      expect(result.isCritical).toBe(true);
      expect(result.percentageDiff).toBeCloseTo(15);
    });

    it('should NOT identify a critical alert for price drops <= 10%', () => {
      const currentPrice = 100;
      const competitorPrice = 95; // 5% drop
      
      const result = comparePrices(currentPrice, competitorPrice);
      
      expect(result.isCritical).toBe(false);
    });
  });
});
