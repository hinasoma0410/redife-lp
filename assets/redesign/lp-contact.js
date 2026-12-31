// Run before site.js so validation, retry and the email fallback use the selected request.
(() => {
  'use strict';
  const query = new URLSearchParams(location.search);
  const intent = query.get('intent');
  if (query.get('service') !== 'lp' || !['consult', 'estimate'].includes(intent)) return;

  const panel = document.getElementById('email-form');
  const form = panel.querySelector('form');
  const category = form.elements.category;
  const isEstimate = intent === 'estimate';
  // Existing links with only service=lp still lead to the free diagnosis.
  document.querySelector('.split-hero').remove();
  for (const link of document.querySelectorAll('.site-nav a[href="#email-form"], .menu-dialog a[href="#email-form"]')) {
    link.href = '/services/lp/';
    link.firstChild.textContent = 'LP制作に戻る';
  }
  document.querySelector('.contact-left').replaceWith(document.getElementById('lp-contact-info').content.cloneNode(true));
  document.querySelector('.contact-grid').classList.add('lp-contact-grid');
  panel.querySelector('h2').replaceWith(document.getElementById('lp-contact-title').content.cloneNode(true));
  document.querySelector('.breadcrumb [aria-current]').textContent = 'LP制作のご相談・お見積もり';
  document.title = 'LP制作のご相談・お見積もり｜リダイフ';
  form.querySelector('label[for="url"]').firstChild.textContent = '現在のサイトURL';
  // LP requests can be made before a company name or website is available.
  const identity = document.getElementById('contact-identity');
  identity.removeAttribute('data-require-identity');
  identity.querySelector('legend').firstChild.textContent = 'お店・会社の情報';
  const badge = identity.querySelector('.badge');
  badge.textContent = '任意';
  badge.classList.add('badge-optional');
  document.getElementById('url-note').textContent = '店名・会社名やサイトURLは、未定の場合は空欄で構いません。';
  const instructions = document.getElementById('form-instructions');
  const review = document.getElementById('rd-review');
  const originalPosition = document.createComment('estimate');
  review.before(originalPosition);
  category.replaceChildren(new Option('LP制作の相談'), new Option('LP制作の見積もり'));
  category.selectedIndex = isEstimate ? 1 : 0;
  function setRequest() {
    if (panel.querySelector('[type=submit]').disabled || panel.querySelector('[data-form-status]').dataset.state === 'success') return;
    const estimate = category.selectedIndex === 1;
    instructions.textContent = estimate
      ? '紹介したい商品やサービスを、分かる範囲でお書きください。3営業日以内にメールで返信します。'
      : '商品やサービスの名前と、増やしたい予約や申し込みについてお聞かせください。3営業日以内にメールで返信します。';
    (estimate ? originalPosition : instructions).after(review);
    panel.querySelector('h1').textContent = estimate ? 'LP制作のお見積もり' : 'LP制作の無料相談';
    panel.querySelector('[data-submit-label]').textContent = estimate ? '見積もりを依頼する' : '相談内容を送信する';
    form.elements.message.placeholder = estimate
      ? '例）手元の写真を使ってお店の紹介ページを作るといくらかかりますか。'
      : '例）体験会の予約を増やしたいです。今の予約サイトをそのまま使えますか。';
  }
  setRequest();
  category.addEventListener('change', setRequest);
})();
