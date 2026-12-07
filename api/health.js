export default function handler(req, res) {
  return res.status(200).json({
    status: 'ok',
    service: 'NutriNest Serverless API',
    hasOllamaCloudKey: Boolean(process.env.OLLAMA_API_KEY && process.env.OLLAMA_API_KEY.trim()),
    ollamaCloudModel: process.env.OLLAMA_CLOUD_MODEL || 'deepseek-v4.1-flash',
    timestamp: new Date().toISOString()
  });
}
