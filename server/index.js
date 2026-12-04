/**
 * Zaika Recipe AI Server
 * Zero-dependency Node.js HTTP server.
 * Handles Ollama AI recipe generation and contextual recipe chat.
 */

import http from 'node:http';
import { generateRecipeWithAI, chatWithRecipeAssistant, generateWorkoutWithAI, chatWithFitnessCoach } from './aiService.js';

const PORT = process.env.PORT || 5000;

// Helper to set CORS and JSON headers
function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function sendJson(res, statusCode, data) {
  setCorsHeaders(res);
  res.setHeader('Content-Type', 'application/json');
  res.writeHead(statusCode);
  res.end(JSON.stringify(data));
}

// Body parser helper
function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 1e6) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!body.trim()) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  setCorsHeaders(res);

  // Handle preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  // 1. Health check endpoint
  if (req.method === 'GET' && (pathname === '/api/health' || pathname === '/health')) {
    return sendJson(res, 200, {
      status: 'ok',
      service: 'Zaika Chef AI Engine (Ollama Powered)',
      ollamaUrl: process.env.OLLAMA_URL || 'http://localhost:11434',
      ollamaModel: process.env.OLLAMA_MODEL || 'llama3.2:3b',
      timestamp: new Date().toISOString()
    });
  }

  // 2. Generate Recipe Endpoint: POST /api/generate-recipe
  if (req.method === 'POST' && pathname === '/api/generate-recipe') {
    try {
      const body = await parseJsonBody(req);
      const query = (body.query || body.dishQuery || '').trim();

      if (!query) {
        return sendJson(res, 400, { error: 'Dish query is required' });
      }

      const recipe = await generateRecipeWithAI(query, {
        dietary: body.dietary,
        cuisine: body.cuisine
      });

      return sendJson(res, 200, {
        success: true,
        recipe
      });
    } catch (err) {
      console.error('API /api/generate-recipe error:', err);
      return sendJson(res, 500, {
        error: 'Failed to generate recipe',
        message: err.message
      });
    }
  }

  // 3. Interactive Recipe Chat Assistant Endpoint: POST /api/recipe-chat
  if (req.method === 'POST' && pathname === '/api/recipe-chat') {
    try {
      const body = await parseJsonBody(req);
      const { recipe, message, history } = body;

      if (!message || !message.trim()) {
        return sendJson(res, 400, { error: 'Message text is required' });
      }

      const response = await chatWithRecipeAssistant({
        recipe,
        message: message.trim(),
        history: Array.isArray(history) ? history : []
      });

      return sendJson(res, 200, {
        success: true,
        reply: response.reply,
        provider: response.provider
      });
    } catch (err) {
      console.error('API /api/recipe-chat error:', err);
      return sendJson(res, 500, {
        error: 'Failed to process recipe chat',
        message: err.message
      });
    }
  }

  // 4. Generate AI Workout & Muscle Training Plan: POST /api/generate-workout
  if (req.method === 'POST' && pathname === '/api/generate-workout') {
    try {
      const body = await parseJsonBody(req);
      const workoutPlan = await generateWorkoutWithAI({
        goal: body.goal,
        diet: body.diet,
        workoutDays: body.workoutDays,
        preferredWorkout: body.preferredWorkout,
        weightKg: body.weightKg,
        heightCm: body.heightCm
      });

      return sendJson(res, 200, {
        success: true,
        ...workoutPlan
      });
    } catch (err) {
      console.error('API /api/generate-workout error:', err);
      return sendJson(res, 500, {
        error: 'Failed to generate AI workout plan',
        message: err.message
      });
    }
  }

  // 5. AI Fitness & Diet Coach: POST /api/fitness-coach
  if (req.method === 'POST' && pathname === '/api/fitness-coach') {
    try {
      const body = await parseJsonBody(req);
      const message = (body.message || '').trim();
      if (!message) {
        return sendJson(res, 400, { error: 'Message is required' });
      }
      const coachResp = await chatWithFitnessCoach({
        message,
        profileSummary: body.profileSummary || {}
      });
      return sendJson(res, 200, {
        success: true,
        reply: coachResp.reply,
        provider: coachResp.provider
      });
    } catch (err) {
      console.error('API /api/fitness-coach error:', err);
      return sendJson(res, 500, {
        error: 'Failed to consult AI Fitness Coach',
        message: err.message
      });
    }
  }

  // Fallback 404
  return sendJson(res, 404, { error: 'Endpoint not found' });
});

server.listen(PORT, () => {
  console.log(`\n==================================================`);
  console.log(`Zaika Ollama AI Server running at http://localhost:${PORT}`);
  console.log(`Ollama Engine: ${process.env.OLLAMA_URL || 'http://localhost:11434'} (${process.env.OLLAMA_MODEL || 'llama3.2:3b'})`);
  console.log(`==================================================\n`);
});

export default server;
