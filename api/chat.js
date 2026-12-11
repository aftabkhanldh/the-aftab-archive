export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'AI_API_KEY missing in Vercel Environment Variables' });
  }

  const model = process.env.AI_MODEL || 'gemini-2.5-flash';
  const { messages = [], temperature = 0.6 } = req.body || {};

  const sysMsg = messages.find(m => m.role === 'system')?.content || '';
  const contents = messages
    .filter(m => m.role !== 'system')
    .map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(m.content || '') }]
    }));

  const body = {
    contents,
    generationConfig: { temperature }
  };
  if (sysMsg) {
    body.systemInstruction = { parts: [{ text: sysMsg }] };
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    const r = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify(body)
    });

    const data = await r.json();
    if (!r.ok) {
      return res.status(r.status).json({ error: data?.error?.message || 'Gemini API error', details: data });
    }

    const reply = data?.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '';
    return res.status(200).json({
      reply,
      choices: [{ message: { content: reply } }]
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
