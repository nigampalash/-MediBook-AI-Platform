import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;
let genAI: GoogleGenerativeAI | null = null;

if (apiKey) {
  genAI = new GoogleGenerativeAI(apiKey);
  console.log('✅ Gemini API Client Initialized.');
} else {
  console.log('⚠️  No GEMINI_API_KEY found. AI features will run in Simulation Fallback Mode.');
}

export const generateText = async (prompt: string, fallbackMessage: string): Promise<string> => {
  if (!genAI) {
    // Return standard simulated response after 800ms to mock API latency
    await new Promise(resolve => setTimeout(resolve, 800));
    return fallbackMessage;
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error: any) {
    console.error('❌ Gemini API Error:', error.message);
    return `[Simulated Answer due to API error] ${fallbackMessage}`;
  }
};
