const crmUrl = 'https://gryzkiomxzteryaroizy.supabase.co/functions/v1/create-site-lead';

async function notifyOwner(data) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return false;

  const text = [
    'ОПОРА · Заявка с сайта',
    'Имя: ' + data.name,
    'Связаться: ' + data.contact,
    data.company && 'Компания: ' + data.company,
    data.need && 'Задача: ' + data.need,
    data.websitePage && 'Страница: ' + data.websitePage
  ].filter(Boolean).join('\n');
  const response = await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({chat_id: chat, text, link_preview_options: {is_disabled:true}}),
    signal: AbortSignal.timeout(8500)
  });
  const result = await response.json();
  return response.ok && result.ok === true && String(result.result?.chat?.id) === chat;
}

async function saveLead(data) {
  const response = await fetch(crmUrl, {
    method: 'POST',
    headers: {'Content-Type':'text/plain;charset=UTF-8'},
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(6500)
  });
  if (!response.ok) return false;
  const result = await response.json().catch(() => null);
  return result?.ok !== false;
}

module.exports = async function lead(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const fail = (status, message) => res.status(status).json({ok:false, message});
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
  if (!data.name || data.contact.length < 5) return fail(400,'Проверьте имя и контакт.');
  const [telegram, crm] = await Promise.allSettled([notifyOwner(data),saveLead(data)]);
  if (!crm.value) console.warn('CRM delivery unavailable');
  if (!telegram.value) {
    console.warn('Telegram delivery unconfirmed');
    return fail(502, crm.value
      ? 'Заявка сохранена в CRM. Для прямой связи напишите в Telegram.'
      : 'Не удалось подтвердить отправку. Позвоните или напишите в Telegram.');
  }
  return res.status(200).json({ok:true, telegram:true});
};
