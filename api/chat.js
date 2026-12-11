export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'AI_API_KEY missing in Vercel Environment Variables' });
  }

  // Default: Google Gemini (OpenAI-compatible endpoint)
  // Future mein OpenRouter ya Groq par switch karna ho toh sirf Vercel env badal dena!
  const endpoint = process.env.AI_API_URL || 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';
  const model = process.env.AI_MODEL || 'gemini-2.5-flash';

  try {
    const { messages, temperature = 0.6 } = req.body || {};
    const r = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({ model, messages, temperature })
    });

    const data = await r.json();
    return res.status(r.status).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}