const crmUrl = 'https://gryzkiomxzteryaroizy.supabase.co/functions/v1/create-site-lead';

async function post(url, payload, type) {
  const response = await fetch(url, {
    method: 'POST',
    headers: {'Content-Type': type},
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(7000)
  });
  const result = await response.json().catch(() => null);
  return response.ok && (type === 'application/json' ? result?.ok === true : result?.ok !== false);
}

module.exports = async function lead(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const fail = status => res.status(status).json({ok:false});
  if (req.method !== 'POST') return fail(405);
  if (req.headers.origin && req.headers.origin !== 'https://' + req.headers.host) return fail(403);
  let input;
  try {
    input = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  } catch { return fail(400); }
  if (!input || input.consent !== true || input.website) return fail(400);
  const field = (name,limit) => typeof input[name] === 'string' ? input[name].trim().slice(0,limit) : '';
  const data = {
    name:field('name',120), contact:field('contact',160), company:field('company',180),
    need:field('need',2000), consent:true, websitePage:field('websitePage',500),
    websiteReferrer:field('websiteReferrer',500)
  };
  if (!data.name || data.contact.length < 5) return fail(400);
  const bot = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  const text = ['ОПОРА · Заявка на демо', data.name, data.contact, data.company, data.need].filter(Boolean).join('\n');
  const [crm, telegram] = await Promise.allSettled([
    post(crmUrl,data,'text/plain;charset=UTF-8'),
    bot && chat ? post('https://api.telegram.org/bot'+bot+'/sendMessage',
      {chat_id:chat, text, link_preview_options:{is_disabled:true}},'application/json') : false
  ]);
  if (!telegram.value) console.warn('Telegram delivery unavailable');
  if (!crm.value) console.warn('CRM delivery unavailable');
  if (!crm.value && !telegram.value) return fail(502);
  return res.status(200).json({ok:true});
};
