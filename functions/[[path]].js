// Cloudflare Pages function: the landing page is served from /public,
// everything else is reverse-proxied to the Nefertiti app on Hugging Face.
export async function onRequest(context) {
  const req = context.request;
  const url = new URL(req.url);

  if (url.pathname === '/' || url.pathname === '/index.html') {
    return context.env.ASSETS.fetch(req);
  }

  const origin = 'https://instinct-fehtc2-nefertiti-voice-api.hf.space';
  const target = origin + url.pathname + url.search;

  const headers = new Headers(req.headers);
  headers.delete('host');
  headers.set('X-Forwarded-Host', url.host);

  const init = { method: req.method, headers, redirect: 'manual' };
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    init.body = req.body;
  }

  const resp = await fetch(target, init);
  const out = new Headers(resp.headers);
  out.delete('content-encoding');
  out.delete('content-length');
  out.delete('transfer-encoding');

  const type = out.get('content-type') || '';
  if (type.includes('text/html')) {
    let html = await resp.text();
    const banner = '<div style="position:fixed;left:0;right:0;bottom:64px;z-index:9999;padding:10px 14px;text-align:center;font-family:Cairo,system-ui,sans-serif"><a href="https://t.me/NefertitiEgyptBot" target="_blank" rel="noopener" style="display:inline-block;background:#11110f;color:#f2dfab;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.25)">ابدأ من تليجرام</a></div>';
    html = html.includes('</body>') ? html.replace('</body>', banner + '</body>') : html + banner;
    return new Response(html, { status: resp.status, headers: out });
  }
  return new Response(resp.body, { status: resp.status, statusText: resp.statusText, headers: out });
}
