module.exports = async (req, res) => {
  const apiKey = (process.env.AI_API_KEY || '').trim();
  const model = process.env.AI_MODEL || 'gemini-2.5-flash';

  if (req.method === 'GET') {
    return res.status(200).json({ ok: true, hasKey: Boolean(apiKey), model });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!apiKey) {
    return res.status(500).json({ error: 'AI_API_KEY missing in Vercel Environment Variables' });
  }

  const parsed = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const { messages = [], temperature = 0.6 } = parsed;

  const sysMsg = messages.find(m => m.role === 'system')?.content || '';
  const contents = messages
    .filter(m => m.role !== 'system')
    .map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(m.content || '') }]
    }));

  const payload = {
    contents,
    generationConfig: { temperature }
  };
  if (sysMsg) {
    payload.systemInstruction = { parts: [{ text: sysMsg }] };
  }

  async function callGemini(url, headers) {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(payload)
    });
    const data = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, data };
  }

  try {
    // 1) Standard Gemini API endpoint
    let result = await callGemini(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      { 'x-goog-api-key': apiKey }
    );

    // 2) Auto-fallback for AQ... Vertex Express keys
    if (!result.ok && apiKey.startsWith('AQ.')) {
      result = await callGemini(
        `https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {}
      );
    }

    if (!result.ok) {
      return res.status(result.status).json({
        error: result.data?.error?.message || 'Gemini API error',
        details: result.data
      });
    }

    const reply = result.data?.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '';
    return res.status(200).json({
      reply,
      choices: [{ message: { content: reply } }]
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
