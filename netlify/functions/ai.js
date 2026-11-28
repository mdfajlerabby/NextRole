// NextRole AI proxy. Keeps your key on the server.
// Free option (default): set GEMINI_API_KEY (Google AI Studio). Optional: GEMINI_MODEL.
// Paid option: set ANTHROPIC_API_KEY instead (optional AI_MODEL).
const TASKS = {
  summary: 'Write a professional resume summary: one paragraph, 3 to 4 sentences, 60 to 80 words.',
  experience: 'Write 3 to 5 resume bullet points for this job. Start each with a strong action verb (past tense, or present tense for a current job). Max 25 words each. One per line.',
  project: 'Write 2 to 3 resume bullet points for this project. Start each with an action verb. Max 22 words each. One per line.',
  achievements: 'Write 3 to 5 short achievement lines. One per line.'
};
const SYSTEM = `You are an expert resume writer for ATS-friendly resumes.
Rules: use ONLY facts the candidate gave. Never invent employers, tools, numbers, degrees or results. If a detail is missing, leave it out. Output plain text only: no markdown, no bullet symbols, no quotation marks, no first-person pronouns. Use clear, natural English with simple words. If the input is too vague or unrelated to work, study or skills, reply exactly: NEED_MORE_INFO`;
const out = (code, body) => ({ statusCode: code, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const clip = (s, n) => String(s || '').slice(0, n);

// Best-effort limit per visitor (protects your free quota). Resets when the function restarts.
const hits = new Map();
const tooMany = ip => { const now = Date.now(), a = (hits.get(ip) || []).filter(t => now - t < 60000); a.push(now); hits.set(ip, a); return a.length > 8; };

async function callGemini(user) {
  const model = process.env.GEMINI_MODEL || 'gemini-flash-latest';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM }] }, contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig: { maxOutputTokens: 1200, temperature: 0.6 } })
  });
  if (!r.ok) return { status: r.status };
  const j = await r.json();
  return { text: ((j.candidates || [])[0]?.content?.parts || []).map(p => p.text || '').join('').trim() };
}
async function callClaude(user) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: process.env.AI_MODEL || 'claude-haiku-5-5', max_tokens: 500, system: SYSTEM, messages: [{ role: 'user', content: user }] })
  });
  if (!r.ok) return { status: r.status };
  const j = await r.json();
  return { text: (j.content || []).map(c => c.text || '').join('').trim() };
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return out(405, { error: 'Method not allowed' });
  if (!process.env.GEMINI_API_KEY && !process.env.ANTHROPIC_API_KEY) return out(503, { error: 'AI is not set up yet. Add GEMINI_API_KEY on the server.' });
  const ip = (event.headers['x-nf-client-connection-ip'] || event.headers['x-forwarded-for'] || 'x').split(',')[0].trim();
  if (tooMany(ip)) return out(429, { error: 'Too many requests. Please wait a minute.' });
  let b; try { b = JSON.parse(event.body || '{}'); } catch { return out(400, { error: 'Bad request' }); }
  if (!TASKS[b.kind]) return out(400, { error: 'Unknown task' });
  const facts = Object.entries(b.answers || {}).slice(0, 8).map(([k, v]) => `${clip(k, 60)}: ${clip(v, 600)}`).join('\n');
  const draft = clip(b.draft, 1500);
  if ((facts + draft).replace(/[^\p{L}]/gu, '').length < 15) return out(422, { error: 'Please add a little more detail.' });
  const user = `${TASKS[b.kind]}\n\nFacts from the candidate:\n${facts}${draft ? `\n\nCandidate's own draft (polish it, keep its facts):\n${draft}` : ''}`;
  try {
    const res = process.env.GEMINI_API_KEY ? await callGemini(user) : await callClaude(user);
    if (res.status === 429) return out(429, { error: 'The free AI limit is reached for now. Please try again in a few minutes.' });
    if (res.status) return out(502, { error: 'AI is not available right now. Please try again.' });
    if (!res.text || res.text === 'NEED_MORE_INFO') return out(422, { error: 'Please add more detail about your work, study or skills.' });
    return out(200, { text: res.text });
  } catch { return out(502, { error: 'Could not reach the AI service.' }); }
};
