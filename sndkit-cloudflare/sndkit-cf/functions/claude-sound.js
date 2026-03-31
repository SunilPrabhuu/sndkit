// functions/claude-sound.js — Cloudflare Pages Function

export async function onRequestPost(context) {
  const headers = { 'Access-Control-Allow-Origin':'*', 'Content-Type':'application/json' };

  let body;
  try { body = await context.request.json(); }
  catch (e) { return new Response(JSON.stringify({ error: 'Invalid JSON: '+e.message }), { status:400, headers }); }

  const { description } = body;
  if (!description) {
    return new Response(JSON.stringify({ error: 'Missing description' }), { status:400, headers });
  }

  // In Cloudflare, env vars are on context.env
  const ANTHROPIC_KEY = context.env.ANTHROPIC_API_KEY;
  if (!ANTHROPIC_KEY) {
    return new Response(JSON.stringify({ error: 'ANTHROPIC_API_KEY not set — add it in Cloudflare Pages → Settings → Environment Variables' }), { status:500, headers });
  }

  const keyPrefix = ANTHROPIC_KEY.substring(0, 14);
  console.log('Key prefix:', keyPrefix, '| desc length:', description.length);

  const prompt = `You are a professional sound designer. Based on this image description, determine what sounds this scene would produce.

Image: "${description}"

Reply ONLY with valid JSON, no markdown, no extra text:
{"objectName":"2-4 word name","emoji":"single emoji","description":"one sentence about its sonic character","keywords":["k1","k2","k3","k4","k5"],"soundTypes":["t1","t2","t3"]}`;

  try {
    const resp = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 300,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    const raw = await resp.text();
    console.log('Anthropic status:', resp.status, '| response:', raw.substring(0,150));

    let data;
    try { data = JSON.parse(raw); }
    catch { return new Response(JSON.stringify({ error: 'Non-JSON from Claude: '+raw.substring(0,100) }), { status:500, headers }); }

    if (!resp.ok) {
      return new Response(JSON.stringify({ error: 'Claude '+resp.status+': '+JSON.stringify(data.error||data) }), { status:resp.status, headers });
    }

    const text = data.content?.[0]?.text || '{}';
    let result;
    try { result = JSON.parse(text.replace(/```json|```/g,'').trim()); }
    catch { result = { objectName:'Scene', emoji:'🔊', description:'Analysis complete.', keywords:['ambient','sound','environment','sfx','texture'], soundTypes:['ambient'] }; }

    return new Response(JSON.stringify(result), { status:200, headers });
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
