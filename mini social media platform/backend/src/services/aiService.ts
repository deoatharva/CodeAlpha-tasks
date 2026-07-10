import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config/env';

// Local fallbacks list in case Gemini API is not configured
const FALLBACK_TEMPLATES = [
  "Feeling inspired today! ✨ {desc} #goals #picoftheday",
  "Just standard days doing what I love. 🚀 {desc} #devlife #growth",
  "Work hard, dream big. 🎯 What do you think about: {desc}? #community #mern",
  "Unlocking new milestones. 🔓 {desc} #worklife #proud",
  "Current mood: focused. 🧠 {desc} #grind #buildinpublic"
];

export const generateCaption = async (description: string): Promise<string> => {
  if (!config.GEMINI_API_KEY) {
    // Return a random local fallback replacing placeholder
    const randomIndex = Math.floor(Math.random() * FALLBACK_TEMPLATES.length);
    const template = FALLBACK_TEMPLATES[randomIndex];
    return template.replace('{desc}', description);
  }

  try {
    const genAI = new GoogleGenerativeAI(config.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Write a short, engaging social media caption (with 2-3 relevant hashtags) for the following description: "${description}". Keep it concise and under 250 characters. Do not put it in quotes.`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text().trim();
  } catch (error) {
    console.error('Gemini API Error:', error);
    // Silent fallback
    const randomIndex = Math.floor(Math.random() * FALLBACK_TEMPLATES.length);
    return FALLBACK_TEMPLATES[randomIndex].replace('{desc}', description);
  }
};
