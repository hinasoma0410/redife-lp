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
    ?? document.querySelector('.home-hero, .split-hero, .legal-hero, .wc-hero')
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
    if (choice !== 'granted') edited = new WeakSet();
    consent = choice;
    if (persist) {
      try { localStorage.setItem(storageKey, JSON.stringify({ choice, time: Date.now() })); } catch { /* Choice still applies to this page. */ }
    }
    if (choice === 'granted') start(); else stop();
    watchDraft();
    observeActions();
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
  // One occurrence per document, not unique people. No form values or query strings.
  const pageCodes = {
    "/": "p01",
    "/contact/": "p02",
    "/guides/": "p03",
    "/guides/ad-landing-page/": "p04",
    "/guides/excel-monthly-aggregation/": "p05",
    "/guides/gbp-add-manager/": "p06",
    "/guides/gbp-hours-holiday/": "p07",
    "/guides/gbp-line/": "p08",
    "/guides/gbp-review-reply/": "p09",
    "/guides/gbp-review-request/": "p10",
    "/guides/homepage-or-lp/": "p11",
    "/guides/lp-cost-okayama/": "p12",
    "/guides/lp-partner/": "p13",
    "/guides/lp-preparation/": "p14",
    "/guides/quote-follow-up/": "p15",
    "/guides/restaurant-instagram-chatgpt-menu-caption/": "p16",
    "/guides/seo-construction/": "p17",
    "/guides/seo-cost-okayama/": "p18",
    "/guides/seo-partner/": "p19",
    "/guides/seo-process/": "p20",
    "/guides/website-no-inquiries/": "p21",
    "/legal/": "p22",
    "/privacy/": "p23",
    "/services/": "p24",
    "/services/aio/": "p25",
    "/services/business-app/": "p26",
    "/services/follow-up/": "p27",
    "/services/google-map/": "p28",
    "/services/lp/": "p29",
    "/services/seo/": "p30",
    "/services/web/": "p31",
    "/works/": "p32",
    "/works/atelier-cuore/": "p33",
    "/works/covo-ushimado/": "p34",
    "/works/sara-sauna/": "p35",
    "/guides/website-cost/": "p36",
    "/guides/website-partner/": "p37",
    "/guides/website-maintenance-cost/": "p38",
    "/guides/website-preparation/": "p39",
    "/guides/website-renewal-cost/": "p40"
};
  const recorded = new Set();
  function once(name) {
    if (!allowed() || recorded.has(name)) return;
    recorded.add(name);
    track(name);
  }
  function pathCode(path) {
    return pageCodes[path.replace(/index\.html$/, '')] || 'unknown';
  }
  const current = pathCode(location.pathname);
  const isConsult = a => {
    if (!a || a.origin !== location.origin || a.closest('footer')) return false;
    if (a.pathname === '/') return /^#(?:prepare(?:-(?:new|lp|seo|ai|advisor|app))?|route-title)$/.test(a.hash);
    return a.pathname === '/contact/' && a.hash === '#email-form' &&
      new URL(a.href).searchParams.get('intent') !== 'estimate';
  };
  // Retain just a fixed page code in memory on a direct handoff to either form.
  function source() {
    if (!(location.pathname === '/contact/' ||
        (location.pathname === '/' && /^#prepare(?:-|$)/.test(location.hash)))) return current;
    try {
      const from = new URL(document.referrer);
      return from.origin === location.origin ? pathCode(from.pathname) : current;
    } catch { return current; }
  }
  const incoming = source();

  // Only the same calculator can qualify a later click. No values or persistent IDs.
  let edited = new WeakSet();
  const calculators = '.rd-calc, .estimate';
  let observer;
  function observeActions() {
    observer?.disconnect();
    if (!allowed()) return;
    once('rd_view');
    if (!('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.intersectionRatio > 0 && !document.hidden && allowed()) {
          once(e.target.matches(calculators) ? 'rd_calc_view' : 'rd_cta_view');
          observer.unobserve(e.target);
        }
      }
    }, { threshold: [0, 0.01] });
    document.querySelectorAll(calculators).forEach(el => observer.observe(el));
    Array.from(document.links).filter(isConsult).forEach(el => observer.observe(el));
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      const saved = readChoice();
      if (saved && saved !== consent) applyChoice(saved);
      else observeActions();
    }
  });
  function useCalc() {
    once('rd_calc_view');
    once('rd_calc_use');
  }
  document.addEventListener('click', event => {
    if (!event.isTrusted || !allowed()) return;
    const link = event.target.closest('a[href]');
    if (event.target.closest('.rd-calc .rd-memo, .estimate .share-price') ||
        link?.closest(calculators)) useCalc();
    if (isConsult(link)) {
      once('rd_cta_view');
      once('rd_cta_click');
      const box = link.closest(calculators);
      if (box && edited.has(box)) once('rd_calc_consult');
    }
  }, true);
  function humanInput(event) {
    const field = event.target;
    if (!event.isTrusted || !allowed() || !field.matches('input, textarea, select')) return;
    const box = field.closest(calculators);
    if (box && event.type === 'change') {
      useCalc();
      if (field.matches('select, input[type=checkbox], input[type=radio]')) {
        edited.add(box);
        once('rd_calc_edit');
      }
    }
    if (field.closest('#inquiry, form[data-email-form]') &&
        !field.matches('[type=hidden], [name=website], #website')) once('rd_form_start');
  }
  for (const type of ['input', 'change']) document.addEventListener(type, humanInput, true);
  // Only boolean milestones. Never read the message, field name, amount or error text.
  document.addEventListener('redaifu:review-opened', () => once('rd_form_review'));
  document.addEventListener('redaifu:invalid-entry', () => once('rd_form_invalid'));
  document.addEventListener('redaifu:receipt-unknown', () => once('rd_receipt_unknown'));
  document.addEventListener('redaifu:contact-success', () => {
    if (!allowed() || recorded.has('rd_accept')) return;
    once('rd_accept');
    if (recorded.has('rd_form_start')) once('rd_form_done');
    once('rd_from_' + incoming);
  });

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
