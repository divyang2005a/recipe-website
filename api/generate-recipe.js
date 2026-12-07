import { generateRecipeWithAI } from '../server/aiService.js';

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function parseBody(req) {
  if (req.body === undefined || req.body === null) return {};
  if (typeof req.body === 'string') {
    if (!req.body.trim()) return {};
    return JSON.parse(req.body);
  }
  if (typeof req.body === 'object') return req.body;
  throw new Error('Unsupported request body type');
}

export default async function handler(req, res) {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed. Use POST.' });
  }

  let body;
  try {
    body = parseBody(req);
  } catch (_) {
    return res.status(400).json({ success: false, error: 'Malformed JSON in request body.' });
  }

  const query = String(body.query || body.dishQuery || '').trim();
  if (!query) {
    return res.status(400).json({ success: false, error: 'Dish query is required.' });
  }

  try {
    const recipe = await generateRecipeWithAI(query, {
      dietary: body.dietary,
      cuisine: body.cuisine,
      allergies: body.allergies,
      dislikes: body.dislikes
    });

    if (!recipe) {
      return res.status(500).json({ success: false, error: 'Failed to generate recipe.' });
    }

    const provider = recipe.ai_provider || 'Smart Synthesizer';
    const fallbackUsed = provider.toLowerCase().includes('synthesizer');

    return res.status(200).json({
      success: true,
      recipe,
      provider,
      fallbackUsed
    });
  } catch (err) {
    console.error('/api/generate-recipe error:', err);
    return res.status(500).json({
      success: false,
      error: err?.message || 'Internal server error while generating recipe.'
    });
  }
}
