module.exports = async (req, res) => {
  const apiKey = (process.env.AI_API_KEY || '').trim();
  const provider = apiKey.startsWith('gsk_')
    ? 'groq'
    : apiKey.startsWith('sk-or-')
      ? 'openrouter'
      : 'gemini';

  if (req.method === 'GET') {
    return res.status(200).json({ ok: true, hasKey: Boolean(apiKey), provider });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!apiKey) {
    return res.status(500).json({ error: 'AI_API_KEY missing in Vercel Environment Variables' });
  }

  const parsed = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const { messages = [], temperature = 0.6 } = parsed;

  try {
    if (provider === 'groq') {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || 'llama-3.3-70b-versatile',
          messages,
          temperature
        })
      });
      const data = await r.json().catch(() => ({}));
      return res.status(r.status).json(data);
    }

    if (provider === 'openrouter') {
      const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || 'google/gemini-2.0-flash-exp:free',
          messages,
          temperature
        })
      });
      const data = await r.json().catch(() => ({}));
      return res.status(r.status).json(data);
    }

    const model = process.env.AI_MODEL || 'gemini-2.5-flash';
    const sysMsg = messages.find(m => m.role === 'system')?.content || '';
    const contents = messages
      .filter(m => m.role !== 'system')
      .map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.content || '') }]
      }));

    const payload = { contents, generationConfig: { temperature } };
    if (sysMsg) payload.systemInstruction = { parts: [{ text: sysMsg }] };

    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify(payload)
      }
    );
    const data = await r.json().catch(() => ({}));
    if (!r.ok) return res.status(r.status).json({ error: data?.error?.message || 'Gemini error', details: data });

    const reply = data?.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '';
    return res.status(200).json({ reply, choices: [{ message: { content: reply } }] });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
