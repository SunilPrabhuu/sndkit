// functions/freesound.js — Cloudflare Pages Function

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const query    = url.searchParams.get('query');
  const token    = url.searchParams.get('token');
  const pageSize = url.searchParams.get('page_size') || '12';

  const headers = { 'Access-Control-Allow-Origin':'*', 'Content-Type':'application/json' };

  if (!query || !token) {
    return new Response(JSON.stringify({ error: 'Missing query or token' }), { status:400, headers });
  }

  try {
    const fsUrl = new URL('https://freesound.org/apiv2/search/text/');
    fsUrl.searchParams.set('query',     query);
    fsUrl.searchParams.set('page_size', pageSize);
    fsUrl.searchParams.set('fields',    'id,name,tags,duration,license,previews,username');
    fsUrl.searchParams.set('token',     token);

    const resp = await fetch(fsUrl.toString());
    const data = await resp.json();

    if (!resp.ok) {
      return new Response(JSON.stringify({ error: data.detail || 'Freesound error' }), { status:resp.status, headers });
    }
    return new Response(JSON.stringify(data), { status:200, headers });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status:500, headers });
  }
}

export async function onRequestOptions() {
  return new Response(null, { status:200, headers:{
    'Access-Control-Allow-Origin':'*',
    'Access-Control-Allow-Methods':'GET,OPTIONS',
    'Access-Control-Allow-Headers':'Content-Type',
  }});
}
