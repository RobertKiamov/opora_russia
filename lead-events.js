window.dataLayer = window.dataLayer || [];

window.trackOpora = function(event, channel, placement = 'form') {
  const page = location.pathname;
  const goal = event === 'lead_success' ? 'lead_success' : 'lead_' + channel;
  window.dataLayer.push({event, lead_channel: channel, lead_page: page, lead_placement: placement});
  if (typeof window.ym === 'function') {
    window.ym(116323064, 'reachGoal', goal, {lead_page: page, lead_placement: placement});
  }
};

document.addEventListener('click', function(event) {
  const link = event.target.closest('a');
  if (!link) return;
  const href = link.getAttribute('href') || '';
  const placement = link.closest('header') ? 'header'
    : link.closest('.opening') ? 'hero'
    : link.closest('footer') ? 'footer'
    : link.closest('#contact, .cta') ? 'contact' : 'content';
  if (href.startsWith('tel:')) window.trackOpora('lead_click', 'phone', placement);
  if (href.startsWith('https://t.me/')) window.trackOpora('lead_click', 'telegram', placement);
});
