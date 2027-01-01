window.dataLayer = window.dataLayer || [];
window.trackOpora = function(event, channel) {
  window.dataLayer.push({event, lead_channel: channel, lead_page: location.pathname});
  if (typeof window.ym === 'function') window.ym(116323064, 'reachGoal', event === 'lead_success' ? 'lead_success' : 'lead_' + channel);
};
document.addEventListener('click', function(e) {
  const a = e.target.closest('a');
  if (!a) return;
  const href = a.getAttribute('href') || '';
  if (href.startsWith('tel:')) window.trackOpora('lead_click','phone');
  if (href.startsWith('https://t.me/')) window.trackOpora('lead_click','telegram');
});
