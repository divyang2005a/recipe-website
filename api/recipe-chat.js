import { chatWithRecipeAssistant } from '../server/aiService.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const message = String(body.message || '').trim();
    if (!message) {
      return res.status(400).json({ error: 'Message text is required' });
    }
    const response = await chatWithRecipeAssistant({
      recipe: body.recipe,
      message,
      history: Array.isArray(body.history) ? body.history : []
    });
    return res.status(200).json({
      success: true,
      reply: response.reply,
      provider: response.provider
    });
  } catch (err) {
    console.error('/api/recipe-chat error:', err);
    return res.status(500).json({ error: err?.message || 'Recipe chat failed' });
  }
}
