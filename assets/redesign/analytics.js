(() => {
  'use strict';
  const measurementId = 'G-67HVLQ67PT';
  const storageKey = 'redaifu-analytics-consent-v1';
  const maxAge = 180 * 24 * 60 * 60 * 1000;
  const production = location.hostname === 'redaifu.com' && location.protocol === 'https:';
  const banner = document.querySelector('[data-analytics-banner]');
  const settings = document.querySelector('[data-analytics-settings]');
  if (!banner || !settings) return;
  const entry = document.querySelector('.home-needs-v4')
    ?? document.querySelector('.home-hero, .split-hero, .legal-hero')
    ?? document.querySelector('.site-header');
  entry?.after(banner);
  let consent = null;
  let started = false;
  let returnFocus = null;
  const denied = { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  const readChoice = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved && ['granted', 'denied'].includes(saved.choice) && Number.isFinite(saved.time) && Date.now() >= saved.time && Date.now() - saved.time < maxAge) return saved.choice;
    } catch { /* Storage may be blocked. Keep analytics off until a choice is made. */ }
    return null;
  };
  const eraseCookies = () => {
    document.cookie.split(';').map(item => item.trim().split('=')[0]).filter(name => /^_ga(?:_|$)/.test(name)).forEach(name => {
      ['', '; domain=redaifu.com', '; domain=.redaifu.com'].forEach(domain => {
        document.cookie = name + '=; Max-Age=0; path=/' + domain + '; SameSite=Lax; Secure';
      });
    });
  };
  const cleanReferrer = () => {
    try { const url = new URL(document.referrer); return /^https?:$/.test(url.protocol) ? url.origin + '/' : ''; } catch { return ''; }
  };
  const start = () => {
    if (!production || consent !== 'granted') return;
    window['ga-disable-' + measurementId] = false;
    if (started) { window.gtag('consent', 'update', { ...denied, analytics_storage: 'granted' }); return; }
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', denied);
    window.gtag('consent', 'update', { ...denied, analytics_storage: 'granted' });
    window.gtag('js', new Date());
    // Keep only the campaign parameters on the canonical page URL.
    const canonical = document.querySelector('link[rel="canonical"]')?.href;
    const pageUrl = new URL(canonical && canonical.startsWith('https://redaifu.com/') ? canonical : 'https://redaifu.com/');
    pageUrl.search = '';
    pageUrl.hash = '';
    const campaignParameters = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
    for (const [name, value] of new URLSearchParams(location.search)) {
      if (campaignParameters.includes(name)) pageUrl.searchParams.append(name, value);
    }
    window.gtag('config', measurementId, {
      send_page_view: false,
      page_location: pageUrl.href,
      page_referrer: cleanReferrer(),
      page_title: document.title,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: 'redaifu.com',
      cookie_expires: 15552000,
      cookie_flags: 'SameSite=Lax;Secure'
    });
    window.gtag('event', 'page_view');
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(script);
  };
  const stop = () => {
    window['ga-disable-' + measurementId] = true;
    if (started) window.gtag('consent', 'update', denied);
    eraseCookies();
  };
  const applyChoice = (choice, persist = false) => {
    consent = choice;
    if (persist) {
      try { localStorage.setItem(storageKey, JSON.stringify({ choice, time: Date.now() })); } catch { /* Choice still applies to this page. */ }
    }
    if (choice === 'granted') start(); else stop();
    watchDraft();
    banner.hidden = choice !== null;
    settings.setAttribute('aria-expanded', String(!banner.hidden));
    if (persist && returnFocus) { returnFocus.focus(); returnFocus = null; }
  };
  const allowed = () => production && consent === 'granted' && started && !window['ga-disable-' + measurementId];
  const track = (name) => {
    if (allowed()) window.gtag('event', name, { send_to: measurementId });
  };

  // Count the actual draft sheet once, after a continuous second in a visible tab.
  const draft = document.querySelector('#first-draft .lp-draft-sheet');
  let draftInView = false;
  let draftTimer;
  let draftObserver;
  let draftSeen = false;
  function stopWatchingDraft() {
    clearTimeout(draftTimer);
    draftObserver?.disconnect();
    draftObserver = null;
    draftInView = false;
    document.removeEventListener('visibilitychange', updateDraftTimer);
  }
  function updateDraftTimer() {
    clearTimeout(draftTimer);
    if (!draftObserver || !draftInView || document.hidden || !allowed()) return;
    draftTimer = setTimeout(() => {
      if (!draftInView || document.hidden || !allowed()) return;
      draftSeen = true;
      stopWatchingDraft();
      track('lp_draft_view');
    }, 1000);
  }
  function watchDraft() {
    if (!draft || draftSeen || !('IntersectionObserver' in window)) return;
    if (!allowed()) return stopWatchingDraft();
    if (draftObserver) return;
    draftObserver = new IntersectionObserver((entries, observer) => {
      if (observer !== draftObserver) return;
      draftInView = entries[entries.length - 1].intersectionRatio >= 0.1;
      updateDraftTimer();
    }, { threshold: 0.1, rootMargin: '-80px 0px 0px 0px' });
    draftObserver.observe(draft);
    document.addEventListener('visibilitychange', updateDraftTimer);
  }

  // No prices, calculated totals, selected terms or clipboard contents are sent.
  const comparison = document.querySelector('[data-quote-compare]');
  if (comparison) {
    let used = false;
    const recordUse = event => {
      if (used || !allowed()) return;
      const field = event.target;
      const validAmount = field.matches('input[aria-invalid="false"]') && field.value.trim() !== '';
      const chosenTerm = field.matches('.quote-fields select') && field.selectedIndex > 0;
      if (!validAmount && !chosenTerm) return;
      used = true;
      track('lp_compare_use');
    };
    // The calculator validates the amount before the input event reaches document.
    document.addEventListener('input', event => {
      if (comparison.contains(event.target)) recordUse(event);
    });
    comparison.addEventListener('change', event => {
      if (event.target.matches('select')) recordUse(event);
    });
    comparison.addEventListener('click', event => {
      if (event.target.closest('[data-example]')) track('lp_compare_example');
      if (event.target.closest('[data-print]')) track('lp_compare_print_click');
    }, { capture: true });
  }
  document.addEventListener('redaifu:lp-memo-copied', () => track('lp_memo_copy'));
  settings.hidden = false;
  settings.addEventListener('click', () => {
    returnFocus = settings;
    settings.closest('footer')?.after(banner);
    banner.hidden = false;
    settings.setAttribute('aria-expanded', 'true');
    banner.querySelector('[data-analytics-allow]').focus();
  });
  banner.querySelector('[data-analytics-allow]').addEventListener('click', () => applyChoice('granted', true));
  banner.querySelector('[data-analytics-deny]').addEventListener('click', () => applyChoice('denied', true));
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    try {
      const url = new URL(link.href);
      if (url.origin === location.origin && url.pathname === '/guides/lp-cost-okayama/' && url.hash === '#compare' && location.pathname !== url.pathname) {
        track('lp_compare_click');
      } else if (link.id === 'lp-scope' && url.origin === location.origin && url.pathname === '/services/lp/' && url.hash === '#price') {
        track('lp_compare_price_click');
      } else if (url.protocol === 'https:' && url.hostname === 'lin.ee' && url.pathname === '/VBoykaMo') {
        track('line_click');
      } else if (url.protocol === 'https:' && url.hostname === 'redaifu.com' && url.pathname === '/contact/') {
        track('contact_click');
      } else if (url.protocol === 'mailto:' && url.pathname.toLowerCase() === 'redaif.contact@gmail.com') {
        track('email_click');
      }
    } catch { /* Ignore links that are not valid URLs. */ }
  });
  // Emitted only after Web3Forms confirms successful submission; carries no form data.
  document.addEventListener('redaifu:contact-success', () => {
    if (!allowed()) return;
    track('generate_lead');
    // Use the final choice, which can differ from the link that opened the form.
    const category = document.querySelector('.lp-contact-grid #category')?.value;
    if (category === 'LP制作の相談') track('lp_consult_complete');
    if (category === 'LP制作の見積もり') track('lp_estimate_complete');
  });
  window.addEventListener('storage', event => { if (event.key === storageKey || event.key === null) applyChoice(readChoice()); });
  applyChoice(readChoice());
})();
