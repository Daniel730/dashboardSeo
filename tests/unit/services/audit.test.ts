import { describe, it, expect, vi, beforeEach } from 'vitest';
import { generateAuditPrompt, parseGeminiResponse } from '@/services/gemini';

describe('Gemini Audit Service', () => {
  describe('generateAuditPrompt', () => {
    it('should generate a prompt with Chain of Thought instructions', () => {
      const product = {
        title: 'Ceramic Vase',
        description: 'Handmade vase',
        price: 45,
        keywords: ['ceramic', 'vase'],
      };
      const prompt = generateAuditPrompt(product, 'SEO');

      expect(prompt).toContain('Think step-by-step');
      expect(prompt).toContain('Ceramic Vase');
      expect(prompt).toContain('SEO');
    });
  });

  describe('parseGeminiResponse', () => {
    it('should parse a valid JSON response from Gemini', () => {
      const mockResponse = {
        text: () => '```json\n{ "tags": ["art", "decor"], "cot": "I reasoned that..." }\n```',
      };
      const result = parseGeminiResponse(mockResponse as any);

      expect(result).toHaveProperty('tags');
      expect(result.tags).toContain('art');
      expect(result).toHaveProperty('cot');
    });

    it('should throw an error if JSON is invalid', () => {
      const mockResponse = {
        text: () => 'Invalid response',
      };
      expect(() => parseGeminiResponse(mockResponse as any)).toThrow();
    });
  });
});
