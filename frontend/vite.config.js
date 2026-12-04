import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { generateRecipeWithAI, chatWithRecipeAssistant } from '../server/aiService.js';

// Custom Vite plugin to handle AI backend endpoints directly in Vite dev server
function zaikaAiDevPlugin() {
  return {
    name: 'zaika-ai-dev-plugin',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

        // Health check endpoint
        if (req.method === 'GET' && url.pathname === '/api/health') {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({
            status: 'ok',
            service: 'Zaika Chef AI Engine (MERN Stack)',
            hasOllamaApiKey: !!(process.env.OLLAMA_API_KEY && process.env.OLLAMA_API_KEY.trim()),
            ollamaCloudModel: process.env.OLLAMA_CLOUD_MODEL || 'deepseek-v4.1-flash',
            ollamaLocalUrl: process.env.OLLAMA_LOCAL_URL || 'http://localhost:11434',
            ollamaLocalModel: process.env.OLLAMA_LOCAL_MODEL || 'llama3.2:1b',
            timestamp: new Date().toISOString()
          }));
          return;
        }

        // Generate Recipe endpoint
        if (req.method === 'POST' && url.pathname === '/api/generate-recipe') {
          let body = '';
          req.on('data', chunk => { body += chunk; });
          req.on('end', async () => {
            try {
              const data = body ? JSON.parse(body) : {};
              const query = (data.query || data.dishQuery || '').trim();
              if (!query) {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'Dish query is required' }));
                return;
              }
              const recipe = await generateRecipeWithAI(query, {
                dietary: data.dietary,
                cuisine: data.cuisine
              });
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: true, recipe }));
            } catch (err) {
              console.error('Vite dev middleware /api/generate-recipe error:', err);
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        // AI Recipe Chat Assistant endpoint
        if (req.method === 'POST' && url.pathname === '/api/recipe-chat') {
          let body = '';
          req.on('data', chunk => { body += chunk; });
          req.on('end', async () => {
            try {
              const data = body ? JSON.parse(body) : {};
              const { recipe, message, history } = data;
              if (!message || !message.trim()) {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'Message text is required' }));
                return;
              }
              const response = await chatWithRecipeAssistant({
                recipe,
                message: message.trim(),
                history: Array.isArray(history) ? history : []
              });
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({
                success: true,
                reply: response.reply,
                provider: response.provider
              }));
            } catch (err) {
              console.error('Vite dev middleware /api/recipe-chat error:', err);
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        next();
      });
    }
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), zaikaAiDevPlugin()],
  server: {
    port: 3000,
    proxy: {
      // If standalone server is running on port 5000, proxy can also route to it
      '/api-backend': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-backend/, '/api')
      }
    }
  }
});
