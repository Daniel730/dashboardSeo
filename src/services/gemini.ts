import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'mock-key');

export function generateAuditPrompt(product: any, type: 'SEO' | 'PRICING' | 'COMPETITOR') {
  return `
    You are a B2C Marketplace expert. Perform a ${type} audit for this product:
    Title: ${product.title}
    Description: ${product.description}
    Price: ${product.price}
    Keywords: ${product.keywords?.join(', ')}

    Mandate: Use Chain of Thought reasoning. Think step-by-step about current saturation, niche opportunities, and specific improvements.
    Output: Provide a JSON object with your final recommendations and a "cot" field containing your step-by-step reasoning.
    Format the JSON inside a markdown code block.
  `;
}

export function parseGeminiResponse(response: any) {
  const text = response.text();
  const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/);
  
  if (!jsonMatch) {
    throw new Error('Could not find JSON in Gemini response');
  }

  try {
    return JSON.parse(jsonMatch[1]);
  } catch (error) {
    throw new Error('Failed to parse JSON from Gemini response');
  }
}

export async function runProductAudit(product: any, type: 'SEO' | 'PRICING' | 'COMPETITOR') {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
  const prompt = generateAuditPrompt(product, type);
  
  const result = await model.generateContent(prompt);
  return parseGeminiResponse(result.response);
}
