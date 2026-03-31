// functions/gemini.js — Cloudflare Pages Function

export async function onRequestPost(context) {
  const headers = { 'Access-Control-Allow-Origin':'*', 'Content-Type':'application/json' };

  let body;
  try { body = await context.request.json(); }
  catch { return new Response(JSON.stringify({ error: 'Invalid JSON body' }), { status:400, headers }); }

  const { apiKey, base64, mimeType } = body;
  if (!apiKey || !base64 || !mimeType) {
    return new Response(JSON.stringify({ error: 'Missing apiKey, base64, or mimeType' }), { status:400, headers });
  }

  try {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [
            { inline_data: { mime_type: mimeType, data: base64 } },
            { text: 'Describe this image in 2-3 sentences for a sound designer. Focus on: objects present, their materials (wood, metal, glass, fabric, stone), the environment, any motion or activity, and physical scale. Be specific and factual.' }
          ]}]
        }),
      }
    );

    const data = await resp.json();
    if (!resp.ok) {
      return new Response(JSON.stringify({ error: data.error?.message || 'Gemini error' }), { status:resp.status, headers });
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return new Response(JSON.stringify({ description: text }), { status:200, headers });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status:500, headers });
  }
}

export async function onRequestOptions() {
  return new Response(null, { status:200, headers:{
    'Access-Control-Allow-Origin':'*',
    'Access-Control-Allow-Methods':'POST,OPTIONS',
    'Access-Control-Allow-Headers':'Content-Type',
  }});
}
