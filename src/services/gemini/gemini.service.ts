/**
 * Gemini AI Service — Provides personalised sustainability recommendations.
 *
 * When a valid `VITE_GEMINI_API_KEY` is present the service calls
 * Google's Gemini API.  Otherwise it returns curated fallback tips
 * so the application always delivers value.
 *
 * @module services/gemini
 */

import type { GeminiInsight, EmissionBreakdown } from '../../types';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY ?? '';
const isGeminiConfigured =
  !!GEMINI_API_KEY && !GEMINI_API_KEY.startsWith('demo');

/** Curated fallback tips used when the Gemini API is unavailable. */
const FALLBACK_INSIGHTS: GeminiInsight[] = [
  {
    category: 'transportation',
    recommendation:
      'Switch your daily commute from car to public transit to reduce emissions by up to 80%. A single bus ride produces 75% less CO₂ per passenger-km than driving alone.',
    estimatedReduction: 2.5,
    priority: 'high',
  },
  {
    category: 'food',
    recommendation:
      'Replace one beef meal per week with a plant-based alternative. Beef produces 27 kg CO₂e per kg — nearly 14× more than vegetables.',
    estimatedReduction: 3.2,
    priority: 'high',
  },
  {
    category: 'energy',
    recommendation:
      'Switch to LED bulbs and enable smart power strips. This can cut household electricity usage by 15–25%, saving roughly 0.5 kg CO₂ per day.',
    estimatedReduction: 0.5,
    priority: 'medium',
  },
  {
    category: 'shopping',
    recommendation:
      'Buy second-hand electronics and clothing when possible. Manufacturing a new smartphone emits ~70 kg CO₂e — extending its life by one year offsets a significant portion.',
    estimatedReduction: 1.8,
    priority: 'medium',
  },
  {
    category: 'general',
    recommendation:
      'Track your daily activities consistently — research shows that awareness alone reduces carbon footprint by 5–10% within the first month.',
    estimatedReduction: 0.8,
    priority: 'low',
  },
];

/**
 * Fetch personalised sustainability tips from Gemini AI.
 *
 * @param breakdown - The user's current emission breakdown across categories.
 * @returns Array of actionable {@link GeminiInsight} recommendations.
 */
export async function getGeminiInsights(
  breakdown: EmissionBreakdown
): Promise<GeminiInsight[]> {
  if (!isGeminiConfigured) {
    return FALLBACK_INSIGHTS;
  }

  try {
    const prompt = buildPrompt(breakdown);

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1024,
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    if (!response.ok) {
      console.warn('[EcoStep] Gemini API error:', response.status);
      return FALLBACK_INSIGHTS;
    }

    const data = await response.json();
    const text =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';

    const parsed: GeminiInsight[] = JSON.parse(text);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : FALLBACK_INSIGHTS;
  } catch (error: unknown) {
    console.warn('[EcoStep] Gemini fetch failed, using fallback:', error);
    return FALLBACK_INSIGHTS;
  }
}

/** Construct the Gemini prompt with the user's emission data. */
function buildPrompt(breakdown: EmissionBreakdown): string {
  return `You are an expert sustainability advisor. Analyse this user's weekly carbon footprint breakdown and provide exactly 3 personalised, actionable recommendations to reduce their emissions.

User's emission breakdown (kg CO₂e):
- Transportation: ${breakdown.transportation.toFixed(2)}
- Food: ${breakdown.food.toFixed(2)}
- Energy: ${breakdown.energy.toFixed(2)}
- Shopping: ${breakdown.shopping.toFixed(2)}
- Total: ${breakdown.total.toFixed(2)}

Return a JSON array of objects with this exact schema:
[
  {
    "category": "transportation" | "food" | "energy" | "shopping",
    "recommendation": "specific actionable tip (2-3 sentences)",
    "estimatedReduction": number (kg CO₂e per week),
    "priority": "high" | "medium" | "low"
  }
]

Focus on the highest-emission category first. Be specific with numbers.`;
}

export { FALLBACK_INSIGHTS };
