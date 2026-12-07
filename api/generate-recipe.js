import { generateRecipeWithAI } from '../server/aiService.js';

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

export default async function handler(req, res) {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed. Use POST.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const query = String(body.query || body.dishQuery || '').trim();

    if (!query) {
      return res.status(400).json({ success: false, error: 'Dish query is required.' });
    }

    const recipe = await generateRecipeWithAI(query, {
      dietary: body.dietary,
      cuisine: body.cuisine,
      allergies: body.allergies,
      dislikes: body.dislikes
    });

    if (!recipe) {
      return res.status(500).json({ success: false, error: 'Failed to generate recipe.' });
    }

    return res.status(200).json({ success: true, recipe });
  } catch (err) {
    console.error('/api/generate-recipe error:', err);
    return res.status(500).json({
      success: false,
      error: err?.message || 'Internal server error while generating recipe.'
    });
  }
}
